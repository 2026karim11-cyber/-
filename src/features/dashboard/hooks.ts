
import { useQuery } from '@tanstack/react-query';
import { dashboardService } from './service';
import { useAuthStore } from '../auth/store';

export const useDashboardData = () => {
  const { user } = useAuthStore();
  const companyId = user?.company_id;

  const queryResult = useQuery({
    queryKey: ['dashboard_data', companyId],
    queryFn: () => companyId ? dashboardService.getDashboardData(companyId) : Promise.reject('No company ID'),
    enabled: !!companyId,
    // Ensure fresh data on mount
    staleTime: 0,
    placeholderData: {
      stats: { sales: '0.00', expenses: '0.00', debts: '0.00', invoices: '0' },
      salesData: [],
      categoryData: [],
      customers: [],
      recentActivities: [],
      targets: { salesProgress: 0, collectionRate: 0 }
    } as any
  });

  return {
    ...queryResult,
    ...queryResult.data,
  };
};
