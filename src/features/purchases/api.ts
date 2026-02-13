
import { supabase } from '../../lib/supabaseClient';

export const purchasesApi = {
  getPurchases: async (companyId: string) => {
    return await supabase
      .from('invoices')
      .select(`
            *,
            party:parties (name_ar)
        `)
      .eq('company_id', companyId)
      .eq('invoice_type', 'purchase')
      .is('deleted_at', null)
      .order('created_at', { ascending: false });
  },

  getPurchaseDetails: async (purchaseId: string) => {
    return await supabase
      .from('invoices')
      .select(`
            *,
            party:parties (*),
            items:invoice_items (*)
        `)
      .eq('id', purchaseId)
      .is('deleted_at', null)
      .single();
  },

  createPurchase: async (companyId: string, userId: string, data: any) => {
    // 1. Generate Number
    const { data: invNumber } = await (supabase.rpc as any)('generate_sequence_number', {
      p_company_id: companyId,
      p_sequence_type: 'purchase'
    });

    // 2. Save Header - Explicitly map fields to avoid spreading invalid columns (like bill_number)
    const { data: purchase, error: invError } = await supabase
      .from('invoices')
      .insert({
        company_id: companyId,
        invoice_number: invNumber || `PUR-${Date.now()}`,
        reference_number: data.header.reference_number,
        invoice_type: 'purchase',
        party_id: data.header.party_id,
        issue_date: data.header.issue_date || new Date().toISOString(),
        total_amount: data.header.total_amount,
        status: data.header.status || 'draft',
        warehouse_id: data.header.warehouse_id,
        created_by: userId
      } as any)
      .select()
      .single();

    if (invError) throw invError;
    const pId = (purchase as any).id;

    // 3. Save Items
    const itemsToInsert = data.items.map((item: any, index: number) => ({
      invoice_id: pId,
      line_number: index + 1,
      product_id: item.product_id || item.productId,
      description_ar: item.description || item.name,
      quantity: item.quantity,
      unit_price: item.unit_price || item.costPrice,
      subtotal: (item.quantity * (item.unit_price || item.costPrice)),
      tax_rate: item.tax_rate || 15,
      tax_amount: (item.quantity * (item.unit_price || item.costPrice)) * (item.tax_rate || 15) / 100,
      total: (item.quantity * (item.unit_price || item.costPrice)) * (1 + (item.tax_rate || 15) / 100)
    }));

    const { error: itemsError } = await supabase
      .from('invoice_items')
      .insert(itemsToInsert as any);

    if (itemsError) throw itemsError;

    return purchase;
  },

  createSupplierPayment: async (data: any, companyId: string, userId: string) => {
    // Use the RPC to create a financial bond (payment) and trigger accounting
    const { data: bond, error } = await supabase.rpc('create_financial_bond', {
      p_company_id: companyId,
      p_type: 'payment',
      p_amount: data.amount,
      p_counterparty_id: data.supplierId,
      p_counterparty_type: 'supplier',
      p_cash_account_id: data.cashAccountId || '',
      p_description: data.notes || `دفع لمورد: ${data.reference || ''}`,
      p_date: new Date().toISOString(),
      p_user_id: userId
    } as any);

    if (error) throw error;
    return bond;
  }
};
