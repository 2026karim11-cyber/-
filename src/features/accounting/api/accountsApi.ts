
import { supabase } from '../../../lib/supabaseClient';

export const accountsApi = {
  getAccounts: async (companyId: string) => {
    return await supabase
      .from('accounts')
      .select('*')
      .eq('company_id', companyId)
      .is('deleted_at', null)
      .order('code', { ascending: true });
  },

  createAccount: async (account: any) => {
    return await supabase
      .from('accounts')
      .insert(account)
      .select()
      .single();
  },

  deleteAccount: async (id: string) => {
    return await supabase
      .from('accounts')
      .update({ deleted_at: new Date().toISOString() } as any)
      .eq('id', id);
  }
};
