
import { accountingApi } from '../api/index';

export const costCenterService = {
    getCostCenters: async (companyId: string) => {
        const { data, error } = await accountingApi.getCostCenters(companyId);
        if (error) throw error;
        return (data || []).map((cc: any) => ({
            ...cc,
            name: cc.name_ar // Standardizing for UI
        }));
    }
};
