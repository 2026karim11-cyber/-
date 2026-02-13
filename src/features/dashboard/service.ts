
import { formatCurrency } from '../../core/utils';
import { supabase } from '../../lib/supabaseClient';

export const dashboardService = {
  getDashboardData: async (companyId: string) => {
    // 1. Fetch Raw Data from Supabase
    const { data: salesList } = await supabase
      .from('invoices')
      .select(`*, party:parties(name_ar)`)
      .eq('company_id', companyId)
      .eq('invoice_type', 'sale')
      .neq('status', 'void')
      .order('issue_date', { ascending: false });

    const { data: expensesList } = await supabase
      .from('expenses')
      .select(`*, category:expense_categories(name_ar)`)
      .eq('company_id', companyId)
      .neq('status', 'rejected')
      .order('expense_date', { ascending: false });

    const { data: customers } = await supabase
      .from('v_customer_balances')
      .select('*')
      .eq('company_id', companyId)
      .order('current_balance', { ascending: false })
      .limit(10);

    const { data: productStats } = await supabase
      .from('products')
      .select('category_id')
      .eq('company_id', companyId);

    // 2. Calculate KPI Totals
    const totalSales = (salesList || []).reduce((acc: number, curr: any) => acc + (Number(curr.total_amount) || 0), 0);
    const totalExpenses = (expensesList || []).reduce((acc: number, curr: any) => acc + (Number(curr.amount) || 0), 0);

    const totalDebts = (customers || []).reduce((acc: number, curr: any) => acc + (Number(curr.current_balance) || 0), 0);
    const invoiceCount = (salesList || []).length;

    // 3. Prepare Sales Chart Data (Last 7 days aggregation)
    const salesByDate: Record<string, number> = {};
    (salesList || []).forEach((inv: any) => {
      const date = inv.issue_date?.split('T')[0];
      if (date) salesByDate[date] = (salesByDate[date] || 0) + Number(inv.total_amount || 0);
    });
    const salesData = Object.entries(salesByDate)
      .map(([name, value]) => ({ name, sales: value, value })) // sales key for compatibility
      .sort((a, b) => new Date(a.name).getTime() - new Date(b.name).getTime())
      .slice(-7);

    // 4. Prepare Category Distribution
    const categoriesMap: Record<string, number> = {};
    (salesList || []).forEach((inv: any) => {
      // This is a simplification; in a real app we'd join invoice_items -> products -> categories
      // For now, let's use the customer names or placeholder logic if full join is too heavy here
      const cat = inv.party?.name_ar ? 'فئة العملاء' : 'عام';
      categoriesMap[cat] = (categoriesMap[cat] || 0) + Number(inv.total_amount || 0);
    });

    const categoryData = Object.entries(categoriesMap).map(([name, value]) => ({
      name,
      value
    }));

    // 5. Generate Recent Activity Log
    const activities = [
      ...(salesList || []).map((i: any) => ({
        id: i.id,
        type: 'sale',
        title: `فاتورة مبيعات #${i.invoice_number}`,
        desc: `قيمة: ${formatCurrency(i.total_amount)} - ${i.party?.name_ar || 'عميل نقدي'}`,
        time: i.issue_date,
        color: 'blue'
      })),
      ...(expensesList || []).map((e: any) => ({
        id: e.id,
        type: 'expense',
        title: `مصروف: ${e.description}`,
        desc: `قيمة: ${formatCurrency(e.amount)} - ${e.category?.name_ar || 'عام'}`,
        time: e.expense_date,
        color: 'rose'
      }))
    ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
      .slice(0, 5);

    return {
      stats: {
        sales: formatCurrency(totalSales),
        expenses: formatCurrency(totalExpenses),
        totalDebts: formatCurrency(totalDebts),
        invoiceCount: invoiceCount.toString(),
      },
      salesData: salesData.length ? salesData : [{ name: 'اليوم', sales: 0, value: 0 }],
      categoryData: categoryData.length ? categoryData : [{ name: 'متنوع', value: 0 }],
      recentActivities: activities,
      targets: {
        salesProgress: Math.min(100, Math.round((totalSales / 100000) * 100)), // Goal 100k
        collectionRate: salesList?.length
          ? Math.round((salesList.filter((s: any) => s.status === 'paid').length / salesList.length) * 100)
          : 0
      },
      topCustomers: (customers || []).slice(0, 5).map((c: any) => ({
        name: c.name_ar,
        balance: formatCurrency(c.current_balance)
      })),
    };
  },
};
