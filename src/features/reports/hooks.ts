
import { useQuery } from '@tanstack/react-query';
import { reportsService } from './service';
import { taxService } from '../accounting/services/taxService';
import { analyticsService } from '../accounting/services/analyticsService';
import { useAuthStore } from '../auth/store';

export const useTrialBalance = () => {
  const { user } = useAuthStore();
  return useQuery({
    queryKey: ['trial_balance', user?.company_id],
    queryFn: () => user?.company_id ? reportsService.getTrialBalance(user.company_id) : Promise.reject("No Auth"),
    enabled: !!user?.company_id,
  });
};

export const useVATReport = (fromDate: string, toDate: string) => {
  const { user } = useAuthStore();
  return useQuery({
    queryKey: ['vat_report', user?.company_id, fromDate, toDate],
    queryFn: () => user?.company_id ? taxService.getVATReport(user.company_id, fromDate, toDate) : Promise.resolve(null),
    enabled: !!user?.company_id,
  });
};

export const useFinancialHealth = () => {
  const { user } = useAuthStore();
  return useQuery({
    queryKey: ['financial_health', user?.company_id],
    queryFn: () => user?.company_id ? analyticsService.getFinancialHealth(user.company_id) : Promise.resolve(null),
    enabled: !!user?.company_id,
  });
};

export const useDebtReport = () => {
  const { user } = useAuthStore();
  return useQuery({
    queryKey: ['debt_report', user?.company_id],
    queryFn: () => user?.company_id ? reportsService.getDebtReport(user.company_id) : Promise.reject("No Auth"),
    enabled: !!user?.company_id,
  });
};

export const useProfitAndLoss = () => {
  const { user } = useAuthStore();
  return useQuery({
    queryKey: ['profit_loss', user?.company_id],
    queryFn: () => user?.company_id ? reportsService.getProfitAndLoss(user.company_id) : Promise.reject("No Auth"),
    enabled: !!user?.company_id,
  });
};

export const useBalanceSheet = () => {
  const { user } = useAuthStore();
  return useQuery({
    queryKey: ['balance_sheet', user?.company_id],
    queryFn: () => user?.company_id ? reportsService.getBalanceSheet(user.company_id) : Promise.reject("No Auth"),
    enabled: !!user?.company_id,
  });
};

export const useCurrencyDiffs = () => {
  const { user } = useAuthStore();
  return useQuery({
    queryKey: ['currency_diffs', user?.company_id],
    queryFn: () => user?.company_id ? reportsService.getCurrencyDiffs(user.company_id) : Promise.reject("No Auth"),
    enabled: !!user?.company_id,
  });
};

export const useCashFlow = () => {
  const { user } = useAuthStore();
  return useQuery({
    queryKey: ['cash_flow', user?.company_id],
    queryFn: () => user?.company_id ? reportsService.getCashFlow(user.company_id) : Promise.reject("No Auth"),
    enabled: !!user?.company_id,
  });
};