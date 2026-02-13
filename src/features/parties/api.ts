
import { supabase } from '../../lib/supabaseClient';
import { PartyFormData, PartyType } from './types';

export const partiesApi = {
  getParties: async (companyId: string, type: PartyType | 'both') => {
    let query = supabase
      .from('parties')
      .select('*')
      .eq('company_id', companyId);

    if (type !== 'both') {
      query = query.eq('type', type);
    }

    return await query.order('name_ar', { ascending: true });
  },

  saveParty: async (companyId: string, data: PartyFormData, id?: string) => {
    const payload = {
      company_id: companyId,
      type: data.type,
      name_ar: data.name,
      phone: data.phone,
      email: data.email,
      tax_number: data.tax_number,
      address: data.address,
      category: data.category,
      is_active: data.status === 'active'
    };

    if (id) {
      return await supabase.from('parties' as any).update(payload as any).eq('id', id).select().single() as any;
    }
    return await supabase.from('parties' as any).insert(payload as any).select().single() as any;
  },

  deleteParty: async (id: string) => {
    return await supabase.from('parties').delete().eq('id', id);
  },

  search: async (companyId: string, type: PartyType | 'both', query: string) => {
    let q = supabase
      .from('parties')
      .select('*')
      .eq('company_id', companyId);

    if (type !== 'both') {
      q = q.eq('type', type);
    }

    return await q.or(`name_ar.ilike.%${query}%,phone.ilike.%${query}%`)
      .limit(10);
  },

  getGeneralCustomer: async (companyId: string) => {
    // 1. Try to find existing General Customer
    const { data: existing } = await supabase
      .from('parties')
      .select('*')
      .eq('company_id', companyId)
      .eq('type', 'customer')
      .eq('name_ar', 'الزبون العام')
      .maybeSingle();

    if (existing) return existing;

    // 2. If not found, create it
    try {
      const { data: created, error } = await supabase
        .from('parties' as any)
        .insert({
          company_id: companyId,
          type: 'customer',
          name_ar: 'الزبون العام',
          phone: null,
          email: null,
          address: null,
          is_active: true
        })
        .select()
        .single() as any;

      if (error) throw error;
      return created;
    } catch (error: any) {
      // If unique violation (23505), it means another process created it just now.
      // Return the existing one.
      if (error.code === '23505' || error.message?.includes('duplicate key')) {
        const { data: existingRetry } = await supabase
          .from('parties')
          .select('*')
          .eq('company_id', companyId)
          .eq('type', 'customer')
          .eq('name_ar', 'الزبون العام')
          .single();
        if (existingRetry) return existingRetry;
      }
      throw error;
    }
  },

  // New methods for dedicated party_categories table
  getCategories: async (companyId: string, type: PartyType) => {
    return await supabase
      .from('party_categories' as any)
      .select('*')
      .eq('company_id', companyId)
      .eq('type', type)
      .order('name', { ascending: true }) as any;
  },

  saveCategory: async (companyId: string, data: { name: string, type: PartyType }, id?: string) => {
    const payload = {
      company_id: companyId,
      name: data.name,
      type: data.type
    };

    if (id) {
      return await supabase.from('party_categories' as any).update(payload as any).eq('id', id).select().single() as any;
    }
    return await supabase.from('party_categories' as any).insert(payload as any).select().single() as any;
  },

  deleteCategory: async (id: string) => {
    return await supabase.from('party_categories' as any).delete().eq('id', id) as any;
  }
};
