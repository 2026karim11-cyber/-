
import { supabase } from '../../../lib/supabaseClient';

export const warehouseApi = {
  fetchWarehouses: async (companyId: string) => {
    return await supabase
      .from('warehouses')
      .select('id, name_ar, location, is_primary')
      .eq('company_id', companyId)
      .order('is_primary', { ascending: false });
  },

  upsertWarehouse: async (data: any) => {
    return await supabase.from('warehouses').upsert(data).select('id, name_ar, location, is_primary').single();
  },

  deleteWarehouse: async (id: string) => {
    return await supabase.from('warehouses').delete().eq('id', id);
  }
};
