
import { Database } from '../../core/database.types';

export type InventoryView = 'products' | 'warehouses' | 'low-stock' | 'transfers' | 'audit' | 'analysis';

export interface CarCompatibility {
  make: string;
  model: string;
  years: string[];
}

export interface WarehouseStock {
  warehouse_name: string;
  quantity: number;
  location: string;
}

export type ProductRow = Database['public']['Tables']['products']['Row'] & { deleted_at?: string | null };
export type InventoryCategoryRow = Database['public']['Tables']['product_categories']['Row'];
export type InventoryBalanceView = Database['public']['Views']['v_inventory_balance']['Row'];

export interface InventoryCategory extends InventoryCategoryRow {
  name: string; // UI alias
  productsCount?: number;
  totalStock?: number;
  totalValue?: number;
  hasAlert?: boolean;
}

export interface Product extends ProductRow {
  // View fields from v_inventory_balance
  product_code?: string;
  product_name_ar?: string;
  category_name_ar?: string;
  warehouse_id?: string;
  warehouse_name_ar?: string;
  quantity?: number;
  available_quantity?: number;

  // UI-specific computed fields or joined data
  name: string; // Map to name_ar
  sku: string;  // Map to code
  part_number?: string; // Alias for barcode/OEM
  selling_price?: number; // Alias for sale_price
  min_stock_level?: number; // Alias for min_stock
  category_name?: string;
  unit_name?: string;
  supplier_name?: string;
  tax_rate_data?: { name_ar: string; rate: number };
  total_purchases_qty?: number;
  total_sales_qty?: number;
  warehouse_distribution?: WarehouseStock[];
  stock_quantity: number;
  isLowStock?: boolean;
  compatibility?: CarCompatibility[];
  specifications?: string;
  total_profit?: number;
  alternatives?: string[];
  location?: string;
}

export interface ProductFormData {
  name_ar: string;
  name_en?: string | null;
  code: string;
  barcode?: string | null;
  category_id?: string | null;
  unit_id?: string | null;
  tax_rate_id?: string | null;
  cost_price: number;
  sale_price: number;
  tax_rate: number;
  min_stock: number;
  reorder_level: number;
  track_inventory: boolean;
  brand?: string | null;
  size?: string | null;
  image_url?: string | null;
  // UI Aliases used in forms
  name?: string;
  sku?: string;
  part_number?: string;
  stock_quantity?: number;
  unit?: string;
  category?: string;
  location?: string;
  specifications?: string;
  alternative_numbers?: string;
}

export interface CreateTransferDTO {
  from_warehouse_id: string;
  to_warehouse_id: string;
  items: { product_id: string; quantity: number }[];
}

/**
 * @deprecated Use StockMovement instead. Legacy interface for inventory_transactions table.
 */
export interface InventoryTransaction {
  company_id: string;
  product_id: string;
  warehouse_id: string;
  transaction_type: string;
  quantity: number;
  unit_cost?: number;
  total_cost?: number;
  reference_type?: string;
  reference_id?: string;
  reference_number?: string;
  created_by: string;
  transaction_date?: string;
  notes?: string;
}

export interface StockMovement {
  id?: string;
  company_id: string;
  product_id: string;
  warehouse_id: string;
  direction: 'in' | 'out';
  quantity: number;
  unit_cost?: number;
  total_cost?: number;
  transaction_id?: string;
  transaction_type?: string;
  reference_number?: string;
  batch_number?: string;
  expiry_date?: string;
  serial_numbers?: string[] | null;
  notes?: string;
  created_by?: string;
  transaction_date?: string;
  created_at?: string;
  deleted_at?: string | null;
}

export interface InventoryStats {
  count: number;
  totalValue: number;
  lowStockCount: number;
}
