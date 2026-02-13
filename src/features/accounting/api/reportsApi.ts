
import { supabase } from '../../../lib/supabaseClient';

export const reportsApi = {
  getJournalLines: async (companyId: string, fromDate?: string, toDate?: string) => {
    let query = supabase
      .from('journal_entry_lines')
      .select(`
        *,
        journal:journal_entries!inner (
          id,
          entry_date,
          entry_number,
          description,
          status
        ),
        account:accounts!inner (
          id,
          code,
          name_ar,
          main_type
        )
      `)
      .eq('journal.company_id', companyId)
      .eq('journal.status', 'posted')
      .order('journal(entry_date)', { ascending: true });

    if (fromDate) {
      query = query.gte('journal.entry_date', fromDate);
    }
    if (toDate) {
      query = query.lte('journal.entry_date', toDate);
    }

    return await query;
  }
};