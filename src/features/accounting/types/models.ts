
import { LucideIcon } from 'lucide-react';

export type AccountType = 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
export type JournalStatus = 'posted' | 'draft' | 'void';
export type AccountingView = 'overview' | 'journal' | 'ledger' | 'trial_balance' | 'income' | 'balance_sheet' | 'accounts' | 'treasury' | 'recurring' | 'fixed_assets';

export interface Account {
  id: string;
  company_id: string;
  code: string;
  name: string;
  name_ar?: string;
  name_en?: string;
  type: AccountType;
  balance?: number;
  currency_code: string;
  is_system: boolean;
  is_active: boolean;
  is_parent: boolean;
  parent_id?: string | null;
}

export interface JournalLine {
  id?: string;
  journal_id?: string;
  account_id: string;
  description: string;
  debit: number;
  credit: number;
  cost_center_id?: string | null;
  account_name?: string; // Optional for UI display
}

export interface JournalEntry {
  id: string;
  company_id: string;
  entry_number: string;
  date: string;
  description: string;
  reference_type: string | null;
  reference_id: string | null;
  status: JournalStatus;
  created_at: string;
  created_by: string;
  journal_lines: JournalLine[];
}

export interface JournalEntryFormData {
  date: string;
  description: string;
  reference_type?: string;
  lines: Omit<JournalLine, 'id' | 'journal_id'>[];
}

export interface AccountFormData {
  code: string;
  name: string;
  type: AccountType;
  parent_id?: string;
}

export interface RecurringJournalTemplate {
  id: string;
  company_id: string;
  template_name: string;
  description?: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  next_run_date: string;
  amount: number;
  currency_code: string;
  debit_account_id: string;
  credit_account_id: string;
  is_active: boolean;
  created_at: string;
  last_run_at?: string;
  debit_account?: { id: string; name: string; code: string };
  credit_account?: { id: string; name: string; code: string };
}

export interface FixedAsset {
  id: string;
  company_id: string;
  asset_name: string;
  asset_code?: string;
  purchase_date: string;
  cost: number;
  salvage_value: number;
  useful_life_months: number;
  accumulated_depreciation: number;
  last_depreciation_date?: string;
  status: 'active' | 'retired' | 'sold';
  asset_account_id: string;
  accumulated_depreciation_account_id: string;
  depreciation_expense_account_id: string;
  created_at: string;
  created_by?: string;
  // UI Helpers
  asset_account?: { id: string; name: string; code: string };
  accumulated_depreciation_account?: { id: string; name: string; code: string };
  depreciation_expense_account?: { id: string; name: string; code: string };
}