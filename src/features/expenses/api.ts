
import { supabase } from '../../lib/supabaseClient';

export const expensesApi = {
  getExpenseCategories: async (companyId: string) => {
    return await supabase
      .from('expense_categories' as any)
      .select('*')
      .eq('company_id', companyId);
  },

  getExpensesRaw: async (companyId: string) => {
    return await supabase
      .from('expenses' as any)
      .select(`
            *,
            category:expense_categories (name_ar),
            supplier:parties!expenses_supplier_id_fkey (name_ar),
            tax_rate:tax_rates (name_ar, rate),
            cost_center:cost_centers (name_ar)
        `)
      .eq('company_id', companyId)
      .order('expense_date', { ascending: false });
  },

  createExpenseRecord: async (expense: any) => {
    return await supabase
      .from('expenses')
      .insert(expense)
      .select(`
        *,
        category:expense_categories (name_ar),
        supplier:parties!expenses_supplier_id_fkey (name_ar),
        tax_rate:tax_rates (name_ar, rate),
        cost_center:cost_centers (name_ar)
      `)
      .single();
  },

  createExpenseCategory: async (categoryData: any) => {
    return await supabase
      .from('expense_categories')
      .insert(categoryData)
      .select()
      .single();
  },

  deleteExpenseRecord: async (id: string) => {
    return await supabase.from('expenses').delete().eq('id', id);
  }
};
