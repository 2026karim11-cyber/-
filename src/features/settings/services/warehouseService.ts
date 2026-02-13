
import { supabase } from '../../../lib/supabaseClient';
import { WarehouseFormData } from '../types';

export const warehouseService = {
  fetchWarehouses: async (companyId: string) => {
    const { data, error } = await supabase
      .from('warehouses')
      .select('id, name_ar, location, is_primary')
      .eq('company_id', companyId)
      .order('name_ar', { ascending: true });

    if (error) return [];
    return data;
  },

  addWarehouse: async (companyId: string, data: WarehouseFormData) => {
    return await (supabase
      .from('warehouses')
      .insert({
        company_id: companyId,
        code: `WH-${Math.random().toString(36).substring(2, 7).toUpperCase()}`, // Generate required code
        name_ar: data.name,
        location: data.location,
        is_primary: data.is_primary || false
      } as any)
      .select('id, name_ar, location, is_primary')
      .single() as any);
  },

  removeWarehouse: async (id: string) => {
    return await (supabase.from('warehouses').delete().eq('id', id) as any);
  },

  updatePrimaryStatus: async (companyId: string, warehouseId: string) => {
    // 1. Reset all to false
    await (supabase.from('warehouses').update({ is_primary: false } as any).eq('company_id', companyId) as any);

    // 2. Set target to true
    return await (supabase.from('warehouses').update({ is_primary: true } as any).eq('id', warehouseId) as any);
  },

  /**
   * Resolve the primary warehouse or the first available one for a company
   */
  resolveWarehouse: async (companyId: string) => {
    const { data } = await supabase
      .from('warehouses')
      .select('id, is_primary')
      .eq('company_id', companyId)
      .order('is_primary', { ascending: false });

    return data?.[0]?.id || null;
  },
};
