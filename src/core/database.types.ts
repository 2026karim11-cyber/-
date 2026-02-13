export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      account_types: {
        Row: {
          code: string
          company_id: string | null
          created_at: string | null
          id: string
          is_system: boolean | null
          main_type: string
          name_ar: string
          name_en: string | null
        }
        Insert: {
          code: string
          company_id?: string | null
          created_at?: string | null
          id?: string
          is_system?: boolean | null
          main_type: string
          name_ar: string
          name_en?: string | null
        }
        Update: {
          code?: string
          company_id?: string | null
          created_at?: string | null
          id?: string
          is_system?: boolean | null
          main_type?: string
          name_ar?: string
          name_en?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "account_types_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      accounts: {
        Row: {
          account_type_id: string | null
          allow_manual_entry: boolean | null
          code: string
          company_id: string
          created_at: string | null
          currency_code: string | null
          current_balance: number | null
          deleted_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          is_bank_account: boolean | null
          is_cash_account: boolean | null
          is_parent: boolean | null
          is_system: boolean | null
          level: number | null
          main_type: string
          metadata: Json | null
          name_ar: string
          name_en: string | null
          normal_balance: string
          opening_balance: number | null
          parent_id: string | null
          tags: Json | null
          updated_at: string | null
        }
        Insert: {
          account_type_id?: string | null
          allow_manual_entry?: boolean | null
          code: string
          company_id: string
          created_at?: string | null
          currency_code?: string | null
          current_balance?: number | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          is_bank_account?: boolean | null
          is_cash_account?: boolean | null
          is_parent?: boolean | null
          is_system?: boolean | null
          level?: number | null
          main_type: string
          metadata?: Json | null
          name_ar: string
          name_en?: string | null
          normal_balance: string
          opening_balance?: number | null
          parent_id?: string | null
          tags?: Json | null
          updated_at?: string | null
        }
        Update: {
          account_type_id?: string | null
          allow_manual_entry?: boolean | null
          code?: string
          company_id?: string
          created_at?: string | null
          currency_code?: string | null
          current_balance?: number | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          is_bank_account?: boolean | null
          is_cash_account?: boolean | null
          is_parent?: boolean | null
          is_system?: boolean | null
          level?: number | null
          main_type?: string
          metadata?: Json | null
          name_ar?: string
          name_en?: string | null
          normal_balance?: string
          opening_balance?: number | null
          parent_id?: string | null
          tags?: Json | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "accounts_account_type_id_fkey"
            columns: ["account_type_id"]
            isOneToOne: false
            referencedRelation: "account_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accounts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accounts_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accounts_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "v_account_balances"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          company_id: string | null
          created_at: string | null
          entity_id: string | null
          entity_type: string | null
          id: string
          metadata: Json | null
          new_data: Json | null
          old_data: Json | null
          record_id: string | null
          table_name: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          company_id?: string | null
          created_at?: string | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          metadata?: Json | null
          new_data?: Json | null
          old_data?: Json | null
          record_id?: string | null
          table_name?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          company_id?: string | null
          created_at?: string | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          metadata?: Json | null
          new_data?: Json | null
          old_data?: Json | null
          record_id?: string | null
          table_name?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activity_logs_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      channels: {
        Row: {
          company_id: string
          created_at: string | null
          description: string | null
          id: string
          is_private: boolean | null
          name: string
        }
        Insert: {
          company_id: string
          created_at?: string | null
          description?: string | null
          id?: string
          is_private?: boolean | null
          name: string
        }
        Update: {
          company_id?: string
          created_at?: string | null
          description?: string | null
          id?: string
          is_private?: boolean | null
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "channels_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      companies: {
        Row: {
          address: string | null
          base_currency: string
          city: string | null
          commercial_registration: string | null
          country: string | null
          created_at: string | null
          email: string | null
          fiscal_year_start_month: number | null
          id: string
          is_active: boolean | null
          logo_url: string | null
          name_ar: string
          name_en: string | null
          owner_id: string
          phone: string | null
          settings: Json | null
          tax_number: string | null
          updated_at: string | null
          website: string | null
        }
        Insert: {
          address?: string | null
          base_currency?: string
          city?: string | null
          commercial_registration?: string | null
          country?: string | null
          created_at?: string | null
          email?: string | null
          fiscal_year_start_month?: number | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name_ar: string
          name_en?: string | null
          owner_id: string
          phone?: string | null
          settings?: Json | null
          tax_number?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Update: {
          address?: string | null
          base_currency?: string
          city?: string | null
          commercial_registration?: string | null
          country?: string | null
          created_at?: string | null
          email?: string | null
          fiscal_year_start_month?: number | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name_ar?: string
          name_en?: string | null
          owner_id?: string
          phone?: string | null
          settings?: Json | null
          tax_number?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Relationships: []
      }
      company_settings: {
        Row: {
          company_id: string
          financial_settings: Json | null
          id: string
          inventory_settings: Json | null
          invoice_settings: Json | null
          tax_settings: Json | null
          updated_at: string | null
        }
        Insert: {
          company_id: string
          financial_settings?: Json | null
          id?: string
          inventory_settings?: Json | null
          invoice_settings?: Json | null
          tax_settings?: Json | null
          updated_at?: string | null
        }
        Update: {
          company_id?: string
          financial_settings?: Json | null
          id?: string
          inventory_settings?: Json | null
          invoice_settings?: Json | null
          tax_settings?: Json | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "company_settings_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: true
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      cost_centers: {
        Row: {
          code: string
          company_id: string
          created_at: string | null
          id: string
          is_active: boolean | null
          name_ar: string
          name_en: string | null
        }
        Insert: {
          code: string
          company_id: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name_ar: string
          name_en?: string | null
        }
        Update: {
          code?: string
          company_id?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name_ar?: string
          name_en?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cost_centers_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      currencies: {
        Row: {
          code: string
          created_at: string | null
          is_active: boolean | null
          is_base: boolean | null
          name_ar: string
          name_en: string | null
          symbol: string | null
        }
        Insert: {
          code: string
          created_at?: string | null
          is_active?: boolean | null
          is_base?: boolean | null
          name_ar: string
          name_en?: string | null
          symbol?: string | null
        }
        Update: {
          code?: string
          created_at?: string | null
          is_active?: boolean | null
          is_base?: boolean | null
          name_ar?: string
          name_en?: string | null
          symbol?: string | null
        }
        Relationships: []
      }
      exchange_rates: {
        Row: {
          company_id: string | null
          created_at: string | null
          currency_code: string | null
          effective_date: string
          id: string
          is_active: boolean | null
          rate_to_base: number
        }
        Insert: {
          company_id?: string | null
          created_at?: string | null
          currency_code?: string | null
          effective_date: string
          id?: string
          is_active?: boolean | null
          rate_to_base: number
        }
        Update: {
          company_id?: string | null
          created_at?: string | null
          currency_code?: string | null
          effective_date?: string
          id?: string
          is_active?: boolean | null
          rate_to_base?: number
        }
        Relationships: [
          {
            foreignKeyName: "exchange_rates_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exchange_rates_currency_code_fkey"
            columns: ["currency_code"]
            isOneToOne: false
            referencedRelation: "currencies"
            referencedColumns: ["code"]
          },
        ]
      }
      expense_categories: {
        Row: {
          color: string | null
          company_id: string | null
          created_at: string | null
          description: string | null
          id: string
          is_system: boolean | null
          name_ar: string
          name_en: string | null
        }
        Insert: {
          color?: string | null
          company_id?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_system?: boolean | null
          name_ar: string
          name_en?: string | null
        }
        Update: {
          color?: string | null
          company_id?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_system?: boolean | null
          name_ar?: string
          name_en?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "expense_categories_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      expenses: {
        Row: {
          amount: number
          attachments: Json | null
          category_id: string | null
          company_id: string | null
          cost_center_id: string | null
          created_at: string | null
          created_by: string | null
          currency_code: string | null
          description: string | null
          exchange_rate: number | null
          expense_date: string | null
          id: string
          is_taxable: boolean | null
          net_amount: number | null
          notes: string | null
          payment_account_id: string | null
          payment_method: string | null
          recurrence_id: string | null
          reference_number: string | null
          status: string | null
          supplier_id: string | null
          tax_amount: number | null
          tax_rate_id: string | null
          updated_at: string | null
        }
        Insert: {
          amount: number
          attachments?: Json | null
          category_id?: string | null
          company_id?: string | null
          cost_center_id?: string | null
          created_at?: string | null
          created_by?: string | null
          currency_code?: string | null
          description?: string | null
          exchange_rate?: number | null
          expense_date?: string | null
          id?: string
          is_taxable?: boolean | null
          net_amount?: number | null
          notes?: string | null
          payment_account_id?: string | null
          payment_method?: string | null
          recurrence_id?: string | null
          reference_number?: string | null
          status?: string | null
          supplier_id?: string | null
          tax_amount?: number | null
          tax_rate_id?: string | null
          updated_at?: string | null
        }
        Update: {
          amount?: number
          attachments?: Json | null
          category_id?: string | null
          company_id?: string | null
          cost_center_id?: string | null
          created_at?: string | null
          created_by?: string | null
          currency_code?: string | null
          description?: string | null
          exchange_rate?: number | null
          expense_date?: string | null
          id?: string
          is_taxable?: boolean | null
          net_amount?: number | null
          notes?: string | null
          payment_account_id?: string | null
          payment_method?: string | null
          recurrence_id?: string | null
          reference_number?: string | null
          status?: string | null
          supplier_id?: string | null
          tax_amount?: number | null
          tax_rate_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "expenses_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "expense_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_cost_center_id_fkey"
            columns: ["cost_center_id"]
            isOneToOne: false
            referencedRelation: "cost_centers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_payment_account_id_fkey"
            columns: ["payment_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_payment_account_id_fkey"
            columns: ["payment_account_id"]
            isOneToOne: false
            referencedRelation: "v_account_balances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "parties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_tax_rate_id_fkey"
            columns: ["tax_rate_id"]
            isOneToOne: false
            referencedRelation: "tax_rates"
            referencedColumns: ["id"]
          },
        ]
      }
      financial_bonds: {
        Row: {
          amount: number
          amount_in_base_currency: number | null
          approved_at: string | null
          approved_by: string | null
          attachments: Json | null
          bank_name: string | null
          bond_date: string
          bond_number: string
          bond_type: string
          cash_account_id: string
          check_date: string | null
          check_number: string | null
          company_id: string
          counterparty_account_id: string | null
          created_at: string | null
          created_by: string | null
          currency_code: string | null
          description: string
          exchange_rate: number | null
          id: string
          journal_entry_id: string | null
          notes: string | null
          party_id: string | null
          party_name: string | null
          payment_method: string | null
          reference_id: string | null
          reference_number: string | null
          reference_type: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          amount: number
          amount_in_base_currency?: number | null
          approved_at?: string | null
          approved_by?: string | null
          attachments?: Json | null
          bank_name?: string | null
          bond_date: string
          bond_number: string
          bond_type: string
          cash_account_id: string
          check_date?: string | null
          check_number?: string | null
          company_id: string
          counterparty_account_id?: string | null
          created_at?: string | null
          created_by?: string | null
          currency_code?: string | null
          description: string
          exchange_rate?: number | null
          id?: string
          journal_entry_id?: string | null
          notes?: string | null
          party_id?: string | null
          party_name?: string | null
          payment_method?: string | null
          reference_id?: string | null
          reference_number?: string | null
          reference_type?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          amount?: number
          amount_in_base_currency?: number | null
          approved_at?: string | null
          approved_by?: string | null
          attachments?: Json | null
          bank_name?: string | null
          bond_date?: string
          bond_number?: string
          bond_type?: string
          cash_account_id?: string
          check_date?: string | null
          check_number?: string | null
          company_id?: string
          counterparty_account_id?: string | null
          created_at?: string | null
          created_by?: string | null
          currency_code?: string | null
          description?: string
          exchange_rate?: number | null
          id?: string
          journal_entry_id?: string | null
          notes?: string | null
          party_id?: string | null
          party_name?: string | null
          payment_method?: string | null
          reference_id?: string | null
          reference_number?: string | null
          reference_type?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "financial_bonds_cash_account_id_fkey"
            columns: ["cash_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_bonds_cash_account_id_fkey"
            columns: ["cash_account_id"]
            isOneToOne: false
            referencedRelation: "v_account_balances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_bonds_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_bonds_counterparty_account_id_fkey"
            columns: ["counterparty_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_bonds_counterparty_account_id_fkey"
            columns: ["counterparty_account_id"]
            isOneToOne: false
            referencedRelation: "v_account_balances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_bonds_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_bonds_party_id_fkey"
            columns: ["party_id"]
            isOneToOne: false
            referencedRelation: "parties"
            referencedColumns: ["id"]
          },
        ]
      }
      financial_transactions: {
        Row: {
          account_id: string
          balance_after: number | null
          company_id: string
          created_at: string | null
          credit: number | null
          debit: number | null
          description: string | null
          id: string
          reference_id: string | null
          reference_type: string | null
          transaction_date: string
        }
        Insert: {
          account_id: string
          balance_after?: number | null
          company_id: string
          created_at?: string | null
          credit?: number | null
          debit?: number | null
          description?: string | null
          id?: string
          reference_id?: string | null
          reference_type?: string | null
          transaction_date?: string
        }
        Update: {
          account_id?: string
          balance_after?: number | null
          company_id?: string
          created_at?: string | null
          credit?: number | null
          debit?: number | null
          description?: string | null
          id?: string
          reference_id?: string | null
          reference_type?: string | null
          transaction_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "financial_transactions_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_transactions_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "v_account_balances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_transactions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      fiscal_years: {
        Row: {
          closed_at: string | null
          company_id: string
          created_at: string | null
          end_date: string
          id: string
          is_closed: boolean | null
          name_ar: string
          start_date: string
        }
        Insert: {
          closed_at?: string | null
          company_id: string
          created_at?: string | null
          end_date: string
          id?: string
          is_closed?: boolean | null
          name_ar: string
          start_date: string
        }
        Update: {
          closed_at?: string | null
          company_id?: string
          created_at?: string | null
          end_date?: string
          id?: string
          is_closed?: boolean | null
          name_ar?: string
          start_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "fiscal_years_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_transactions: {
        Row: {
          company_id: string
          created_at: string | null
          created_by: string | null
          from_warehouse_id: string | null
          id: string
          notes: string | null
          product_id: string
          quantity: number
          reference_id: string | null
          reference_number: string | null
          reference_type: string | null
          to_warehouse_id: string | null
          total_cost: number | null
          transaction_date: string | null
          transaction_type: string
          unit_cost: number | null
          warehouse_id: string
        }
        Insert: {
          company_id: string
          created_at?: string | null
          created_by?: string | null
          from_warehouse_id?: string | null
          id?: string
          notes?: string | null
          product_id: string
          quantity: number
          reference_id?: string | null
          reference_number?: string | null
          reference_type?: string | null
          to_warehouse_id?: string | null
          total_cost?: number | null
          transaction_date?: string | null
          transaction_type: string
          unit_cost?: number | null
          warehouse_id: string
        }
        Update: {
          company_id?: string
          created_at?: string | null
          created_by?: string | null
          from_warehouse_id?: string | null
          id?: string
          notes?: string | null
          product_id?: string
          quantity?: number
          reference_id?: string | null
          reference_number?: string | null
          reference_type?: string | null
          to_warehouse_id?: string | null
          total_cost?: number | null
          transaction_date?: string | null
          transaction_type?: string
          unit_cost?: number | null
          warehouse_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_transactions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_transactions_from_warehouse_id_fkey"
            columns: ["from_warehouse_id"]
            isOneToOne: false
            referencedRelation: "v_inventory_balance"
            referencedColumns: ["warehouse_id"]
          },
          {
            foreignKeyName: "inventory_transactions_from_warehouse_id_fkey"
            columns: ["from_warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_transactions_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_transactions_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "v_inventory_balance"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_transactions_to_warehouse_id_fkey"
            columns: ["to_warehouse_id"]
            isOneToOne: false
            referencedRelation: "v_inventory_balance"
            referencedColumns: ["warehouse_id"]
          },
          {
            foreignKeyName: "inventory_transactions_to_warehouse_id_fkey"
            columns: ["to_warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_transactions_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "v_inventory_balance"
            referencedColumns: ["warehouse_id"]
          },
          {
            foreignKeyName: "inventory_transactions_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_items: {
        Row: {
          created_at: string | null
          description_ar: string
          description_en: string | null
          discount_amount: number | null
          discount_percentage: number | null
          id: string
          invoice_id: string | null
          line_number: number
          metadata: Json | null
          notes: string | null
          product_id: string | null
          quantity: number
          subtotal: number
          tax_amount: number | null
          tax_rate: number | null
          total: number
          unit_price: number
        }
        Insert: {
          created_at?: string | null
          description_ar: string
          description_en?: string | null
          discount_amount?: number | null
          discount_percentage?: number | null
          id?: string
          invoice_id?: string | null
          line_number: number
          metadata?: Json | null
          notes?: string | null
          product_id?: string | null
          quantity: number
          subtotal: number
          tax_amount?: number | null
          tax_rate?: number | null
          total: number
          unit_price: number
        }
        Update: {
          created_at?: string | null
          description_ar?: string
          description_en?: string | null
          discount_amount?: number | null
          discount_percentage?: number | null
          id?: string
          invoice_id?: string | null
          line_number?: number
          metadata?: Json | null
          notes?: string | null
          product_id?: string | null
          quantity?: number
          subtotal?: number
          tax_amount?: number | null
          tax_rate?: number | null
          total?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoice_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "v_inventory_balance"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          attachments: Json | null
          company_id: string
          created_at: string | null
          created_by: string | null
          currency_code: string | null
          deleted_at: string | null
          discount_amount: number | null
          discount_percentage: number | null
          due_date: string | null
          exchange_rate: number | null
          id: string
          internal_notes: string | null
          invoice_number: string
          invoice_type: string
          issue_date: string
          notes: string | null
          other_charges: number | null
          paid_amount: number | null
          party_address: string | null
          party_id: string | null
          party_name: string | null
          party_tax_number: string | null
          posted_at: string | null
          reference_number: string | null
          remaining_amount: number | null
          shipping_cost: number | null
          status: string | null
          subtotal: number | null
          tax_amount: number | null
          terms_conditions: string | null
          total_amount: number | null
          updated_at: string | null
          warehouse_id: string | null
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          attachments?: Json | null
          company_id: string
          created_at?: string | null
          created_by?: string | null
          currency_code?: string | null
          deleted_at?: string | null
          discount_amount?: number | null
          discount_percentage?: number | null
          due_date?: string | null
          exchange_rate?: number | null
          id?: string
          internal_notes?: string | null
          invoice_number: string
          invoice_type: string
          issue_date: string
          notes?: string | null
          other_charges?: number | null
          paid_amount?: number | null
          party_address?: string | null
          party_id?: string | null
          party_name?: string | null
          party_tax_number?: string | null
          posted_at?: string | null
          reference_number?: string | null
          remaining_amount?: number | null
          shipping_cost?: number | null
          status?: string | null
          subtotal?: number | null
          tax_amount?: number | null
          terms_conditions?: string | null
          total_amount?: number | null
          updated_at?: string | null
          warehouse_id?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          attachments?: Json | null
          company_id?: string
          created_at?: string | null
          created_by?: string | null
          currency_code?: string | null
          deleted_at?: string | null
          discount_amount?: number | null
          discount_percentage?: number | null
          due_date?: string | null
          exchange_rate?: number | null
          id?: string
          internal_notes?: string | null
          invoice_number?: string
          invoice_type?: string
          issue_date?: string
          notes?: string | null
          other_charges?: number | null
          paid_amount?: number | null
          party_address?: string | null
          party_id?: string | null
          party_name?: string | null
          party_tax_number?: string | null
          posted_at?: string | null
          reference_number?: string | null
          remaining_amount?: number | null
          shipping_cost?: number | null
          status?: string | null
          subtotal?: number | null
          tax_amount?: number | null
          terms_conditions?: string | null
          total_amount?: number | null
          updated_at?: string | null
          warehouse_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invoices_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_party_id_fkey"
            columns: ["party_id"]
            isOneToOne: false
            referencedRelation: "parties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "v_inventory_balance"
            referencedColumns: ["warehouse_id"]
          },
          {
            foreignKeyName: "invoices_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      journal_entries: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          attachments: Json | null
          company_id: string
          created_at: string | null
          created_by: string | null
          currency_code: string | null
          deleted_at: string | null
          description: string
          entry_date: string
          entry_number: string
          id: string
          is_auto_generated: boolean | null
          is_recurring: boolean | null
          notes: string | null
          posted_at: string | null
          posted_by: string | null
          posting_date: string | null
          reference_id: string | null
          reference_number: string | null
          reference_type: string | null
          reversal_reason: string | null
          reversed_at: string | null
          reversed_by: string | null
          status: string | null
          total_credit: number | null
          total_debit: number | null
          updated_at: string | null
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          attachments?: Json | null
          company_id: string
          created_at?: string | null
          created_by?: string | null
          currency_code?: string | null
          deleted_at?: string | null
          description: string
          entry_date: string
          entry_number: string
          id?: string
          is_auto_generated?: boolean | null
          is_recurring?: boolean | null
          notes?: string | null
          posted_at?: string | null
          posted_by?: string | null
          posting_date?: string | null
          reference_id?: string | null
          reference_number?: string | null
          reference_type?: string | null
          reversal_reason?: string | null
          reversed_at?: string | null
          reversed_by?: string | null
          status?: string | null
          total_credit?: number | null
          total_debit?: number | null
          updated_at?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          attachments?: Json | null
          company_id?: string
          created_at?: string | null
          created_by?: string | null
          currency_code?: string | null
          deleted_at?: string | null
          description?: string
          entry_date?: string
          entry_number?: string
          id?: string
          is_auto_generated?: boolean | null
          is_recurring?: boolean | null
          notes?: string | null
          posted_at?: string | null
          posted_by?: string | null
          posting_date?: string | null
          reference_id?: string | null
          reference_number?: string | null
          reference_type?: string | null
          reversal_reason?: string | null
          reversed_at?: string | null
          reversed_by?: string | null
          status?: string | null
          total_credit?: number | null
          total_debit?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "journal_entries_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      journal_entry_lines: {
        Row: {
          account_id: string
          cost_center_id: string | null
          created_at: string | null
          credit_amount: number | null
          debit_amount: number | null
          description: string | null
          id: string
          journal_entry_id: string | null
          line_number: number
          metadata: Json | null
          party_id: string | null
          project_id: string | null
          reference_number: string | null
        }
        Insert: {
          account_id: string
          cost_center_id?: string | null
          created_at?: string | null
          credit_amount?: number | null
          debit_amount?: number | null
          description?: string | null
          id?: string
          journal_entry_id?: string | null
          line_number: number
          metadata?: Json | null
          party_id?: string | null
          project_id?: string | null
          reference_number?: string | null
        }
        Update: {
          account_id?: string
          cost_center_id?: string | null
          created_at?: string | null
          credit_amount?: number | null
          debit_amount?: number | null
          description?: string | null
          id?: string
          journal_entry_id?: string | null
          line_number?: number
          metadata?: Json | null
          party_id?: string | null
          project_id?: string | null
          reference_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "journal_entry_lines_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entry_lines_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "v_account_balances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entry_lines_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entry_lines_party_id_fkey"
            columns: ["party_id"]
            isOneToOne: false
            referencedRelation: "parties"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          attachments: Json | null
          channel_id: string | null
          company_id: string
          content: string
          created_at: string | null
          id: string
          sender_id: string | null
        }
        Insert: {
          attachments?: Json | null
          channel_id?: string | null
          company_id: string
          content: string
          created_at?: string | null
          id?: string
          sender_id?: string | null
        }
        Update: {
          attachments?: Json | null
          channel_id?: string | null
          company_id?: string
          content?: string
          created_at?: string | null
          id?: string
          sender_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "messages_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "channels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "v_user_permissions"
            referencedColumns: ["user_id"]
          },
        ]
      }
      number_sequences: {
        Row: {
          company_id: string
          created_at: string | null
          id: string
          last_reset_date: string | null
          module: string
          next_number: number | null
          padding: number | null
          prefix: string | null
          suffix: string | null
        }
        Insert: {
          company_id: string
          created_at?: string | null
          id?: string
          last_reset_date?: string | null
          module: string
          next_number?: number | null
          padding?: number | null
          prefix?: string | null
          suffix?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string | null
          id?: string
          last_reset_date?: string | null
          module?: string
          next_number?: number | null
          padding?: number | null
          prefix?: string | null
          suffix?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "number_sequences_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      parties: {
        Row: {
          address: string | null
          category: string | null
          city: string | null
          code: string | null
          commercial_registration: string | null
          company_id: string
          contact_person: string | null
          country: string | null
          created_at: string | null
          credit_limit: number | null
          currency_code: string | null
          current_balance: number | null
          deleted_at: string | null
          email: string | null
          id: string
          is_active: boolean | null
          metadata: Json | null
          mobile: string | null
          name_ar: string
          name_en: string | null
          notes: string | null
          opening_balance: number | null
          payment_terms: string | null
          phone: string | null
          postal_code: string | null
          rating: number | null
          region: string | null
          tags: Json | null
          tax_number: string | null
          type: string
          updated_at: string | null
          website: string | null
        }
        Insert: {
          address?: string | null
          category?: string | null
          city?: string | null
          code?: string | null
          commercial_registration?: string | null
          company_id: string
          contact_person?: string | null
          country?: string | null
          created_at?: string | null
          credit_limit?: number | null
          currency_code?: string | null
          current_balance?: number | null
          deleted_at?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          metadata?: Json | null
          mobile?: string | null
          name_ar: string
          name_en?: string | null
          notes?: string | null
          opening_balance?: number | null
          payment_terms?: string | null
          phone?: string | null
          postal_code?: string | null
          rating?: number | null
          region?: string | null
          tags?: Json | null
          tax_number?: string | null
          type: string
          updated_at?: string | null
          website?: string | null
        }
        Update: {
          address?: string | null
          category?: string | null
          city?: string | null
          code?: string | null
          commercial_registration?: string | null
          company_id?: string
          contact_person?: string | null
          country?: string | null
          created_at?: string | null
          credit_limit?: number | null
          currency_code?: string | null
          current_balance?: number | null
          deleted_at?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          metadata?: Json | null
          mobile?: string | null
          name_ar?: string
          name_en?: string | null
          notes?: string | null
          opening_balance?: number | null
          payment_terms?: string | null
          phone?: string | null
          postal_code?: string | null
          rating?: number | null
          region?: string | null
          tags?: Json | null
          tax_number?: string | null
          type?: string
          updated_at?: string | null
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "parties_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      party_categories: {
        Row: {
          company_id: string
          created_at: string
          id: string
          name: string
          type: string
          updated_at: string
        }
        Insert: {
          company_id: string
          created_at?: string
          id?: string
          name: string
          type: string
          updated_at?: string
        }
        Update: {
          company_id?: string
          created_at?: string
          id?: string
          name?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "party_categories_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          account_id: string | null
          amount: number
          company_id: string
          created_at: string | null
          created_by: string | null
          currency_code: string | null
          description: string | null
          exchange_rate: number | null
          id: string
          party_id: string | null
          payment_date: string
          payment_method: string
          reference_id: string | null
          reference_type: string | null
          status: string | null
        }
        Insert: {
          account_id?: string | null
          amount: number
          company_id: string
          created_at?: string | null
          created_by?: string | null
          currency_code?: string | null
          description?: string | null
          exchange_rate?: number | null
          id?: string
          party_id?: string | null
          payment_date?: string
          payment_method: string
          reference_id?: string | null
          reference_type?: string | null
          status?: string | null
        }
        Update: {
          account_id?: string | null
          amount?: number
          company_id?: string
          created_at?: string | null
          created_by?: string | null
          currency_code?: string | null
          description?: string | null
          exchange_rate?: number | null
          id?: string
          party_id?: string | null
          payment_date?: string
          payment_method?: string
          reference_id?: string | null
          reference_type?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "v_account_balances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "v_user_permissions"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "payments_party_id_fkey"
            columns: ["party_id"]
            isOneToOne: false
            referencedRelation: "parties"
            referencedColumns: ["id"]
          },
        ]
      }
      permissions: {
        Row: {
          category: string
          code: string
          created_at: string | null
          display_name: string
          id: string
        }
        Insert: {
          category: string
          code: string
          created_at?: string | null
          display_name: string
          id?: string
        }
        Update: {
          category?: string
          code?: string
          created_at?: string | null
          display_name?: string
          id?: string
        }
        Relationships: []
      }
      product_categories: {
        Row: {
          code: string | null
          company_id: string
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          name_ar: string
          name_en: string | null
          parent_id: string | null
          updated_at: string | null
        }
        Insert: {
          code?: string | null
          company_id: string
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name_ar: string
          name_en?: string | null
          parent_id?: string | null
          updated_at?: string | null
        }
        Update: {
          code?: string | null
          company_id?: string
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name_ar?: string
          name_en?: string | null
          parent_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_categories_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      product_stock: {
        Row: {
          available_quantity: number | null
          average_cost: number | null
          company_id: string
          id: string
          last_cost: number | null
          product_id: string
          quantity: number | null
          reserved_quantity: number | null
          updated_at: string | null
          warehouse_id: string
        }
        Insert: {
          available_quantity?: number | null
          average_cost?: number | null
          company_id: string
          id?: string
          last_cost?: number | null
          product_id: string
          quantity?: number | null
          reserved_quantity?: number | null
          updated_at?: string | null
          warehouse_id: string
        }
        Update: {
          available_quantity?: number | null
          average_cost?: number | null
          company_id?: string
          id?: string
          last_cost?: number | null
          product_id?: string
          quantity?: number | null
          reserved_quantity?: number | null
          updated_at?: string | null
          warehouse_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_stock_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_stock_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_stock_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "v_inventory_balance"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_stock_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "v_inventory_balance"
            referencedColumns: ["warehouse_id"]
          },
          {
            foreignKeyName: "product_stock_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          barcode: string | null
          brand: string | null
          category_id: string | null
          code: string
          color: string | null
          company_id: string
          cost_price: number | null
          created_at: string | null
          deleted_at: string | null
          description_ar: string | null
          description_en: string | null
          dimensions: string | null
          id: string
          image_url: string | null
          images: Json | null
          is_active: boolean | null
          is_featured: boolean | null
          manufacturer: string | null
          max_stock: number | null
          metadata: Json | null
          min_stock: number | null
          name_ar: string
          name_en: string | null
          notes: string | null
          product_type: string | null
          reorder_level: number | null
          sale_price: number | null
          size: string | null
          tax_rate: number | null
          tax_rate_id: string | null
          track_inventory: boolean | null
          unit_id: string | null
          updated_at: string | null
          weight: number | null
        }
        Insert: {
          barcode?: string | null
          brand?: string | null
          category_id?: string | null
          code: string
          color?: string | null
          company_id: string
          cost_price?: number | null
          created_at?: string | null
          deleted_at?: string | null
          description_ar?: string | null
          description_en?: string | null
          dimensions?: string | null
          id?: string
          image_url?: string | null
          images?: Json | null
          is_active?: boolean | null
          is_featured?: boolean | null
          manufacturer?: string | null
          max_stock?: number | null
          metadata?: Json | null
          min_stock?: number | null
          name_ar: string
          name_en?: string | null
          notes?: string | null
          product_type?: string | null
          reorder_level?: number | null
          sale_price?: number | null
          size?: string | null
          tax_rate?: number | null
          tax_rate_id?: string | null
          track_inventory?: boolean | null
          unit_id?: string | null
          updated_at?: string | null
          weight?: number | null
        }
        Update: {
          barcode?: string | null
          brand?: string | null
          category_id?: string | null
          code?: string
          color?: string | null
          company_id?: string
          cost_price?: number | null
          created_at?: string | null
          deleted_at?: string | null
          description_ar?: string | null
          description_en?: string | null
          dimensions?: string | null
          id?: string
          image_url?: string | null
          images?: Json | null
          is_active?: boolean | null
          is_featured?: boolean | null
          manufacturer?: string | null
          max_stock?: number | null
          metadata?: Json | null
          min_stock?: number | null
          name_ar?: string
          name_en?: string | null
          notes?: string | null
          product_type?: string | null
          reorder_level?: number | null
          sale_price?: number | null
          size?: string | null
          tax_rate?: number | null
          tax_rate_id?: string | null
          track_inventory?: boolean | null
          unit_id?: string | null
          updated_at?: string | null
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_tax_rate_id_fkey"
            columns: ["tax_rate_id"]
            isOneToOne: false
            referencedRelation: "tax_rates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units_of_measure"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          company_id: string | null
          created_at: string | null
          department: string | null
          email: string
          full_name: string
          id: string
          is_active: boolean | null
          last_login_at: string | null
          permissions: Json | null
          phone: string | null
          position: string | null
          role: string | null
          role_id: string | null
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          company_id?: string | null
          created_at?: string | null
          department?: string | null
          email: string
          full_name: string
          id: string
          is_active?: boolean | null
          last_login_at?: string | null
          permissions?: Json | null
          phone?: string | null
          position?: string | null
          role?: string | null
          role_id?: string | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          company_id?: string | null
          created_at?: string | null
          department?: string | null
          email?: string
          full_name?: string
          id?: string
          is_active?: boolean | null
          last_login_at?: string | null
          permissions?: Json | null
          phone?: string | null
          position?: string | null
          role?: string | null
          role_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      role_permissions: {
        Row: {
          permission_id: string
          role_id: string
        }
        Insert: {
          permission_id: string
          role_id: string
        }
        Update: {
          permission_id?: string
          role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_permissions_permission_id_fkey"
            columns: ["permission_id"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "role_permissions_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      roles: {
        Row: {
          code: string
          company_id: string | null
          created_at: string | null
          description: string | null
          id: string
          name: string
        }
        Insert: {
          code: string
          company_id?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          name: string
        }
        Update: {
          code?: string
          company_id?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "roles_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_movements: {
        Row: {
          batch_number: string | null
          company_id: string
          created_at: string | null
          created_by: string | null
          deleted_at: string | null
          direction: string
          expiry_date: string | null
          from_warehouse_id: string | null
          id: string
          notes: string | null
          product_id: string
          quantity: number
          reference_number: string | null
          serial_numbers: Json | null
          to_warehouse_id: string | null
          total_cost: number | null
          transaction_date: string | null
          transaction_id: string | null
          transaction_type: string | null
          unit_cost: number | null
          warehouse_id: string
        }
        Insert: {
          batch_number?: string | null
          company_id: string
          created_at?: string | null
          created_by?: string | null
          deleted_at?: string | null
          direction: string
          expiry_date?: string | null
          from_warehouse_id?: string | null
          id?: string
          notes?: string | null
          product_id: string
          quantity: number
          reference_number?: string | null
          serial_numbers?: Json | null
          to_warehouse_id?: string | null
          total_cost?: number | null
          transaction_date?: string | null
          transaction_id?: string | null
          transaction_type?: string | null
          unit_cost?: number | null
          warehouse_id: string
        }
        Update: {
          batch_number?: string | null
          company_id?: string
          created_at?: string | null
          created_by?: string | null
          deleted_at?: string | null
          direction?: string
          expiry_date?: string | null
          from_warehouse_id?: string | null
          id?: string
          notes?: string | null
          product_id?: string
          quantity?: number
          reference_number?: string | null
          serial_numbers?: Json | null
          to_warehouse_id?: string | null
          total_cost?: number | null
          transaction_date?: string | null
          transaction_id?: string | null
          transaction_type?: string | null
          unit_cost?: number | null
          warehouse_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_movements_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_from_warehouse_id_fkey"
            columns: ["from_warehouse_id"]
            isOneToOne: false
            referencedRelation: "v_inventory_balance"
            referencedColumns: ["warehouse_id"]
          },
          {
            foreignKeyName: "stock_movements_from_warehouse_id_fkey"
            columns: ["from_warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "v_inventory_balance"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_to_warehouse_id_fkey"
            columns: ["to_warehouse_id"]
            isOneToOne: false
            referencedRelation: "v_inventory_balance"
            referencedColumns: ["warehouse_id"]
          },
          {
            foreignKeyName: "stock_movements_to_warehouse_id_fkey"
            columns: ["to_warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "v_inventory_balance"
            referencedColumns: ["warehouse_id"]
          },
          {
            foreignKeyName: "stock_movements_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      tax_rates: {
        Row: {
          company_id: string
          created_at: string | null
          id: string
          is_active: boolean | null
          is_default: boolean | null
          name_ar: string
          name_en: string | null
          rate: number
        }
        Insert: {
          company_id: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          is_default?: boolean | null
          name_ar: string
          name_en?: string | null
          rate: number
        }
        Update: {
          company_id?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          is_default?: boolean | null
          name_ar?: string
          name_en?: string | null
          rate?: number
        }
        Relationships: [
          {
            foreignKeyName: "tax_rates_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      units_of_measure: {
        Row: {
          code: string
          company_id: string | null
          created_at: string | null
          id: string
          is_system: boolean | null
          name_ar: string
          name_en: string | null
          symbol: string | null
        }
        Insert: {
          code: string
          company_id?: string | null
          created_at?: string | null
          id?: string
          is_system?: boolean | null
          name_ar: string
          name_en?: string | null
          symbol?: string | null
        }
        Update: {
          code?: string
          company_id?: string | null
          created_at?: string | null
          id?: string
          is_system?: boolean | null
          name_ar?: string
          name_en?: string | null
          symbol?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "units_of_measure_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      warehouses: {
        Row: {
          capacity: number | null
          code: string
          company_id: string
          created_at: string | null
          deleted_at: string | null
          id: string
          is_active: boolean | null
          is_primary: boolean | null
          location: string | null
          manager_id: string | null
          name_ar: string
          name_en: string | null
          notes: string | null
          updated_at: string | null
        }
        Insert: {
          capacity?: number | null
          code: string
          company_id: string
          created_at?: string | null
          deleted_at?: string | null
          id?: string
          is_active?: boolean | null
          is_primary?: boolean | null
          location?: string | null
          manager_id?: string | null
          name_ar: string
          name_en?: string | null
          notes?: string | null
          updated_at?: string | null
        }
        Update: {
          capacity?: number | null
          code?: string
          company_id?: string
          created_at?: string | null
          deleted_at?: string | null
          id?: string
          is_active?: boolean | null
          is_primary?: boolean | null
          location?: string | null
          manager_id?: string | null
          name_ar?: string
          name_en?: string | null
          notes?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "warehouses_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      v_account_balances: {
        Row: {
          account_type_id: string | null
          balance: number | null
          code: string | null
          company_id: string | null
          currency_code: string | null
          id: string | null
          main_type: string | null
          name_ar: string | null
          name_en: string | null
        }
        Relationships: [
          {
            foreignKeyName: "accounts_account_type_id_fkey"
            columns: ["account_type_id"]
            isOneToOne: false
            referencedRelation: "account_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accounts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      v_audit_logs: {
        Row: {
          action: string | null
          change_summary: string | null
          company_id: string | null
          created_at: string | null
          entity_id: string | null
          entity_type: string | null
          id: string | null
          new_data: Json | null
          old_data: Json | null
          user_name: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activity_logs_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      v_inventory_balance: {
        Row: {
          available_quantity: number | null
          barcode: string | null
          category_id: string | null
          category_name_ar: string | null
          company_id: string | null
          cost_price: number | null
          id: string | null
          location: string | null
          min_stock: number | null
          product_code: string | null
          product_name_ar: string | null
          quantity: number | null
          reorder_level: number | null
          sale_price: number | null
          stock_status: string | null
          track_inventory: boolean | null
          unit_id: string | null
          warehouse_id: string | null
          warehouse_name_ar: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units_of_measure"
            referencedColumns: ["id"]
          },
        ]
      }
      v_trial_balance: {
        Row: {
          code: string | null
          company_id: string | null
          name_ar: string | null
          net_balance: number | null
          total_credit: number | null
          total_debit: number | null
          type_id: string | null
          type_name: string | null
        }
        Relationships: [
          {
            foreignKeyName: "accounts_account_type_id_fkey"
            columns: ["type_id"]
            isOneToOne: false
            referencedRelation: "account_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accounts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      v_user_permissions: {
        Row: {
          company_id: string | null
          full_name: string | null
          permission_code: string | null
          role_code: string | null
          user_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      v_customer_balances: {
        Row: {
          id: string | null
          company_id: string | null
          name_ar: string | null
          current_balance: number | null
          customer_id: string | null
          customer_name: string | null
          last_transaction_date: string | null
        }
        Relationships: []
      }
      v_supplier_balances: {
        Row: {
          id: string | null
          company_id: string | null
          name_ar: string | null
          current_balance: number | null
          supplier_id: string | null
          supplier_name: string | null
          last_transaction_date: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      auth_company_id: { Args: never; Returns: string }
      create_financial_bond: {
        Args: {
          p_amount: number
          p_cash_account_id: string
          p_company_id: string
          p_counterparty_id: string
          p_counterparty_type: string
          p_date: string
          p_description: string
          p_type: string
          p_user_id: string
        }
        Returns: string
      }
      generate_zatca_qr_base64: {
        Args: { p_invoice_id: string }
        Returns: string
      }
      get_balance_sheet: {
        Args: { p_as_of_date: string; p_company_id: string }
        Returns: {
          account_code: string
          account_id: string
          account_name: string
          account_type: string
          balance: number
          total_credit: number
          total_debit: number
        }[]
      }
      get_income_statement: {
        Args: { p_company_id: string; p_end_date: string; p_start_date: string }
        Returns: {
          account_code: string
          account_id: string
          account_name: string
          account_type: string
          balance: number
          total_credit: number
          total_debit: number
        }[]
      }
      get_my_company_id: { Args: never; Returns: string }
      has_permission: { Args: { p_permission_code: string }; Returns: boolean }
      post_journal_entry: {
        Args: {
          p_company_id: string
          p_currency_code?: string
          p_description: string
          p_entry_date: string
          p_lines: Json
          p_reference_id?: string
          p_reference_type?: string
          p_user_id: string
        }
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
  | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
  ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
    DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
  : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
    DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
  ? R
  : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
    DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] &
    DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
  ? R
  : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
  | keyof DefaultSchema["Tables"]
  | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
  ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
  : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
    Insert: infer I
  }
  ? I
  : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
    Insert: infer I
  }
  ? I
  : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
  | keyof DefaultSchema["Tables"]
  | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
  ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
  : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
    Update: infer U
  }
  ? U
  : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
    Update: infer U
  }
  ? U
  : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
  | keyof DefaultSchema["Enums"]
  | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
  ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
  : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
  | keyof DefaultSchema["CompositeTypes"]
  | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
  ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
  : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
