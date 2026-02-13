
import { Database } from '../../core/database.types';

export type CustomerStatus = 'active' | 'blocked';
export type CustomerView = 'list' | 'statements' | 'categories';

export type Customer = Database['public']['Tables']['parties']['Row'] & {
  name?: string;
  balance?: number;
  status?: CustomerStatus;
  category?: string;
};

export interface CustomerFormData {
  name: string;
  type: 'customer';
  phone?: string;
  email?: string;
  tax_number?: string;
  address?: string;
  status: CustomerStatus;
  category: string;
}

export interface CustomerStats {
  totalCount: number;
  totalBalance: number;
  activeCount: number;
  blockedCount: number;
}
