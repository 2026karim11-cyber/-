
import { supabase } from '../../../lib/supabaseClient';

export interface JournalEntryData {
    date: string;
    description: string;
    lines: {
        account_id: string;
        debit_amount: number;
        credit_amount: number;
        description?: string;
        cost_center_id?: string;
    }[];
    reference_type?: string;
    reference_id?: string;
    currency_code?: string;
}


const fetchJournals = async (companyId: string) => {
    return await supabase
        .from('journal_entries')
        .select(`
        *,
        lines:journal_entry_lines!journal_entry_lines_journal_entry_id_fkey (
            *,
            account:accounts!journal_entry_lines_account_id_fkey (code, name_ar),
            cost_center:cost_centers!journal_entry_lines_cost_center_id_fkey (name_ar)
        )
    `)
        .eq('company_id', companyId)
        .is('deleted_at', null)
        .order('entry_date', { ascending: false });
};

const postJournalEntryRPC = async (companyId: string, userId: string, data: JournalEntryData) => {
    const { data: journalId, error } = await supabase.rpc('post_journal_entry', {
        p_company_id: companyId,
        p_user_id: userId,
        p_entry_date: data.date,
        p_description: data.description,
        p_lines: data.lines as any,
        p_reference_type: data.reference_type || 'manual',
        p_reference_id: data.reference_id || null,
        p_currency_code: data.currency_code || 'SAR'
    });

    if (error) throw error;
    return { data: journalId, error: null };
};

export const journalsApi = {
    fetchJournals,
    postJournalEntryRPC,
    postJournalEntry: postJournalEntryRPC
};
