
import { Database } from '../../core/database.types';

export type InvoiceStatus = 'draft' | 'posted' | 'partial_paid' | 'paid' | 'cancelled' | 'void';
export type InvoiceType = 'sale' | 'purchase' | 'return_sale' | 'return_purchase' | 'quotation' | 'proforma';

// From Database
export type DbInvoice = Database['public']['Tables']['invoices']['Row'];
export type DbInvoiceItem = Database['public']['Tables']['invoice_items']['Row'];
export type DbParty = Database['public']['Tables']['parties']['Row'];
export type DbProduct = Database['public']['Tables']['products']['Row'];

export interface CartItem {
  productId: string;
  name: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  discount?: number;
}

export interface InvoiceSummary {
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
}

export interface CreateInvoiceDTO {
  party_id: string | null;
  invoice_type: InvoiceType;
  items: CartItem[];
  discount_amount: number;
  notes?: string;
  due_date?: string;
  status: InvoiceStatus;
  warehouse_id?: string;
  currency_code?: string;
}

export interface InvoiceListItem extends DbInvoice {
  party?: { name_ar: string };
  item_count?: number;
}
