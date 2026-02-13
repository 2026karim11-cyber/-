import { supabase } from '../../lib/supabaseClient';
import { CompanyFormData, WarehouseFormData, FiscalYearFormData, ExchangeRateFormData } from './types';

export const settingsApi = {
  getCompany: async (companyId: string) => {
    return await supabase
      .from('companies' as any)
      .select('id, name_ar, name_en, tax_number, base_currency, is_active')
      .eq('id', companyId)
      .single();
  },

  updateCompany: async (companyId: string, data: CompanyFormData) => {
    return await (supabase
      .from('companies' as any)
      .update(data as any)
      .eq('id', companyId) as any);
  },

  getWarehouses: async (companyId: string) => {
    return await supabase
      .from('warehouses' as any)
      .select('id, name_ar, location, is_primary')
      .eq('company_id', companyId)
      .order('is_primary', { ascending: false });
  },

  createWarehouse: async (companyId: string, data: WarehouseFormData) => {
    return await supabase
      .from('warehouses' as any)
      .insert({
        company_id: companyId,
        name_ar: data.name,
        location: data.location,
        is_primary: data.is_primary
      } as any)
      .select()
      .single();
  },

  deleteWarehouse: async (id: string) => {
    return await supabase
      .from('warehouses' as any)
      .delete()
      .eq('id', id);
  },

  setPrimaryWarehouse: async (companyId: string, warehouseId: string) => {
    await (supabase
      .from('warehouses' as any)
      .update({ is_primary: false } as any)
      .eq('company_id', companyId) as any);

    return await (supabase
      .from('warehouses' as any)
      .update({ is_primary: true } as any)
      .eq('id', warehouseId) as any);
  },

  getFiscalYears: async (companyId: string) => {
    return await supabase
      .from('fiscal_years' as any)
      .select('id, name_ar, start_date, end_date, is_closed')
      .eq('company_id', companyId)
      .order('start_date', { ascending: false });
  },

  createFiscalYear: async (companyId: string, data: any) => {
    return await supabase
      .from('fiscal_years' as any)
      .insert({
        name_ar: data.name,
        start_date: data.start_date,
        end_date: data.end_date,
        company_id: companyId,
        is_closed: false
      } as any)
      .select()
      .single();
  },

  closeFiscalYear: async (id: string) => {
    return await (supabase
      .from('fiscal_years' as any)
      .update({ is_closed: true } as any)
      .eq('id', id) as any);
  },

  getSupportedCurrencies: async () => {
    return await supabase.from('currencies' as any).select('code, name_ar, symbol, is_base');
  },

  createCurrency: async (data: { code: string, name_ar: string, symbol: string }) => {
    return await supabase.from('currencies' as any).insert({ ...data, is_base: false } as any);
  },

  deleteCurrency: async (code: string) => {
    return await supabase.from('currencies' as any).delete().eq('code', code);
  },

  getExchangeRates: async (companyId: string) => {
    return await supabase
      .from('exchange_rates' as any)
      .select('id, currency_code, rate_to_base, effective_date')
      .eq('company_id', companyId)
      .order('effective_date', { ascending: false });
  },

  updateExchangeRate: async (companyId: string, data: ExchangeRateFormData, userId: string) => {
    return await (supabase
      .from('exchange_rates' as any)
      .insert({
        company_id: companyId,
        currency_code: data.currency_code,
        rate_to_base: data.rate_to_base,
        effective_date: data.effective_date,
        created_by: userId
      } as any)
      .select()
      .single() as any);
  },

  getCompanySettings: async (companyId: string) => {
    return await supabase
      .from('company_settings' as any)
      .select('*')
      .eq('company_id', companyId)
      .single();
  },

  updateCompanySettings: async (companyId: string, data: any) => {
    const { data: existing } = await supabase
      .from('company_settings' as any)
      .select('id')
      .eq('company_id', companyId)
      .single();

    if (existing) {
      return await (supabase
        .from('company_settings' as any)
        .update({ ...data, updated_at: new Date().toISOString() })
        .eq('company_id', companyId) as any);
    } else {
      return await supabase
        .from('company_settings' as any)
        .insert({ ...data, company_id: companyId })
        .select()
        .single();
    }
  }
};
