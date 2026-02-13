
import { customersApi } from './api';
import { Customer, CustomerStats, CustomerFormData } from './types';
import { partiesService } from '../parties/service';

export const customersService = {
  getCustomers: async (companyId: string): Promise<Customer[]> => {
    const { data, error } = await customersApi.getParties(companyId);
    if (error) throw error;
    // Map database fields to UI fields
    return (data || []).map((p: any) => ({
      ...p,
      name: p.name_ar || p.name_en || '',
      status: p.is_active ? 'active' : 'blocked',
      balance: p.current_balance || 0
    }));
  },

  getStatement: async (partyId: string) => {
    const { invoices, journals, payments } = await customersApi.getPartyTransactions(partyId);

    const transactions: any[] = [
      ...((invoices as any[]) || []).map((inv: any) => ({
        id: inv.id, date: inv.issue_date, ref: inv.invoice_number,
        desc: inv.type === 'sale' ? 'فاتورة مبيعات' : 'مرتجع مبيعات',
        debit: inv.type === 'sale' ? inv.total_amount : 0,
        credit: inv.type !== 'sale' ? inv.total_amount : 0,
      })),
      ...((journals as any[]) || []).map((j: any) => ({
        id: j.id, date: j.date || j.entry_date, ref: `#${j.entry_number}`,
        desc: j.description || 'سند مالي',
        debit: j.lines?.reduce((s: number, l: any) => s + (l.debit_amount || 0), 0) || 0,
        credit: j.lines?.reduce((s: number, l: any) => s + (l.credit_amount || 0), 0) || 0,
      })),
      ...((payments as any[]) || []).map((p: any) => ({
        id: p.id, date: p.payment_date, ref: `PAY-${p.id.slice(0, 8)}`, // Fallback ref if no number
        desc: p.description || `دفعة (${p.payment_method})`,
        debit: 0,
        credit: p.amount
      }))
    ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    let runningBalance = 0;
    return transactions.map(t => {
      runningBalance += (Number(t.debit) - Number(t.credit));
      return { ...t, balance: runningBalance };
    });
  },

  getCategoriesWithStats: async (companyId: string) => {
    return await partiesService.getCategoriesWithStats(companyId, 'customer');
  },

  calculateStats: (customers: Customer[]): CustomerStats => {
    return {
      totalCount: customers.length,
      totalBalance: customers.reduce((sum, p) => sum + (Number(p.balance) || 0), 0),
      activeCount: customers.filter(p => (p as any).status !== 'blocked').length,
      blockedCount: customers.filter(p => (p as any).status === 'blocked').length,
    };
  },

  saveCustomer: async (companyId: string, data: CustomerFormData, id?: string) => {
    if (!data.name) throw new Error("الاسم مطلوب");
    if (id) {
      const { error } = await customersApi.updateParty(id, data);
      if (error) throw error;
    } else {
      const { error } = await customersApi.createParty(companyId, data);
      if (error) throw error;
    }
  },

  deleteCustomer: async (id: string) => {
    const { error } = await customersApi.deleteParty(id);
    if (error) throw error;
  },

  search: async (companyId: string, query: string) => {
    const { data, error } = await customersApi.search(companyId, query);
    if (error) throw error;
    return (data || []).map((p: any) => ({
      ...p,
      name: p.name_ar || p.name_en || '',
      status: p.is_active ? 'active' : 'blocked',
      balance: p.current_balance || 0
    }));
  }
};
