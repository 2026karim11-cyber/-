
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { warehouseService } from '../services/warehouseService';
import { settingsService } from '../service';
import { useAuthStore } from '../../auth/store';
import { useFeedbackStore } from '../../feedback/store';

export const useWarehouses = () => {
  const { user } = useAuthStore();
  return useQuery({
    queryKey: ['settings_warehouses', user?.company_id],
    queryFn: () => user?.company_id ? warehouseService.fetchWarehouses(user.company_id) : Promise.resolve([]),
    enabled: !!user?.company_id
  });
};

export const useWarehouseMutations = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const { showToast } = useFeedbackStore();

  const save = useMutation({
    mutationFn: (data: any) => warehouseService.addWarehouse(user!.company_id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings_warehouses'] });
      showToast("تم حفظ بيانات المستودع", 'success');
    }
  });

  const remove = useMutation({
    mutationFn: ({ id }: { id: string; isPrimary: boolean }) => warehouseService.removeWarehouse(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings_warehouses'] });
      showToast("تم حذف المستودع", 'info');
    },
    onError: (err: any) => showToast(err.message, 'error')
  });

  const setPrimary = useMutation({
    mutationFn: (warehouseId: string) => {
      if (!user?.company_id) throw new Error("No Company ID");
      return settingsService.updatePrimaryStatus(user.company_id, warehouseId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings_warehouses'] });
      showToast("تم تعيين المستودع الرئيسي بنجاح", 'success');
    }
  });

  return {
    save: save.mutate,
    remove: remove.mutate,
    setPrimary: setPrimary.mutate,
    isSaving: save.isPending
  };
};
