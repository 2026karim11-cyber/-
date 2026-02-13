import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabaseClient';
import { purchasesService } from './service';
import { useAuthStore } from '../auth/store';
import { useFeedbackStore } from '../feedback/store';
import { CreatePurchaseDTO, CreatePaymentDTO } from './types';
import { purchasesApi } from './api';
import { usePartySearch } from '../parties/hooks';

// Fix: Added missing usePurchases hook to fetch purchase history
export const usePurchases = () => {
  const { user } = useAuthStore();
  const companyId = user?.company_id;
  return useQuery({
    queryKey: ['purchases', companyId],
    queryFn: () => companyId ? purchasesService.getPurchases(companyId) : Promise.resolve([]),
    enabled: !!companyId,
  });
};

// Fix: Added missing usePurchaseStats hook for dashboard summary
export const usePurchaseStats = () => {
  const { user } = useAuthStore();
  const companyId = user?.company_id;
  return useQuery({
    queryKey: ['purchase_stats', companyId],
    queryFn: () => companyId ? purchasesService.getStats(companyId) : Promise.resolve(null),
    enabled: !!companyId,
  });
};

// Fix: Added missing usePurchaseDetails hook for viewing a single invoice
export const usePurchaseDetails = (purchaseId: string | null) => {
  return useQuery({
    queryKey: ['purchase_details', purchaseId],
    queryFn: () => purchaseId ? purchasesApi.getPurchaseDetails(purchaseId) : Promise.resolve(null),
    enabled: !!purchaseId,
  });
};

export const useCreatePurchase = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const { showToast } = useFeedbackStore();

  return useMutation({
    mutationFn: async (data: CreatePurchaseDTO) => {
      if (!user?.company_id || !user?.id) throw new Error("Authentication failed");

      // نرسل الفاتورة بحالة 'posted' لتفعيل الـ Trigger المخزني والمحاسبي في SQL
      return purchasesService.processPurchase(data, user.company_id, user.id);
    },
    onSuccess: (invoice) => {
      showToast(`تم توريد الفاتورة بنجاح وتحديث الأرصدة المخزنية والمالية`, 'success');
      queryClient.invalidateQueries({ queryKey: ['purchases'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
    },
    onError: (err: any) => {
      showToast(err.message || "فشل توريد الفاتورة", 'error');
    }
  });
};

// Fix: Added missing useCreatePayment hook for supplier payments
export const useCreatePayment = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const { showToast } = useFeedbackStore();

  return useMutation({
    mutationFn: async (data: CreatePaymentDTO) => {
      if (!user?.company_id || !user?.id) throw new Error("Authentication failed");
      return purchasesApi.createSupplierPayment(data, user.company_id, user.id);
    },
    onSuccess: () => {
      showToast('تم تسجيل سند الصرف بنجاح', 'success');
      queryClient.invalidateQueries({ queryKey: ['purchases'] });
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
    },
    onError: (err: any) => showToast(err.message || "فشل تسجيل السند", 'error')
  });
};

// Fix: Added missing usePurchasesAnalytics hook for charting
export const usePurchasesAnalytics = () => {
  const { user } = useAuthStore();
  const companyId = user?.company_id;
  return useQuery({
    queryKey: ['purchases_analytics', companyId],
    queryFn: () => companyId ? purchasesService.getAnalytics(companyId) : Promise.resolve(null),
    enabled: !!companyId,
  });
};

// Fix: Added missing useSupplierSearch hook for purchase forms
export const useSupplierSearch = (query: string) => {
  return usePartySearch('supplier', query);
};
// Fix: Added hook to fetch next invoice number
export const useNextInvoiceNumber = (type: 'purchase' | 'return' = 'purchase') => {
  const { user } = useAuthStore();
  const companyId = user?.company_id;

  return useQuery({
    queryKey: ['next_invoice_number', type, companyId],
    queryFn: async () => {
      if (!companyId) return null;
      const { data, error } = await supabase.rpc('generate_sequence_number', {
        p_company_id: companyId,
        p_sequence_type: type
      });
      if (error) throw error;
      return data as string;
    },
    enabled: !!companyId,
    staleTime: 0, // Always fetch fresh
    gcTime: 0 // Don't cache
  });
};

export const useSupplyHistory = () => {
  const { user } = useAuthStore();
  const companyId = user?.company_id;
  return useQuery({
    queryKey: ['supply_history', companyId],
    queryFn: () => companyId ? purchasesService.getSupplyHistory(companyId) : Promise.resolve([]),
    enabled: !!companyId,
  });
};
