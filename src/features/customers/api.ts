
import { supabase } from '../../lib/supabaseClient';
import { CustomerFormData } from './types';

export const customersApi = {
  getParties: async (companyId: string) => {
    const query = supabase
      .from('parties')
      .select('*')
      .eq('company_id', companyId)
      .eq('type', 'customer')
      .is('deleted_at', null);

    return await query.order('name_ar', { ascending: true });
  },

  getPartyTransactions: async (partyId: string) => {
    const { data: invoices } = await supabase
      .from('invoices')
      .select('id, invoice_number, issue_date, total_amount, type, status')
      .eq('party_id', partyId)
      .is('deleted_at', null)
      .order('issue_date', { ascending: true });

    const { data: journals } = await supabase
      .from('journal_entries')
      .select(`id, entry_number, entry_date, description, lines:journal_entry_lines (debit_amount, credit_amount)`)
      .eq('reference_id', partyId)
      .order('entry_date', { ascending: true });

    const { data: payments } = await supabase
      .from('payments')
      .select('id, payment_date, amount, payment_method, reference_id, description')
      .eq('party_id', partyId)
      .is('deleted_at', null)
      .order('payment_date', { ascending: true });

    return { invoices, journals, payments };
  },

  createParty: async (companyId: string, data: CustomerFormData) => {
    const { name, status, ...rest } = data;
    return await supabase
      .from('parties')
      .insert({ ...rest, name_ar: name, company_id: companyId, type: 'customer', is_active: status === 'active' })
      .select()
      .single();
  },

  updateParty: async (id: string, data: Partial<CustomerFormData>) => {
    const { name, status, ...rest } = data;
    const updateData: any = { ...rest };
    if (name) updateData.name_ar = name;
    if (status) updateData.is_active = status === 'active';

    return await supabase
      .from('parties')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();
  },

  deleteParty: async (id: string) => {
    return await supabase.from('parties').update({ deleted_at: new Date().toISOString() } as any).eq('id', id);
  },

  getCategories: async (companyId: string) => {
    const { data } = await supabase
      .from('parties')
      .select('category')
      .eq('company_id', companyId)
      .eq('type', 'customer');

    const counts: Record<string, number> = {};
    data?.forEach((p: any) => {
      const cat = p.category || 'عام';
      counts[cat] = (counts[cat] || 0) + 1;
    });

    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  },

  search: async (companyId: string, query: string) => {
    return await supabase
      .from('parties')
      .select('*')
      .eq('company_id', companyId)
      .eq('type', 'customer')
      .is('deleted_at', null)
      .ilike('name_ar', `%${query}%`)
      .limit(10);
  }
};
