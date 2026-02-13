
import { supabase } from '../../lib/supabaseClient';
import { BondFormData, BondType } from './types';

export const bondsApi = {
  getBonds: async (companyId: string, type?: BondType) => {
    let query = supabase
      .from('financial_bonds')
      .select(`
        id,
        bond_number,
        bond_date,
        description,
        status,
        amount,
        currency_code,
        party_id,
        parties (name_ar)
      `)
      .eq('company_id', companyId);

    if (type) {
      query = query.eq('bond_type', type);
    }

    return await query.order('bond_date', { ascending: false });
  },

  createBond: async (data: any) => {
    return await supabase.from('financial_bonds').insert(data).select().single();
  }
};
