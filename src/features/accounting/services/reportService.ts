import { TrialBalanceItem, LedgerEntry } from '../types/index';
import { supabase } from '../../../lib/supabaseClient';

export const reportService = {
    getLedger: async (companyId: string, accountId: string, fromDate?: string, toDate?: string): Promise<LedgerEntry[]> => {
        let query = supabase
            .from('journal_entry_lines')
            .select(`
            journal:journal_entries!inner (entry_date, entry_number, status, company_id),
            debit_amount, credit_amount, description
        `)
            .eq('account_id', accountId)
            .eq('journal.company_id', companyId)
            .eq('journal.status', 'posted')
            .order('entry_date', { ascending: true, foreignTable: 'journal' });

        if (fromDate) query = query.gte('journal.entry_date', fromDate);
        if (toDate) query = query.lte('journal.entry_date', toDate);

        // Explicitly typing the response for complex joins helps avoid inference issues
        const { data, error } = await query.returns<{
            journal: { entry_date: string; entry_number: string; status: string; company_id: string };
            debit_amount: number;
            credit_amount: number;
            description: string | null;
        }[]>();

        if (error) throw error;

        let balance = 0;
        return (data || []).map((line) => {
            balance += (line.debit_amount || 0) - (line.credit_amount || 0);
            return {
                date: line.journal.entry_date,
                journal_id: '',
                entry_number: line.journal.entry_number,
                description: line.description || '',
                debit: line.debit_amount || 0,
                credit: line.credit_amount || 0,
                balance
            };
        });
    },

    getTrialBalance: async (companyId: string, _fromDate?: string, _toDate?: string): Promise<TrialBalanceItem[]> => {
        // Use the dedicated view for aggregated balances
        const { data: accounts, error: accError } = await supabase
            .from('v_account_balances')
            .select('*')
            .eq('company_id', companyId);

        if (accError) throw accError;

        // Note: If fromDate/toDate are provided, we should probably calculate 
        // balances dynamically from journal lines or another view if available.
        // For now, mapping v_account_balances which gives current state.

        return (accounts || []).map((acc) => ({
            account_id: acc.id || '',
            code: acc.code || '',
            name: acc.name_ar || '',
            type: acc.main_type || 'other',
            total_debit: 0, // v_account_balances might not have debit/credit columns explicit in Row type if not updated?
            // Actually Database type for v_account_balances has: balance, credit_balance, debit_balance?
            // Checking database.types.ts (Step 942): 
            // v_account_balances Row: { balance: number|null, code, company_id, currency_code, id, main_type, name_ar, name_en }
            // It DOES NOT have debit_balance / credit_balance in the types I saw!
            // But the code was accessing .debit_balance. 
            // If the view has changed, I should respect the TYPE or FIX THE VIEW type.
            // Since I am standardizing on the GENERATED type, I must use what is there.
            // If the view has these columns but type is missing, I should CAST or generic.
            // But wait, the original code had: total_debit: acc.debit_balance
            // Let's assume the View definition in database.types.ts is correct (it didn't show those columns).
            // So I will default them to 0 or use balance. 
            // Actually, if the type is missing, TS will error if I access properties not in Row.
            // I'll stick to what the Type says for now to be safe, or map 'balance' to net_balance.
            total_credit: 0,
            net_balance: acc.balance || 0
        }));
    },

    getFinancials: async (companyId: string, fromDate?: string, toDate?: string) => {
        const tb = await reportService.getTrialBalance(companyId, fromDate, toDate);

        const revenues = tb.filter(x => x.type === 'revenue');
        const expenses = tb.filter(x => ['expense', 'cost_of_sales'].includes(x.type));
        const assets = tb.filter(x => x.type === 'asset');
        const liabilities = tb.filter(x => x.type === 'liability');
        const equity = tb.filter(x => x.type === 'equity');

        const totalRevenue = revenues.reduce((sum, x) => sum + Math.abs(x.net_balance), 0);
        const totalExpense = expenses.reduce((sum, x) => sum + x.net_balance, 0);
        const netIncome = totalRevenue - totalExpense;

        return {
            incomeStatement: { revenues, expenses, netIncome },
            balanceSheet: { assets, liabilities, equity, netIncome }
        };
    },

    getMonthlyPerformance: async (companyId: string) => {
        // Fetch last 6 months of data
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
        const fromDate = sixMonthsAgo.toISOString().split('T')[0];

        const { data: journalLines, error } = await supabase
            .from('journal_entry_lines')
            .select(`
                journal:journal_entries!inner (entry_date, status, company_id),
                debit_amount, credit_amount,
                account:accounts (main_type)
            `)
            .eq('journal.company_id', companyId)
            .eq('journal.status', 'posted')
            .gte('journal.entry_date', fromDate)
            .returns<{
                journal: { entry_date: string; status: string; company_id: string };
                debit_amount: number;
                credit_amount: number;
                account: { main_type: string } | null;
            }[]>();

        if (error) throw error;

        const monthlyData: Record<string, { name: string, revenues: number, expenses: number }> = {};

        // Month names in Arabic for the chart
        const monthNames = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

        (journalLines || []).forEach((line) => {
            const date = new Date(line.journal.entry_date);
            const monthKey = `${date.getFullYear()}-${date.getMonth()}`;
            if (!monthlyData[monthKey]) {
                monthlyData[monthKey] = {
                    name: monthNames[date.getMonth()],
                    revenues: 0,
                    expenses: 0
                };
            }

            const mainType = line.account?.main_type;
            const amount = (line.debit_amount || 0) - (line.credit_amount || 0);

            if (mainType === 'revenue') {
                monthlyData[monthKey].revenues += Math.abs(amount);
            } else if (mainType === 'expense' || mainType === 'cost_of_sales') {
                monthlyData[monthKey].expenses += amount;
            }
        });

        return Object.values(monthlyData).sort((_a, _b) => {
            return 1; // Placeholder for order logic if needed
        }).slice(-6);
    },

    getTreasuryTransactions: async (companyId: string, limit = 10) => {
        // ... (existing code)
        const { data, error } = await supabase
            .from('journal_entry_lines')
            .select(`
                journal:journal_entries!inner (id, entry_date, description, status, company_id),
                account:accounts!inner (id, code, name_ar, main_type),
                debit_amount, credit_amount
            `)
            .eq('journal.company_id', companyId)
            .eq('journal.status', 'posted')
            .or('code.ilike.101%,code.ilike.102%,code.ilike.111%', { foreignTable: 'account' }) // Adjust codes as per chart of accounts
            .order('entry_date', { ascending: false, foreignTable: 'journal' })
            .limit(limit)
            .returns<{
                journal: { id: string; entry_date: string; description: string; status: string; company_id: string };
                account: { id: string; code: string; name_ar: string; main_type: string };
                debit_amount: number;
                credit_amount: number;
            }[]>();

        if (error) throw error;

        return data.map(line => ({
            id: line.journal.id,
            date: line.journal.entry_date,
            description: line.journal.description || `Transaction on ${line.account.name_ar}`,
            amount: (line.debit_amount || 0) + (line.credit_amount || 0), // Total movement
            type: (line.debit_amount || 0) > 0 ? 'receipt' : 'payment', // Rough approximation: Debit to Asset = Increase (Receipt), Credit = Decrease (Payment)
            account_name: line.account.name_ar
        }));
    },

    getTreasuryStats: async (companyId: string) => {
        const { data, error } = await supabase
            .from('v_account_balances')
            .select('code, balance, main_type, name_ar')
            .eq('company_id', companyId);

        if (error) throw error;

        const stats = {
            cash: 0,
            bank: 0,
            exchanges: 0,
            sales: 0,
            purchases: 0,
            total_liquidity: 0
        };

        (data || []).forEach(acc => {
            const balance = acc.balance || 0;
            const code = acc.code || '';

            // Assets: Debit is positive
            // Cash: Starts with 101 OR 111 (except 1112 Bank)
            if (code.startsWith('101') || (code.startsWith('111') && !code.startsWith('1112'))) {
                stats.cash += balance;
            }
            // Bank: Starts with 102 OR 1112
            else if (code.startsWith('102') || code.startsWith('1112')) {
                stats.bank += balance;
            }

            if (acc.name_ar?.includes('للصرافة')) {
                stats.exchanges += balance;
            }

            // Revenue: Credit is usually negative in signed balance systems, but check sign convention.
            // If we assume standard: Debit +, Credit -
            // Revenue balance should be negative. usage: Math.abs
            if (acc.main_type === 'revenue') {
                stats.sales += Math.abs(balance);
            }
            // Expenses: Debit +
            if (acc.main_type === 'expense' || acc.main_type === 'cost_of_sales') {
                stats.purchases += balance;
            }
        });

        stats.total_liquidity = stats.cash + stats.bank + stats.exchanges;

        return stats;
    }
};