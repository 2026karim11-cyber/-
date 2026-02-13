
import { useQuery } from '@tanstack/react-query';
import { accountingService } from '../services';
import { useAuthStore } from '../../auth/store';

export const useTaxRates = () => {
    const { user } = useAuthStore();
    const companyId = user?.company_id;

    return useQuery({
        queryKey: ['tax_rates', companyId],
        queryFn: () => companyId ? accountingService.getTaxRates(companyId) : Promise.resolve([]),
        enabled: !!companyId,
    });
};
