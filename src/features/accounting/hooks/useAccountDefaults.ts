import { useCompanyProfile } from '../../settings/hooks/useSettings';

export interface AccountDefaults {
    sales?: string;
    sales_returns?: string;
    cogs?: string; // Cost of Goods Sold
    inventory?: string;
    purchases?: string;
    tax_payable?: string;
    accounts_receivable?: string;
    accounts_payable?: string;
    discount_allowed?: string;
    discount_received?: string;
}

export interface TaxConfig {
    rate: number;
    enabled: boolean;
    tax_number?: string;
}

export const useAccountDefaults = () => {
    const { data: company, isLoading } = useCompanyProfile();

    const getDefaults = (): AccountDefaults => {
        if (!company || !company.settings) return {};
        return (company.settings as any).financial?.default_accounts || {};
    };

    const getTaxConfig = (): TaxConfig => {
        if (!company) return { rate: 15, enabled: true };
        const settings = (company.settings as any).financial || {};
        return {
            rate: settings.tax_rate ?? 15,
            enabled: settings.enable_tax ?? true,
            tax_number: company.tax_number || undefined
        };
    };

    return {
        defaults: getDefaults(),
        taxConfig: getTaxConfig(),
        isLoading,
        companyBaseCurrency: company?.base_currency || 'SAR'
    };
};
