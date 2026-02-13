
import { useQuery } from '@tanstack/react-query';
import { aiService } from './service';
import { FinancialDataSnapshot } from './types';

export const useAIInsights = (data: FinancialDataSnapshot | null) => {
  return useQuery({
    queryKey: ['ai_insights', data],
    queryFn: () => data ? aiService.generateReportAnalysis(data) : Promise.reject("No Data"),
    enabled: !!data,
    staleTime: 1000 * 60 * 30, // 30 mins
  });
};