
import { supabase } from '../../../lib/supabaseClient';

export const fiscalService = {
    async getFiscalYears(companyId: string) {
        const { data, error } = await supabase
            .from('fiscal_years')
            .select('*')
            .eq('company_id', companyId)
            .order('start_date', { ascending: false });

        if (error) throw error;
        return data;
    },

    async createFiscalYear(data: { company_id: string; year_name: string; start_date: string; end_date: string }) {
        const { data: result, error } = await supabase
            .from('fiscal_years')
            .insert({
                company_id: data.company_id,
                name_ar: data.year_name, // Map to DB column
                start_date: data.start_date,
                end_date: data.end_date,
                is_closed: false
            } as any)
            .select()
            .single();

        if (error) throw error;
        return result;
    },

    async closeFiscalYear(yearId: string, retainedEarningsAccountId: string) {
        const { data, error } = await (supabase.rpc as any)('close_fiscal_year', {
            p_fiscal_year_id: yearId,
            p_retained_earnings_account_id: retainedEarningsAccountId
        });

        if (error) throw error;
        return data;
    }
};
