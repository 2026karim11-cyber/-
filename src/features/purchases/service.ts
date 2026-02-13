
import { purchasesApi } from './api';
import { supabase } from '../../lib/supabaseClient';
import { inventoryApi } from '../inventory/api';


export const purchasesService = {
  getPurchases: async (companyId: string) => {
    const { data, error } = await purchasesApi.getPurchases(companyId);
    if (error) throw error;

    return (data || []).map((p: any) => ({
      id: p.id,
      invoiceNumber: p.invoice_number,
      customerName: p.party?.name_ar || 'مورد عام',
      date: p.issue_date,
      total: p.total_amount,
      status: p.status,
      type: 'purchase',
      itemCount: 0
    }));
  },

  processPurchase: async (data: any, companyId: string, userId: string, paymentMethod: 'cash' | 'card' | 'credit' = 'credit') => {
    // 1. Resolve Warehouse
    let targetWarehouseId = data.warehouse_id;
    if (!targetWarehouseId) {
      const { warehouseService } = await import('../settings/services/warehouseService');
      targetWarehouseId = await warehouseService.resolveWarehouse(companyId) || null;
    }

    // 2. تجهيز البيانات للهيكل
    const header = {
      company_id: companyId,
      party_id: data.supplierId,
      reference_number: data.invoiceNumber,
      issue_date: data.issueDate,
      total_amount: data.items.reduce((acc: number, i: any) => acc + i.total, 0),
      status: data.status,
      created_by: userId,
      warehouse_id: targetWarehouseId
    };

    // 3. حفظ رأس الفاتورة وتفاصيلها
    const purchase = await purchasesApi.createPurchase(companyId, userId, { header, items: data.items });
    const pId = (purchase as any).id;

    // 4. تسجيل حركات الوارد المخزني وتحديث الأرصدة
    for (const item of data.items) {
      await inventoryApi.recordTransaction({
        product_id: item.product_id || item.productId,
        warehouse_id: targetWarehouseId,
        transaction_type: 'IN',
        quantity: item.quantity,
        reference_type: 'purchase',
        reference_id: pId,
        company_id: companyId,
        created_by: userId
      });
    }

    // 5. تسجيل الدفعة المالية (للحفاظ على دورة محاسبية مغلقة)
    if (paymentMethod === 'cash' || paymentMethod === 'card') {
      await supabase.from('payments').insert({
        company_id: companyId,
        payment_date: data.issueDate || new Date().toISOString(),
        amount: header.total_amount,
        currency_code: 'SAR',
        payment_method: paymentMethod,
        reference_id: pId,
        reference_type: 'purchase',
        party_id: data.supplierId,
        description: `دفعة تلقائية لفاتورة مشتريات ${header.reference_number}`,
        status: 'posted',
        created_by: userId
      });
    }

    // 4. الربط المحاسبي (تم نقله للواجهة الخلفية)
    // await AutoFinancialLinker.linkOperation(...)

    return purchase;
  },

  getStats: async (companyId: string) => {
    const { data } = await purchasesApi.getPurchases(companyId);
    const purchases = (data as any[]) || [];
    return {
      invoiceCount: purchases.length,
      totalPurchases: purchases.reduce((sum, p) => sum + (p.total_amount || 0), 0),
      pendingPaymentCount: purchases.filter(p => p.status !== 'posted').length,
      totalDebt: purchases.filter(p => p.invoice_type === 'credit').reduce((sum, p) => sum + (p.total_amount || 0), 0)
    };
  },

  getAnalytics: async (companyId: string) => {
    const { data } = await purchasesApi.getPurchases(companyId);
    const purchases = (data as any[]) || [];

    // Aggregate top suppliers
    const supplierTotals: Record<string, number> = {};
    purchases.forEach(p => {
      const name = p.party?.name_ar || 'مورد عام';
      supplierTotals[name] = (supplierTotals[name] || 0) + (p.total_amount || 0);
    });

    const topSuppliers = Object.entries(supplierTotals)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    // Aggregate daily volume
    const dailyTotals: Record<string, number> = {};
    purchases.forEach(p => {
      const date = p.issue_date;
      if (date) dailyTotals[date] = (dailyTotals[date] || 0) + (p.total_amount || 0);
    });

    const chartData = Object.entries(dailyTotals)
      .map(([date, amount]) => ({ date, amount }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-7);

    return { topSuppliers, chartData };
  },

  getSupplyHistory: async (companyId: string) => {
    // 1. Fetch Stock Movements
    const { data: movements, error: movementsError } = await supabase
      .from('stock_movements')
      .select(`
        id,
        transaction_date,
        quantity,
        unit_cost,
        total_cost,
        transaction_id,
        transaction_type,
        products!inner ( name_ar ),
        warehouses ( name )
      `)
      .eq('company_id', companyId)
      .eq('direction', 'IN')
      // .eq('transaction_type', 'purchase') // DEBUG: Temporarily removed to see all IN types
      .order('transaction_date', { ascending: false });

    if (movementsError) throw movementsError;
    if (!movements || movements.length === 0) return [];

    // 2. Fetch Related Invoices
    const invoiceIds = Array.from(new Set(movements.map(m => m.transaction_id).filter((id): id is string => !!id)));

    let invoicesMap: Record<string, any> = {};
    if (invoiceIds.length > 0) {
      const { data: invoices, error: invoicesError } = await supabase
        .from('invoices')
        .select('id, invoice_number, parties ( name_ar )')
        .in('id', invoiceIds);

      if (!invoicesError && invoices) {
        invoicesMap = invoices.reduce((acc, inv) => {
          acc[inv.id] = inv;
          return acc;
        }, {} as Record<string, any>);
      }
    }

    // 3. Merge Data
    return movements.map((item: any) => ({
      id: item.id,
      transaction_date: item.transaction_date,
      product_name: item.products?.name_ar || 'Unknown Product',
      quantity: item.quantity,
      warehouse_name: item.warehouses?.name || 'Unknown Warehouse',
      invoice_number: invoicesMap[item.transaction_id]?.invoice_number || '-',
      supplier_name: invoicesMap[item.transaction_id]?.parties?.name_ar || 'مورد عام',
      unit_cost: item.unit_cost,
      total_cost: item.total_cost
    }));
  }
};
