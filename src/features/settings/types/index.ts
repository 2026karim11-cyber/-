export type SettingsSection = 'company' | 'financial' | 'appearance' | 'backup' | 'security' | 'notifications';

export interface Company {
  id: string;
  name: string;
  english_name?: string | null;
  email?: string | null;
  website?: string | null;
  country?: string | null;
  city?: string | null;
  tax_number: string | null;
  address: string | null;
  phone: string | null;
  base_currency: string;
  logo_url?: string | null;
  cost_method: 'avg_cost' | 'fifo' | 'lifo';
}

export interface CompanyFormData extends Omit<Company, 'id'> {}

export interface Warehouse {
  id: string;
  company_id: string;
  name: string;
  location: string | null;
  is_primary: boolean;
  created_at: string;
}

export interface FiscalYear {
  id: string;
  company_id: string;
  name: string;
  start_date: string;
  end_date: string;
  is_closed: boolean;
}

export interface BackupAction {
  id: string;
  title: string;
  description: string;
  icon: any;
  color: string;
  bg: string;
  isWarning?: boolean;
}
