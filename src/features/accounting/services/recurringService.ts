
import { supabase } from '../../../../lib/supabaseClient';
import { RecurringJournalTemplate } from '../types';

export const recurringService = {
    async getTemplates() {
        const { data, error } = await supabase
            .from('recurring_journal_templates')
            .select(`
        *,
        debit_account:accounts!debit_account_id(id, name, code),
        credit_account:accounts!credit_account_id(id, name, code)
      `)
            .order('next_run_date', { ascending: true });

        if (error) throw error;
        return data as RecurringJournalTemplate[];
    },

    async createTemplate(template: Omit<RecurringJournalTemplate, 'id' | 'created_at' | 'company_id'>) {
        const { data, error } = await supabase
            .from('recurring_journal_templates')
            .insert(template as any)
            .select()
            .single();

        if (error) throw error;
        return data as RecurringJournalTemplate;
    },

    async updateTemplate(id: string, updates: Partial<RecurringJournalTemplate>) {
        const { data, error } = await supabase
            .from('recurring_journal_templates')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data as RecurringJournalTemplate;
    },

    async deleteTemplate(id: string) {
        const { error } = await supabase
            .from('recurring_journal_templates')
            .delete()
            .eq('id', id);

        if (error) throw error;
    },

    async toggleStatus(id: string, isActive: boolean) {
        return this.updateTemplate(id, { is_active: isActive });
    }
};
