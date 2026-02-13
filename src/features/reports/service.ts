
import { reportsApi } from './api';
import { PartyDebt, ReportsStats } from './types';

export const reportsService = {
  getTrialBalance: async (companyId: string) => {
    const { data, error } = await reportsApi.getAccountingData(companyId);
    if (error) throw error;

    return (data || []).map(acc => {
      const totalDebit = acc.lines?.reduce((s: number, l: any) => s + (l.debit_amount || 0), 0) || 0;
      const totalCredit = acc.lines?.reduce((s: number, l: any) => s + (l.credit_amount || 0), 0) || 0;
      return {
        ...acc,
        totalDebit,
        totalCredit,
        netBalance: totalDebit - totalCredit
      };
    });
  },

  getProfitAndLoss: async (companyId: string, startDate?: string, endDate?: string) => {
    const start = startDate || new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0];
    const end = endDate || new Date().toISOString().split('T')[0];

    const { data, error } = await reportsApi.getIncomeStatement(companyId, start, end);
    if (error) throw error;

    const revenues = (data || []).filter((a: any) => a.account_type === 'revenue');
    const expenses = (data || []).filter((a: any) => a.account_type === 'expense');

    const totalRevenues = revenues.reduce((s: number, a: any) => s + Number(a.balance), 0);
    const totalExpenses = expenses.reduce((s: number, a: any) => s + Number(a.balance), 0);

    return {
      revenues: revenues.map((r: any) => ({ ...r, name: r.account_name, netBalance: r.balance })),
      expenses: expenses.map((e: any) => ({ ...e, name: e.account_name, netBalance: e.balance })),
      totalRevenues,
      totalExpenses,
      netProfit: totalRevenues - totalExpenses
    };
  },

  getBalanceSheet: async (companyId: string, asOfDate?: string) => {
    const end = asOfDate || new Date().toISOString().split('T')[0];
    const { data, error } = await reportsApi.getBalanceSheet(companyId, end);
    if (error) throw error;

    const assets = (data || []).filter((a: any) => a.account_type === 'asset');
    const liabilities = (data || []).filter((a: any) => a.account_type === 'liability');
    const equity = (data || []).filter((a: any) => a.account_type === 'equity');

    // We already have net profit context from income statement if we wanted to calculate retained earnings, 
    // but the Balance Sheet RPC should ideally return the balanced equity including period profit.
    // For now, mapping to existing UI structure
    return {
      assets: assets.map((a: any) => ({ ...a, name: a.account_name, netBalance: a.balance })),
      liabilities: liabilities.map((l: any) => ({ ...l, name: l.account_name, netBalance: l.balance })),
      equity: equity.map((e: any) => ({ ...e, name: e.account_name, netBalance: e.balance })),
      totalAssets: assets.reduce((s: number, a: any) => s + Number(a.balance), 0),
      totalLiabEquity: (liabilities.reduce((s: number, l: any) => s + Number(l.balance), 0)) +
        (equity.reduce((s: number, e: any) => s + Number(e.balance), 0))
    };
  },

  getDebtReport: async (companyId: string): Promise<ReportsStats> => {
    const { data: parties, error: pError } = await reportsApi.getPartiesWithBalances(companyId);
    if (pError) throw pError;
    const { data: company, error: cError } = await reportsApi.getCompanyCurrency(companyId);
    if (cError) throw cError;

    const currency = company?.base_currency || 'SAR';
    const debts: PartyDebt[] = (parties || []).map(p => ({
      id: p.id,
      name: p.name_ar,
      type: p.type as 'customer' | 'supplier',
      currency: currency,
      total_sales: 0,
      paid_amount: 0,
      remaining_amount: p.current_balance || 0
    }));

    return {
      summary: {
        receivables: debts.filter(d => d.type === 'customer' && d.remaining_amount > 0).reduce((sum, d) => sum + d.remaining_amount, 0),
        payables: Math.abs(debts.filter(d => d.type === 'supplier' && d.remaining_amount < 0).reduce((sum, d) => sum + d.remaining_amount, 0)),
        currency
      },
      debts
    };
  },

  getCurrencyDiffs: async (companyId: string) => {
    // Placeholder for now, can be expanded with real revaluation logic
    return [];
  },

  getCashFlow: async (companyId: string) => {
    // Basic Cash position based on Balance Sheet as of today
    const bs = await reportsService.getBalanceSheet(companyId);
    const cashAccounts = bs.assets.filter((a: any) => a.account_code.startsWith('10')); // Cash & Banks

    return {
      currentLiquidity: cashAccounts.reduce((s: number, a: any) => s + Number(a.netBalance), 0),
      accounts: cashAccounts,
      monthlyTrend: [
        { month: 'يناير', in: 0, out: 0 }, // Placeholder for historical data
      ]
    };
  }
};