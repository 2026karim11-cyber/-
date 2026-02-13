
import { supabase } from '../../../lib/supabaseClient';

export const taxApi = {
    getTaxRates: async (companyId: string) => {
        return await supabase
            .from('tax_rates')
            .select('*')
            .eq('company_id', companyId)
            .eq('is_active', true);
    },

    createTaxRate: async (data: any) => {
        return await supabase
            .from('tax_rates')
            .insert(data)
            .select()
            .single();
    }
};
