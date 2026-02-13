
import { Database } from '../../core/database.types';

export type DbInvoice = Database['public']['Tables']['invoices']['Row'];
export type DbParty = Database['public']['Tables']['parties']['Row'];
export type DbProduct = Database['public']['Tables']['products']['Row'];

export interface PurchaseStats {
  invoiceCount: number;
  totalPurchases: number;
  pendingPaymentCount: number;
  totalDebt: number;
}

export interface PurchaseItem {
  productId: string;
  name: string;
  sku: string;
  partNumber: string;
  brand: string;
  quantity: number;
  costPrice: number; // سعر الشراء (قد يختلف عن المسجل في النظام)
  taxRate: number;
  total: number;
}

export interface CreatePurchaseDTO {
  supplierId: string | null;
  invoiceNumber: string; // رقم فاتورة المورد المرجعي
  items: PurchaseItem[];
  issueDate: string;
  dueDate?: string;
  notes?: string;
  status: 'draft' | 'posted';
}

export interface CreatePaymentDTO {
  supplierId: string;
  amount: number;
  date: string;
  method: 'cash' | 'bank';
  reference?: string;
  notes?: string;
}

export interface SupplyHistoryEntry {
  id: string;
  transaction_date: string;
  product_name: string;
  quantity: number;
  warehouse_name: string;
  invoice_number: string;
  supplier_name: string;
  unit_cost: number;
  total_cost: number;
}
