
import { auditApi, ActivityLogEntry } from '../api/auditApi';

export const auditService = {
    /**
     * تتبع عملية معينة في النظام
     */
    logAction: async (companyId: string, userId: string, action: string, details: Partial<ActivityLogEntry> = {}) => {
        return await auditApi.logActivity({
            company_id: companyId,
            user_id: userId,
            action,
            ...details
        });
    },

    /**
     * جلب سجل العمليات الأخير
     */
    getRecentActivity: async (companyId: string, limit = 20) => {
        const { data, error } = await auditApi.getLogs(companyId, limit);
        if (error) throw error;
        return data;
    }
};
