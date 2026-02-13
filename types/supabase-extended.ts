import { Database as GeneratedDatabase } from './supabase-database';

export interface Database {
    public: {
        Tables: GeneratedDatabase['public']['Tables'] & {
            journal_entries: {
                Row: {
                    id: string;
                    company_id: string;
                    entry_number: string;
                    entry_date: string;
                    description: string | null;
                    reference_type: string | null;
                    reference_id: string | null;
                    total_debit: number;
                    total_credit: number;
                    status: string;
                    created_by: string | null;
                    created_at: string;
                    updated_at?: string;
                };
                Insert: {
                    id?: string;
                    company_id: string;
                    entry_number: string;
                    entry_date?: string;
                    description?: string | null;
                    reference_type?: string | null;
                    reference_id?: string | null;
                    total_debit: number;
                    total_credit: number;
                    status: string;
                    created_by?: string | null;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    company_id?: string;
                    entry_number?: string;
                    entry_date?: string;
                    description?: string | null;
                    reference_type?: string | null;
                    reference_id?: string | null;
                    total_debit?: number;
                    total_credit?: number;
                    status?: string;
                    created_by?: string | null;
                    created_at?: string;
                    updated_at?: string;
                };
                Relationships: [];
            };
            journal_entry_lines: {
                Row: {
                    id: string;
                    journal_entry_id: string;
                    account_id: string;
                    line_number: number;
                    description: string | null;
                    debit_amount: number;
                    credit_amount: number;
                    currency: string | null;
                    exchange_rate: number;
                    cost_center_id?: string | null;
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    journal_entry_id: string;
                    account_id: string;
                    line_number: number;
                    description?: string | null;
                    debit_amount: number;
                    credit_amount: number;
                    currency?: string | null;
                    exchange_rate?: number;
                    cost_center_id?: string | null;
                    created_at?: string;
                };
                Update: {
                    id?: string;
                    journal_entry_id?: string;
                    account_id?: string;
                    line_number?: number;
                    description?: string | null;
                    debit_amount?: number;
                    credit_amount?: number;
                    currency?: string | null;
                    exchange_rate?: number;
                    cost_center_id?: string | null;
                    created_at?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "journal_entry_lines_journal_entry_id_fkey"
                        columns: ["journal_entry_id"]
                        referencedRelation: "journal_entries"
                        referencedColumns: ["id"]
                    },
                    {
                        foreignKeyName: "journal_entry_lines_account_id_fkey"
                        columns: ["account_id"]
                        referencedRelation: "accounts"
                        referencedColumns: ["id"]
                    }
                ];
            };
        };
        Views: {
            view_trial_balance: {
                Row: {
                    id: string | null;
                    company_id: string | null;
                    code: string | null;
                    name: string | null;
                    type: 'asset' | 'liability' | 'equity' | 'revenue' | 'expense' | null;
                    total_debit: number | null;
                    total_credit: number | null;
                    net_balance: number | null;
                };
            };
            view_income_statement: {
                Row: {
                    company_id: string | null;
                    total_revenue: number | null;
                    total_expenses: number | null;
                    net_profit: number | null;
                };
            };
            view_balance_sheet: {
                Row: {
                    company_id: string | null;
                    total_assets: number | null;
                    total_liabilities: number | null;
                    total_equity: number | null;
                    current_earnings: number | null;
                };
            };
            view_customer_balances: {
                Row: {
                    customer_id: string; // ID is usually not null in view if driven by table
                    customer_name: string;
                    company_id: string;
                    current_balance: number;
                    last_transaction_date: string | null;
                };
            };
            view_supplier_balances: {
                Row: {
                    supplier_id: string;
                    supplier_name: string;
                    company_id: string;
                    current_balance: number;
                    last_transaction_date: string | null;
                };
            };
        };
        Functions: GeneratedDatabase['public']['Functions'];
        Enums: GeneratedDatabase['public']['Enums'];
        CompositeTypes: GeneratedDatabase['public']['CompositeTypes'];
    };
}
