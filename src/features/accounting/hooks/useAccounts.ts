
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { accountingService } from '../services/index';
import { useAuthStore } from '../../auth/store';
import { AccountFormData } from '../types/index';
import { useFeedbackStore } from '../../feedback/store';

export const useAccounts = () => {
  const { user } = useAuthStore();

  return useQuery({
    queryKey: ['accounts', user?.company_id],
    queryFn: () => user?.company_id ? accountingService.getAccounts(user.company_id) : Promise.resolve([]),
    enabled: !!user?.company_id
  });
};

export const useAccountMutations = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const { showToast } = useFeedbackStore();

  const seedAccounts = useMutation({
    mutationFn: () => {
      if (!user?.company_id) throw new Error("No Company ID");
      return accountingService.seedDefaultAccounts(user.company_id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
    }
  });

  const createAccount = useMutation({
      mutationFn: (data: AccountFormData) => {
          if (!user?.company_id) throw new Error("No Company ID");
          return accountingService.createAccount(data, user.company_id);
      },
      onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['accounts'] });
      }
  });

  const deleteAccount = useMutation({
      mutationFn: ({ id, isSystem }: { id: string; isSystem: boolean }) => {
          return accountingService.deleteAccount(id, isSystem);
      },
      onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['accounts'] });
      },
      onError: (err: any) => {
          alert(err.message || 'لا يمكن حذف الحساب');
      }
  });

  const seedYemeniExchanges = useMutation({
    mutationFn: () => {
      if (!user?.company_id) throw new Error("No Company ID");
      return accountingService.seedYemeniExchanges(user.company_id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      showToast("تمت إضافة حسابات الصرافة اليمنية بنجاح", 'success');
    },
    onError: (err: any) => {
        showToast(`فشل إضافة الحسابات: ${err.message}`, 'error');
    }
  });

  return {
    seedAccounts: seedAccounts.mutate,
    createAccount: createAccount.mutate,
    deleteAccount: deleteAccount.mutate,
    isSeeding: seedAccounts.isPending,
    isCreating: createAccount.isPending,
    isDeleting: deleteAccount.isPending,
    seedYemeniExchanges: seedYemeniExchanges.mutate,
    isSeedingExchanges: seedYemeniExchanges.isPending,
  };
};