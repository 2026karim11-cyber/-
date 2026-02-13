
export interface LedgerEntry {
  date: string;
  journal_id: string;
  entry_number: string;
  description: string;
  debit: number;
  credit: number;
  balance: number; // Running balance
}

export interface TrialBalanceItem {
  account_id: string;
  code: string;
  name: string;
  type: string;
  total_debit: number;
  total_credit: number;
  net_balance: number;
}

export interface FinancialReportItem {
  category: string; // e.g., "Current Assets", "Operating Expenses"
  accounts: { name: string; balance: number }[];
  total: number;
}