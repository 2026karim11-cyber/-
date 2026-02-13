
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsService } from '../services/settingsService';
import { useAuthStore } from '../../auth/store';
import { useFeedbackStore } from '../../feedback/store';
import { CompanySettings } from '../types';

export const useCompanySettings = () => {
    const { user } = useAuthStore();
    const queryClient = useQueryClient();
    const { showToast } = useFeedbackStore();

    const query = useQuery({
        queryKey: ['company_settings', user?.company_id],
        queryFn: () => user?.company_id ? settingsService.getCompanySettings(user.company_id) : Promise.resolve(null),
        enabled: !!user?.company_id,
    });

    const mutation = useMutation({
        mutationFn: (data: Partial<CompanySettings>) => {
            if (!user?.company_id) throw new Error("No Company ID");
            return settingsService.updateCompanySettings(user.company_id, data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['company_settings'] });
            showToast("تم تحديث الإعدادات بنجاح", 'success');
        },
        onError: (err: any) => {
            showToast(err.message || "فشل تحديث الإعدادات", 'error');
        }
    });

    return {
        settings: query.data as CompanySettings | undefined,
        isLoading: query.isLoading,
        updateSettings: mutation.mutate,
        isUpdating: mutation.isPending
    };
};
