
import { supabase } from '../../../lib/supabaseClient';

export const fiscalService = {
    fetchFiscalYears: async (companyId: string) => {
        const { data, error } = await supabase
            .from('fiscal_years' as any)
            .select('id, name_ar, start_date, end_date, is_closed')
            .eq('company_id', companyId)
            .order('start_date', { ascending: false });

        if (error) return [];
        return data;
    },

    addFiscalYear: async (companyId: string, data: any) => {
        return await supabase
            .from('fiscal_years' as any)
            .insert({
                name_ar: data.name,
                start_date: data.start_date,
                end_date: data.end_date,
                company_id: companyId,
                is_closed: false
            })
            .select()
            .single();
    },

    updateFiscalYear: async (id: string, data: { name?: string; start_date?: string; end_date?: string }) => {
        return await supabase
            .from('fiscal_years' as any)
            .update(data as any)
            .eq('id', id)
            .select()
            .single();
    },

    closeFiscalYear: async (id: string) => {
        return await supabase
            .from('fiscal_years' as any)
            .update({ is_closed: true } as any)
            .eq('id', id);
    },
};
