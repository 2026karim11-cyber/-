
import { supabase } from '../../../lib/supabaseClient';
import { baseApi } from '../../../core/api/baseApi';
import { CompanyFormData } from '../types';

export const companyService = {
    fetchCompany: async (companyId: string) => {
        const { data, error } = await supabase
            .from('companies')
            .select('*')
            .eq('id', companyId)
            .single();

        if (error) {
            console.error("Error fetching company:", error);
            // Fallback for demo or if not found
            return {
                id: companyId,
                name_ar: '',
                base_currency: 'SAR',
                tax_number: ''
            };
        }
        return data;
    },

    updateCompanyProfile: async (companyId: string, data: CompanyFormData) => {
        const payload = {
            name_ar: data.name, // Mapping 'name' to 'name_ar'
            tax_number: data.tax_number,
            base_currency: data.base_currency,
            address: data.address,
            phone: data.phone,
            email: data.email,
            website: data.website
        };

        const { error } = await supabase
            .from('companies')
            .update(payload as any)
            .eq('id', companyId);

        if (error) throw error;
    },
};
