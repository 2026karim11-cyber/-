
import { supabase } from '../../lib/supabaseClient';

export const reportsApi = {
  // جلب كافة أرصدة الحسابات وتفاصيلها لميزان المراجعة والقوائم الختامية
  getAccountingData: async (companyId: string) => {
    return await supabase
      .from('accounts')
      .select(`
        id, code, name_ar, main_type, current_balance, currency_code,
        lines:journal_entry_lines (
          debit_amount, credit_amount, entry:journal_entries (entry_date, status)
        )
      `)
      .eq('company_id', companyId);
  },

  // جلب حركات جهة محددة لكشف الحساب
  getPartyLedger: async (partyId: string) => {
    const { data: invoices } = await supabase
      .from('invoices')
      .select('invoice_number, issue_date, total_amount, type, status')
      .eq('party_id', partyId)
      .eq('status', 'posted');

    const { data: journals } = await supabase
      .from('journal_entries')
      .select(`
        entry_number, entry_date, description,
        lines:journal_entry_lines (debit_amount, credit_amount)
      `)
      .eq('reference_id', partyId)
      .eq('status', 'posted');

    return { invoices, journals };
  },

  getPartiesWithBalances: async (companyId: string) => {
    return await supabase
      .from('parties')
      .select('id, name_ar, type, current_balance')
      .eq('company_id', companyId);
  },

  getCompanyCurrency: async (companyId: string) => {
    return await supabase
      .from('companies')
      .select('base_currency')
      .eq('id', companyId)
      .single();
  },

  getIncomeStatement: async (companyId: string, startDate: string, endDate: string) => {
    return await supabase.rpc('get_income_statement', {
      p_company_id: companyId,
      p_start_date: startDate,
      p_end_date: endDate
    });
  },

  getBalanceSheet: async (companyId: string, asOfDate: string) => {
    return await supabase.rpc('get_balance_sheet', {
      p_company_id: companyId,
      p_as_of_date: asOfDate
    });
  }
};