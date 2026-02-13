
import { supabase } from '../../../lib/supabaseClient';
import { CompanySettings } from '../types';

export const companySettingsApi = {
    getSettings: async (companyId: string) => {
        return await supabase
            .from('company_settings' as any)
            .select('*')
            .eq('company_id', companyId)
            .maybeSingle();
    },

    updateSettings: async (companyId: string, data: Partial<CompanySettings>) => {
        const { data: existing } = await supabase
            .from('company_settings' as any)
            .select('id')
            .eq('company_id', companyId)
            .maybeSingle();

        if (existing) {
            return await supabase
                .from('company_settings')
                .update({
                    ...data,
                    updated_at: new Date().toISOString()
                })
                .eq('company_id', companyId)
                .select()
                .single();
        } else {
            return await supabase
                .from('company_settings')
                .insert({
                    ...data,
                    company_id: companyId
                })
                .select()
                .single();
        }
    }
};
