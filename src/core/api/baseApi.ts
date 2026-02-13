import { supabase } from '../../lib/supabaseClient';

export const baseApi = {
    // Standardized fetcher for Supabase
    getAll: async (table: string, companyId?: string) => {
        let query = supabase.from(table as any).select('*');
        if (companyId) {
            query = query.eq('company_id', companyId);
        }
        return await query;
    },

    getById: async (table: string, id: string) => {
        return await supabase.from(table as any).select('*').eq('id', id).single();
    },

    create: async (table: string, data: any) => {
        return await supabase.from(table as any).insert(data).select().single();
    },

    update: async (table: string, id: string, data: any) => {
        return await supabase.from(table as any).update(data).eq('id', id).select().single();
    },

    delete: async (table: string, id: string) => {
        return await supabase.from(table as any).delete().eq('id', id);
    }
};
