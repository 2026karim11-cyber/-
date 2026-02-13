
import { supabase } from '../../../lib/supabaseClient';

export const costCenterApi = {
    getCostCenters: async (companyId: string) => {
        return await supabase
            .from('cost_centers')
            .select('*')
            .eq('company_id', companyId)
            .eq('is_active', true);
    },

    createCostCenter: async (data: any) => {
        return await supabase
            .from('cost_centers')
            .insert(data)
            .select()
            .single();
    }
};
