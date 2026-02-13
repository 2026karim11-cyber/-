
import { supabase } from '../../../../lib/supabase';

export interface FinancialAlert {
    id: string;
    alert_type: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    title: string;
    message: string;
    is_read: boolean;
    created_at: string;
}

export const financialAlertsService = {
    async getActiveAlerts() {
        const { data, error } = await supabase
            .from('financial_alerts')
            .select('*')
            .eq('is_read', false)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data as FinancialAlert[];
    },

    async markAsRead(id: string) {
        const { error } = await supabase
            .from('financial_alerts')
            .update({ is_read: true })
            .eq('id', id);

        if (error) throw error;
    }
};
