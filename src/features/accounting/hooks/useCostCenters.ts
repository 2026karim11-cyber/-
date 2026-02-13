
import { useQuery } from '@tanstack/react-query';
import { accountingService } from '../services';
import { useAuthStore } from '../../auth/store';

export const useCostCenters = () => {
    const { user } = useAuthStore();
    const companyId = user?.company_id;

    return useQuery({
        queryKey: ['cost_centers', companyId],
        queryFn: () => companyId ? accountingService.getCostCenters(companyId) : Promise.resolve([]),
        enabled: !!companyId,
    });
};
