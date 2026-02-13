
export type ExpenseStatus = 'draft' | 'posted' | 'paid' | 'void';

export interface ExpenseCategory {
  id: string;
  name: string;
  description?: string | null;
  is_system: boolean;
  color?: string;
}

export interface Expense {
  id: string;
  category_id: string;
  category?: { name_ar: string };
  category_name?: string;
  voucher_number?: string | null;
  description: string;
  amount: number;
  net_amount?: number;
  tax_amount?: number;
  tax_rate_id?: string | null;
  tax_rate?: { name_ar: string; rate: number };
  is_taxable?: boolean;
  currency_code: string;
  exchange_rate: number;
  expense_date: string;
  status: ExpenseStatus;
  payment_method: 'cash' | 'bank' | 'credit';
  payment_account_id?: string | null;
  supplier_id?: string | null;
  supplier?: { name: string };
  cost_center_id?: string | null;
  cost_center?: { name_ar: string };
  notes?: string | null;
  attachments?: any[];
  is_recurring: boolean;
  frequency?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  recurring_end_date?: string;
  created_at?: string;
}

export interface ExpenseFormData {
  category_id: string;
  voucher_number?: string;
  description: string;
  amount: number;
  net_amount?: number;
  tax_amount?: number;
  tax_rate_id?: string;
  is_taxable?: boolean;
  currency_code: string;
  exchange_rate: number;
  expense_date: string;
  status: ExpenseStatus;
  payment_method: 'cash' | 'bank' | 'credit';
  payment_account_id?: string;
  supplier_id?: string;
  cost_center_id?: string;
  notes?: string;
  is_recurring: boolean;
  frequency?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  recurring_end_date?: string;
}

export interface ExpenseCategorySummary {
  name: string;
  value: number;
  color: string;
}

export interface ExpenseStats {
  totalExpenses: number;
  paidExpenses: number;
  pendingExpenses: number;
  categoriesCount: number;
}