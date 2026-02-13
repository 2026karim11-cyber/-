
// Add missing SettingsSection type used in SettingsPage.tsx
export type SettingsSection = 'company' | 'financial' | 'appearance' | 'backup' | 'security' | 'notifications' | 'team';

export interface Company {
  id: string;
  name: string;
  english_name?: string | null;
  tax_number?: string | null;
  base_currency: string;
  owner_id: string;
  is_active: boolean;
  settings: any; // Using any for JSONB flexibility
  created_at: string;
  updated_at: string;
}

export interface CompanyFormData extends Partial<Omit<Company, 'id' | 'owner_id' | 'created_at' | 'updated_at'>> {
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
}

export interface Invitation {
  id: string;
  email: string;
  role_id: string;
  status: 'pending' | 'accepted' | 'expired';
  expires_at: string;
  role_name?: string; // For UI display
}

export interface AuditLog {
  id: string;
  action: string;
  entity: string;
  user_name?: string;
  created_at: string;
  details?: string;
}

export interface Warehouse {
  id: string;
  name: string;
  location: string | null;
  is_primary: boolean;
}

export interface WarehouseFormData {
  name: string;
  location: string;
  is_primary: boolean;
}

export interface FiscalYear {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  is_closed: boolean;
}

export interface FiscalYearFormData {
  name: string;
  start_date: string;
  end_date: string;
}

export interface SupportedCurrency {
  code: string;
  name_ar: string;
  symbol: string;
  is_base: boolean;
}

export interface ExchangeRate {
  id: string;
  currency_code: string;
  rate_to_base: number;
  effective_date: string;
}

export interface ExchangeRateFormData {
  currency_code: string;
  rate_to_base: number;
  effective_date: string;
}

export interface AutoBackupConfig {
  enabled: boolean;
  frequency: 'daily' | 'weekly' | 'monthly';
  retentionDays: number;
  includeImages: boolean;
  lastBackupStatus: 'success' | 'failed' | 'idle';
  lastBackupTime?: string;
}

export interface CompanySettings {
  id: string;
  company_id: string;
  financial_settings: {
    base_currency?: string;
    fiscal_year_start?: string;
    reporting_basis?: 'cash' | 'accrual';
    default_account_mapping?: Record<string, string>;
  };
  tax_settings: {
    enable_tax: boolean;
    tax_number?: string;
    default_tax_rate_id?: string;
    tax_calculation_method?: 'inclusive' | 'exclusive';
  };
  inventory_settings: {
    track_inventory: boolean;
    prevent_negative_stock: boolean;
    default_warehouse_id?: string;
    low_stock_threshold?: number;
  };
  invoice_settings: {
    prefix?: string;
    terms_conditions?: string;
    logo_size?: 'sm' | 'md' | 'lg';
    show_qr_code: boolean;
  };
  updated_at: string;
}
