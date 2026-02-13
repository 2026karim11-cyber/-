
import { supabase } from '../../lib/supabaseClient';
import { CreateInvoiceDTO } from './types';

export const salesApi = {
  getInvoices: async (companyId: string, type: string = 'sale') => {
    return await supabase
      .from('invoices')
      .select(`
        *,
        party:parties (name_ar)
      `)
      .eq('company_id', companyId)
      .eq('invoice_type', type)
      .is('deleted_at', null)
      .order('created_at', { ascending: false });
  },

  getNextInvoiceNumber: async (companyId: string, type: string = 'sale') => {
    // Fallback logic since RPC is unavailable
    const year = new Date().getFullYear();
    let prefix = 'DOC-';
    // Simplified logic: sale -> INV, purchase -> PO
    if (type === 'sale') prefix = `INV-${year}-`;
    if (type === 'purchase') prefix = `PO-${year}-`;
    if (type === 'quotation') prefix = `QT-${year}-`;

    const { data } = await supabase
      .from('invoices')
      .select('invoice_number')
      .eq('company_id', companyId)
      .ilike('invoice_number', `${prefix}%`)
      .order('invoice_number', { ascending: false })
      .limit(1)
      .maybeSingle();

    let nextSeq = 1;
    if (data && data.invoice_number) {
      const parts = data.invoice_number.split('-');
      const lastSeq = parseInt(parts[parts.length - 1]);
      if (!isNaN(lastSeq)) nextSeq = lastSeq + 1;
    }

    return { data: `${prefix}${String(nextSeq).padStart(6, '0')}`, error: null };
  },

  createInvoice: async (companyId: string, userId: string, data: CreateInvoiceDTO) => {
    // 1. Calculations
    const subtotal = data.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    const taxAmount = data.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice * (item.taxRate / 100)), 0);
    const totalAmount = subtotal + taxAmount - (data.discount_amount || 0);

    // 2. Generate Number (Client-side fallback)
    const { data: invNumber } = await salesApi.getNextInvoiceNumber(companyId, data.invoice_type);

    // 3. Save Invoice Header
    const invoicePayload = {
      company_id: companyId,
      party_id: data.party_id,
      invoice_number: invNumber || `INV-TEMP-${Date.now()}`,
      invoice_type: data.invoice_type,
      status: data.status,
      subtotal,
      tax_amount: taxAmount,
      total_amount: totalAmount,
      discount_amount: data.discount_amount,
      notes: data.notes,
      created_by: userId,
      issue_date: new Date().toISOString(),
      due_date: data.due_date,
      warehouse_id: data.warehouse_id,
      currency_code: data.currency_code || 'SAR',
      exchange_rate: 1
    };

    const { data: invoice, error: invError } = await supabase
      .from('invoices')
      .insert(invoicePayload as any)
      .select('*, party:parties(name_ar)')
      .single();

    if (invError) throw invError;
    const inv = invoice as any;

    // 4. Save Invoice Items
    const itemsToInsert = data.items.map((item, index) => ({
      invoice_id: inv.id,
      line_number: index + 1,
      product_id: item.productId,
      description_ar: item.name,
      quantity: item.quantity,
      unit_price: item.unitPrice,
      tax_rate: item.taxRate,
      tax_amount: (item.quantity * item.unitPrice * (item.taxRate / 100)),
      subtotal: item.quantity * item.unitPrice,
      total: (item.quantity * item.unitPrice) * (1 + (item.taxRate / 100))
    }));

    const { error: itemsError } = await supabase
      .from('invoice_items')
      .insert(itemsToInsert as any);

    if (itemsError) {
      console.error("Error inserting invoice items:", itemsError);
      throw itemsError;
    }

    return { data: invoice, error: null };
  },

  deleteInvoice: async (id: string) => {
    return await supabase
      .from('invoices')
      .update({ deleted_at: new Date().toISOString() } as any)
      .eq('id', id);
  },

  getZatcaQR: async (invoiceId: string) => {
    return await supabase.rpc('generate_zatca_qr_base64' as any, {
      p_invoice_id: invoiceId
    });
  },

  getInvoiceDetails: async (invoiceId: string) => {
    return await supabase
      .from('invoices')
      .select(`
            *,
            party:parties (*),
            items:invoice_items (*)
        `)
      .eq('id', invoiceId)
      .is('deleted_at', null)
      .single();
  }
};
