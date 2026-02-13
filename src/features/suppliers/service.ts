
import { suppliersApi } from './api';
import { Supplier, SupplierStats, SupplierFormData } from './types';
import { partiesService } from '../parties/service';

export const suppliersService = {
  getSuppliers: async (companyId: string): Promise<Supplier[]> => {
    const { data, error } = await suppliersApi.getParties(companyId);
    if (error) throw error;
    return (data || []).map((p: any) => ({
      ...p,
      name: p.name_ar || p.name_en || '',
      status: p.is_active ? 'active' : 'blocked',
      balance: p.current_balance || 0
    }));
  },

  getStatement: async (partyId: string) => {
    const { invoices, journals } = await suppliersApi.getPartyTransactions(partyId);

    const transactions: any[] = [
      ...((invoices as any[]) || []).map((inv: any) => ({
        id: inv.id, date: inv.issue_date, ref: inv.invoice_number,
        desc: inv.type === 'purchase' ? 'فاتورة مشتريات' : 'مرتجع مشتريات',
        debit: inv.type !== 'purchase' ? inv.total_amount : 0,
        credit: inv.type === 'purchase' ? inv.total_amount : 0,
      })),
      ...((journals as any[]) || []).map((j: any) => ({
        id: j.id, date: j.date || j.entry_date, ref: `#${j.entry_number}`,
        desc: j.description || 'سند مالي',
        debit: j.lines?.reduce((s: number, l: any) => s + (l.debit_amount || 0), 0) || 0,
        credit: j.lines?.reduce((s: number, l: any) => s + (l.credit_amount || 0), 0) || 0,
      }))
    ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    let runningBalance = 0;
    return transactions.map(t => {
      runningBalance += (Number(t.debit) - Number(t.credit));
      return { ...t, balance: runningBalance };
    });
  },

  getCategoriesWithStats: async (companyId: string) => {
    return await partiesService.getCategoriesWithStats(companyId, 'supplier');
  },

  calculateStats: (suppliers: Supplier[]): SupplierStats => {
    return {
      totalCount: suppliers.length,
      totalBalance: suppliers.reduce((sum, p) => sum + (Number(p.balance) || 0), 0),
      activeCount: suppliers.filter(p => (p as any).status !== 'blocked').length,
      blockedCount: suppliers.filter(p => (p as any).status === 'blocked').length,
    };
  },

  saveSupplier: async (companyId: string, data: SupplierFormData, id?: string) => {
    if (!data.name) throw new Error("الاسم مطلوب");
    if (id) {
      const { error } = await suppliersApi.updateParty(id, data);
      if (error) throw error;
    } else {
      const { error } = await suppliersApi.createParty(companyId, data);
      if (error) throw error;
    }
  },

  deleteSupplier: async (id: string) => {
    const { error } = await suppliersApi.deleteParty(id);
    if (error) throw error;
  },

  search: async (companyId: string, query: string) => {
    const { data, error } = await suppliersApi.search(companyId, query);
    if (error) throw error;
    return (data || []).map((p: any) => ({
      ...p,
      name: p.name_ar || p.name_en || '',
      status: p.is_active ? 'active' : 'blocked',
      balance: p.current_balance || 0
    }));
  }
};
