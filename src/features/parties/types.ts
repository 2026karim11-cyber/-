
import { Database } from '../../core/database.types';

export type PartyType = 'customer' | 'supplier' | 'both';
export type PartyStatus = 'active' | 'blocked';
export type PartyView = 'list' | 'statements' | 'categories';

export type Party = Database['public']['Tables']['parties']['Row'];

export interface PartyFormData {
  name: string;
  type: PartyType;
  phone?: string;
  email?: string;
  tax_number?: string;
  commercial_registration?: string;
  address?: string;
  status: PartyStatus;
  category: string;
  currency_code?: string;
}

export interface PartyStats {
  totalCount: number;
  totalBalance: number;
  activeCount: number;
  blockedCount: number;
}

export interface PartyCategory {
  id: string;
  name: string;
  type: PartyType;
  count?: number; // Optional for UI display
}
