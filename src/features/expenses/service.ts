
import { expensesApi } from './api';
import { Expense, ExpenseFormData, ExpenseCategorySummary, ExpenseStats } from './types';
import { AutoFinancialLinker } from '../../core/usecases/accounting/AutoFinancialLinker';

export const expensesService = {
  getExpensesExtended: async (companyId: string): Promise<Expense[]> => {
    const { data, error } = await expensesApi.getExpensesRaw(companyId);
    if (error) throw error;

    return (data || []).map((exp: any) => ({
      ...exp,
      category_name: exp.category?.name_ar || 'غير مصنف'
    }));
  },

  getExpensesList: async (companyId: string): Promise<Expense[]> => {
    return expensesService.getExpensesExtended(companyId);
  },

  getExpenseCategories: async (companyId: string) => {
    const { data, error } = await expensesApi.getExpenseCategories(companyId);
    if (error) throw error;
    return (data || []).map((cat: any) => ({
      ...cat,
      name: cat.name_ar // UI expectation
    }));
  },

  createCategory: async (companyId: string, name: string) => {
    const { data, error } = await expensesApi.createExpenseCategory({
      company_id: companyId,
      name_ar: name,
      is_system: false
    });
    if (error) throw error;
    return data;
  },

  processNewExpense: async (formData: ExpenseFormData, companyId: string, userId: string) => {
    const baseAmount = formData.amount * (formData.exchange_rate || 1);

    // 1. تسجيل المصروف في سجل المصاريف التشغيلي (مع توسيع الحقول)
    const { data: expense, error } = await expensesApi.createExpenseRecord({
      amount: formData.amount,
      net_amount: formData.net_amount,
      tax_amount: formData.tax_amount,
      tax_rate_id: formData.tax_rate_id || null,
      category_id: formData.category_id,
      description: formData.description,
      expense_date: formData.expense_date,
      payment_method: formData.payment_method,
      payment_account_id: formData.payment_account_id || null,
      supplier_id: formData.supplier_id || null,
      cost_center_id: formData.cost_center_id || null,
      notes: formData.notes || '',
      reference_number: formData.voucher_number || '',
      currency_code: formData.currency_code || 'SAR',
      exchange_rate: formData.exchange_rate || 1,
      status: formData.status || 'posted',
      company_id: companyId,
      created_by: userId
    });

    if (error) throw error;

    // 2. توليد القيد المحاسبي المتقدم (تم نقله للواجهة الخلفية عبر التريجر)
    // post_expense trigger handles this now.

    return expense;
  },

  deleteExpense: async (id: string): Promise<void> => {
    const { error } = await expensesApi.deleteExpenseRecord(id);
    if (error) throw error;
  },

  calculateStats: (expenses: Expense[]): ExpenseStats => {
    const totalExpenses = expenses.reduce((sum, e) => sum + (Number(e.amount) * (e.exchange_rate || 1)), 0);
    const paidExpenses = expenses.filter(e => e.status === 'paid').reduce((sum, e) => sum + (Number(e.amount) * (e.exchange_rate || 1)), 0);
    const pendingExpenses = expenses.filter(e => e.status === 'posted').reduce((sum, e) => sum + (Number(e.amount) * (e.exchange_rate || 1)), 0);
    const categoriesCount = new Set(expenses.map(e => e.category_id)).size;

    return {
      totalExpenses,
      paidExpenses,
      pendingExpenses,
      categoriesCount
    };
  },

  getCategoryBreakdown: (expenses: Expense[]): ExpenseCategorySummary[] => {
    const map: Record<string, number> = {};
    const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

    expenses.forEach(exp => {
      const cat = exp.category_name || 'أخرى';
      const baseAmount = Number(exp.amount) * (exp.exchange_rate || 1);
      map[cat] = (map[cat] || 0) + baseAmount;
    });

    return Object.entries(map).map(([name, value], index) => ({
      name,
      value,
      color: COLORS[index % COLORS.length]
    }));
  }
};
