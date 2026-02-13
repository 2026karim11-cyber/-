import { salesApi } from './api';
import { CreateInvoiceDTO, InvoiceListItem } from './types';
import { auditService } from '../../core/services/auditService';
import { AutoFinancialLinker } from '../../core/usecases/accounting/AutoFinancialLinker';
import { inventoryApi } from '../inventory/api';

import { supabase } from '../../lib/supabaseClient';

export const salesService = {
  // ... (fetchSalesLog remains same)
  fetchSalesLog: async (companyId: string, type: string = 'sale'): Promise<InvoiceListItem[]> => {
    const { data, error } = await salesApi.getInvoices(companyId, type);
    if (error) throw error;

    return (data || []).map(item => ({
      ...item,
      party: item.party || undefined
    })) as InvoiceListItem[];
  },

  /**
   * معالجة فاتورة جديدة مع ربط محاسبي ومخزني آلي
   */
  processNewSale: async (companyId: string, userId: string, data: CreateInvoiceDTO, paymentMethod: 'cash' | 'card' | 'credit' = 'credit') => {
    // 1. Resolve Warehouse if missing
    let targetWarehouseId = data.warehouse_id;
    if (!targetWarehouseId) {
      const { warehouseService } = await import('../settings/services/warehouseService');
      targetWarehouseId = await warehouseService.resolveWarehouse(companyId) || '';
    }

    const { data: invoice, error } = await salesApi.createInvoice(companyId, userId, { ...data, warehouse_id: targetWarehouseId });
    if (error) throw error;

    const inv = invoice as any;

    // 2. التحديث المخزني الآلي (خصم الكميات)
    try {
      if (data.status === 'posted' || data.status === 'paid') {
        for (const item of data.items) {
          await inventoryApi.recordTransaction({
            company_id: companyId,
            product_id: item.productId,
            warehouse_id: targetWarehouseId,
            transaction_type: 'OUT',
            quantity: -Math.abs(item.quantity),
            unit_cost: item.unitPrice,
            reference_type: 'sale',
            reference_id: inv.id,
            created_by: userId,
            notes: `مبيعات آتية من فاتورة رقم ${inv.invoice_number}`
          } as any);
        }

        // 3. تسجيل الدفعة المالية (للحفاظ على دورة محاسبية مغلقة)
        if (paymentMethod === 'cash' || paymentMethod === 'card') {
          await supabase.from('payments').insert({
            company_id: companyId,
            payment_date: new Date().toISOString(),
            amount: inv.total_amount,
            currency_code: 'SAR',
            payment_method: paymentMethod,
            reference_id: inv.id,
            reference_type: 'sale',
            party_id: data.party_id,
            description: `دفعة تلقائية لفاتورة مبيعات ${inv.invoice_number}`,
            status: 'posted',
            created_by: userId
          });
        }
      }
    } catch (e) {
      console.warn("Inventory deduction or Payment recording failed for sale:", e);
    }

    // 3. الربط المحاسبي الآلي (تم نقله للواجهة الخلفية)

    await auditService.logAction(companyId, userId, 'create_invoice', {
      entity_type: 'invoice',
      entity_id: inv.id,
      new_values: { type: data.invoice_type, total: inv.total_amount }
    });

    return invoice;
  },

  getStats: async (companyId: string) => {
    const { data } = await salesApi.getInvoices(companyId);
    const total = (data as any[])?.reduce((sum, s) => sum + (Number(s.total_amount) || 0), 0) || 0;
    return {
      totalSales: total,
      invoiceCount: data?.length || 0,
      avgSale: data?.length ? total / data.length : 0
    };
  }
};
