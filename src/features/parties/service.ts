
import { Party, PartyStats, PartyFormData, PartyType, PartyCategory } from './types';
import { partiesApi } from './api';
import { supabase } from '../../lib/supabaseClient';
import { safeRequest } from '../../core/api/apiInterceptor';

export const partiesService = {
  getParties: async (companyId: string, type: PartyType): Promise<Party[]> => {
    const { data, error } = await partiesApi.getParties(companyId, type);
    if (error) throw error;
    return (data || []) as unknown as Party[];
  },

  getStatement: async (partyId: string, type: PartyType) => {
    return [];
  },

  getCategoriesWithStats: async (companyId: string, type: PartyType): Promise<PartyCategory[]> => {
    try {
      const categories = await safeRequest(partiesApi.getCategories(companyId, type)) as any[];
      const { data: parties } = await partiesApi.getParties(companyId, type);

      return (categories || []).map((cat: any) => ({
        id: cat.id,
        name: cat.name,
        type: cat.type,
        count: (parties || []).filter((p: any) => p.category === cat.name).length
      }));
    } catch (error: any) {
      console.error('Error fetching party categories:', error);
      // Fallback: Aggregate from parties table if defining table doesn't exist yet
      const { data: parties } = await partiesApi.getParties(companyId, type);
      const counts: Record<string, number> = {};
      (parties || []).forEach((p: any) => {
        const cat = p.category || 'عام';
        counts[cat] = (counts[cat] || 0) + 1;
      });
      return Object.entries(counts).map(([name, count]) => ({
        id: name,
        name,
        type,
        count
      }));
    }
  },

  calculateStats: (parties: Party[]): PartyStats => ({
    totalCount: parties.length,
    totalBalance: parties.reduce((sum, p) => sum + (Number(p.current_balance) || 0), 0),
    activeCount: parties.filter((p: any) => p.is_active).length,
    blockedCount: parties.filter((p: any) => !p.is_active).length,
  }),

  saveParty: async (companyId: string, data: PartyFormData, id?: string) => {
    const { data: party, error } = await partiesApi.saveParty(companyId, data, id);
    if (error) throw error;
    return party;
  },

  deleteParty: async (id: string) => {
    const { error } = await partiesApi.deleteParty(id);
    if (error) throw error;
  },

  saveCategory: async (companyId: string, data: { name: string, type: PartyType }, id?: string) => {
    return await safeRequest(partiesApi.saveCategory(companyId, data, id));
  },

  deleteCategory: async (id: string) => {
    // Since we delete by ID now, we don't necessarily want to bulk-reset parties
    // unless the user specifically asks. For now, just delete the definition.
    return await safeRequest(partiesApi.deleteCategory(id));
  },

  search: async (companyId: string, type: PartyType, query: string) => {
    const { data, error } = await partiesApi.search(companyId, type, query);
    if (error) throw error;
    return (data || []) as unknown as Party[];
  }
};
