
import { useQuery } from '@tanstack/react-query';
import { reportService } from '../services/reportService'; // Direct import to avoid cycle
import { useAuthStore } from '../../auth/store';

export const useLedger = (accountId: string | null, fromDate?: string, toDate?: string) => {
  const { user } = useAuthStore();

  return useQuery({
    queryKey: ['ledger', user?.company_id, accountId, fromDate, toDate],
    queryFn: () => (user?.company_id && accountId)
      ? reportService.getLedger(user.company_id, accountId, fromDate, toDate)
      : Promise.resolve([]),
    enabled: !!user?.company_id && !!accountId
  });
};

export const useTrialBalance = (fromDate?: string, toDate?: string) => {
  const { user } = useAuthStore();
  return useQuery({
    queryKey: ['trial_balance', user?.company_id, fromDate, toDate],
    queryFn: () => user?.company_id
      ? reportService.getTrialBalance(user.company_id, fromDate, toDate)
      : Promise.resolve([]),
    enabled: !!user?.company_id
  });
};

export const useFinancials = (fromDate?: string, toDate?: string) => {
  const { user } = useAuthStore();
  return useQuery({
    queryKey: ['financials', user?.company_id, fromDate, toDate],
    queryFn: () => user?.company_id
      ? reportService.getFinancials(user.company_id, fromDate, toDate)
      : Promise.resolve(null),
    enabled: !!user?.company_id
  });
};

export const useMonthlyPerformance = () => {
  const { user } = useAuthStore();
  return useQuery({
    queryKey: ['monthly_performance', user?.company_id],
    queryFn: () => user?.company_id
      ? reportService.getMonthlyPerformance(user.company_id)
      : Promise.resolve([]),
    enabled: !!user?.company_id
  });
};

export const useTreasuryTransactions = (limit = 10) => {
  const { user } = useAuthStore();
  return useQuery({
    queryKey: ['treasury_transactions', user?.company_id, limit],
    queryFn: () => user?.company_id
      ? reportService.getTreasuryTransactions(user.company_id, limit)
      : Promise.resolve([]),
    enabled: !!user?.company_id
  });
};

export const useTreasuryStats = () => {
  const { user } = useAuthStore();
  return useQuery({
    queryKey: ['treasury_stats', user?.company_id],
    queryFn: () => user?.company_id
      ? reportService.getTreasuryStats(user.company_id)
      : Promise.resolve({ cash: 0, bank: 0, exchanges: 0, sales: 0, purchases: 0, total_liquidity: 0 }),
    enabled: !!user?.company_id
  });
};