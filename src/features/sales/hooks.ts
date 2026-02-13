
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { salesApi } from './api';
import { salesService } from './service';
import { useAuthStore } from '../auth/store';
import { useFeedbackStore } from '../feedback/store';
import { CreateInvoiceDTO } from './types';
import { offlineService } from '../../lib/offlineService';

export const useInvoices = () => {
  const { user } = useAuthStore();
  const companyId = user?.company_id;
  return useQuery({
    queryKey: ['invoices', companyId],
    queryFn: () => companyId ? salesService.fetchSalesLog(companyId) : Promise.resolve([]),
    enabled: !!companyId,
  });
};

export const useSalesStats = () => {
  const { user } = useAuthStore();
  const companyId = user?.company_id;
  return useQuery({
    queryKey: ['sales_stats', companyId],
    queryFn: () => companyId ? salesService.getStats(companyId) : Promise.resolve(null),
    enabled: !!companyId,
  });
};

export const useInvoiceDetails = (invoiceId: string | null) => {
  return useQuery({
    queryKey: ['invoice_details', invoiceId],
    queryFn: async () => {
        if (!invoiceId) return null;
        // Unwrap the response to return only the data
        const { data, error } = await salesApi.getInvoiceDetails(invoiceId);
        if (error) throw error;
        return data;
    },
    enabled: !!invoiceId,
  });
};

export const useCreateInvoice = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const { showToast } = useFeedbackStore();

  return useMutation({
    mutationFn: async (data: CreateInvoiceDTO) => {
      if (!user?.company_id || !user?.id) throw new Error("Missing user info");
      
      try {
        return await salesService.processNewSale(user.company_id, user.id, data);
      } catch (error: any) {
        if (!navigator.onLine) {
          console.log('Offline detected. Queuing invoice creation.');
          await offlineService.queueAction({
              type: 'CREATE_INVOICE',
              payload: { data, companyId: user.company_id, userId: user.id }
          });
          // Fix: Cast `reg` to `any` to access the `sync` property
          if ('serviceWorker' in navigator) {
             await navigator.serviceWorker.ready.then((reg: any) => reg.sync?.register('offline-sync'));
          }
          // Return a mock response for optimistic UI
          return { id: `offline-${Date.now()}`, invoice_number: 'PENDING-SYNC', ...data };
        }
        throw error;
      }
    },
    onSuccess: (data: any) => {
      if (data.id?.startsWith('offline-')) {
        showToast('تم حفظ الفاتورة محلياً وستتم مزامنتها عند عودة الاتصال', 'info');
      } else {
        showToast(`تم إصدار الفاتورة #${data.invoice_number} بنجاح`, 'success');
      }
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (error: any) => {
      showToast(error.message || 'فشل في إصدار الفاتورة', 'error');
    }
  });
};

export const useNextInvoiceNumber = () => {
    const { user } = useAuthStore();
    return useQuery({
        queryKey: ['next_invoice_number', user?.company_id],
        queryFn: async () => {
            if (!user?.company_id) return 'N/A';
            // Unwrap the response to prevent object rendering error
            const { data, error } = await salesApi.getNextInvoiceNumber(user.company_id);
            if (error) throw error;
            return data || 'INV-00001';
        },
        enabled: !!user?.company_id,
        staleTime: Infinity,
    });
};
