
import { supabase } from '../../../lib/supabaseClient';
import { ExchangeRateFormData } from '../types';

export const currencyService = {
    fetchCurrencies: async () => {
        const { data, error } = await supabase.from('currencies').select('*').eq('is_active', true);
        if (error || !data || data.length === 0) {
            // Fallback to defaults
            return [
                { code: 'SAR', name_ar: 'ريال سعودي', symbol: 'ر.س', is_base: true },
                { code: 'YER', name_ar: 'ريال يمني', symbol: 'ر.ي', is_base: false },
                { code: 'OMR', name_ar: 'ريال عماني', symbol: 'ر.ع', is_base: false },
                { code: 'USD', name_ar: 'دولار أمريكي', symbol: '$', is_base: false },
                { code: 'CNY', name_ar: 'يوان صيني', symbol: '¥', is_base: false },
            ];
        }
        return data.map(c => ({
            code: c.code,
            name_ar: c.name_ar,
            symbol: c.symbol,
            is_base: c.code === 'SAR' // Logic should come from company base_currency ideally
        }));
    },

    fetchExchangeRates: async (companyId: string) => {
        const { data, error } = await supabase
            .from('exchange_rates')
            .select('*')
            .eq('company_id', companyId)
            .eq('is_active', true);

        if (error) return [];

        const dbRates = (data as any[]) || [];

        const defaultRates = [
            { currency_code: 'YER', rate_to_base: 430 },
            { currency_code: 'USD', rate_to_base: 0.25641 },
            { currency_code: 'OMR', rate_to_base: 0.1026 },
            { currency_code: 'CNY', rate_to_base: 1.724 },
        ];

        return defaultRates.map(def => {
            const stored = dbRates.find(r => r.currency_code === def.currency_code);
            if (stored) {
                return {
                    id: stored.id,
                    currency_code: stored.currency_code,
                    rate_to_base: stored.rate_to_base,
                    effective_date: stored.effective_date
                };
            }
            return { ...def, id: `def_${def.currency_code}`, effective_date: new Date().toISOString() };
        });
    },

    setExchangeRate: async (companyId: string, data: ExchangeRateFormData, userId: string) => {
        // In the new schema, we use 'exchange_rates' table: from_currency, to_currency, rate
        const payload = {
            company_id: companyId,
            currency_code: data.currency_code,
            rate_to_base: data.rate_to_base,
            effective_date: new Date().toISOString(),
            is_active: true
        };

        // Deactivate old rates first
        await supabase
            .from('exchange_rates')
            .update({ is_active: false } as any)
            .eq('company_id', companyId)
            .eq('currency_code', data.currency_code);

        return await supabase.from('exchange_rates').insert(payload as any).select().single();
    },
};
