
import { supabase } from '../../lib/supabaseClient';

export interface ActivityLogEntry {
    company_id: string;
    user_id: string;
    action: string;
    entity_type?: string;
    entity_id?: string;
    old_values?: any;
    new_values?: any;
    ip_address?: string;
    user_agent?: string;
}

export const auditApi = {
    logActivity: async (entry: ActivityLogEntry) => {
        const { error } = await supabase
            .from('audit_logs' as any)
            .insert({
                company_id: entry.company_id,
                user_id: entry.user_id,
                action: entry.action,
                entity_type: entry.entity_type,
                entity_id: entry.entity_id,
                old_data: entry.old_values || {},
                new_data: entry.new_values || {},
            } as any);

        if (error) {
            console.error("Failed to log activity:", error);
        }
    },

    getLogs: async (companyId: string, limit = 50) => {
        return await supabase
            .from('audit_logs' as any)
            .select('*')
            .eq('company_id', companyId)
            .order('created_at', { ascending: false })
            .limit(limit);
    }
};
