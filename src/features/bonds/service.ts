import { bondsApi } from './api';
import { Bond, BondType, BondFormData } from './types';
import { supabase } from '../../lib/supabaseClient';
import { auditService } from '../../core/services/auditService';
import { AutoFinancialLinker } from '../../core/usecases/accounting/AutoFinancialLinker';

export const bondsService = {
  // ... (fetchBonds remains same)
  fetchBonds: async (companyId: string, type: BondType): Promise<Bond[]> => {
    const { data, error } = await bondsApi.getBonds(companyId, type);
    if (error) throw error;

    return (data || []).map((b: any) => ({
      id: b.id,
      bond_number: b.bond_number,
      bond_date: b.bond_date,
      description: b.description,
      amount: b.amount,
      currency_code: b.currency_code,
      bond_type: type,
      party_name: b.parties?.name_ar || 'حساب عام',
      status: b.status
    }));
  },

  /**
   * إنشاء سند مالي مع ربط محاسبي آلي
   */
  createBond: async (companyId: string, userId: string, data: BondFormData) => {
    // 1. إنشاء السند عبر RPC لضمان الذرية في قاعدة البيانات (السيكونس وغيرها)
    const { data: bondId, error } = await (supabase as any).rpc('create_financial_bond', {
      p_company_id: companyId,
      p_user_id: userId,
      p_type: data.type,
      p_amount: data.amount,
      p_date: data.date,
      p_cash_account_id: data.cash_account_id,
      p_counterparty_type: data.counterparty_type,
      p_counterparty_id: data.counterparty_id,
      p_description: data.description
    });

    if (error) throw error;

    // 2. الربط المحاسبي (تم نقله للواجهة الخلفية)
    // await AutoFinancialLinker.linkOperation(...)

    await auditService.logAction(companyId, userId, 'create_bond', {
      entity_type: 'financial_bond',
      entity_id: bondId as string,
      new_values: { type: data.type, amount: data.amount }
    });

    return bondId;
  }
};
