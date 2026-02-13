
import React, { useEffect, useState } from 'react';
import { useCurrencies } from '../../hooks';
import { useCompanySettings } from '../../hooks/useCompanySettings';
import { useCompanyProfile, useUpdateProfile } from '../../hooks/useSettings';
import { Globe, Save, Info, Landmark } from 'lucide-react';
import Button from '../../../../ui/base/Button';

const FinancialDefaultsManager: React.FC = () => {
    const { currencies } = useCurrencies();
    const { data: company } = useCompanyProfile();
    const { settings, updateSettings, isUpdating } = useCompanySettings();
    const { mutate: updateProfile, isPending: isSavingProfile } = useUpdateProfile();

    const [defaults, setDefaults] = useState({
        base_currency: 'SAR',
        reporting_basis: 'accrual' as 'cash' | 'accrual',
        fiscal_year_start: '01-01'
    });

    useEffect(() => {
        if (company) {
            setDefaults(p => ({ ...p, base_currency: company.base_currency || 'SAR' }));
        }
        if (settings?.financial_settings) {
            setDefaults(p => ({
                ...p,
                reporting_basis: settings.financial_settings.reporting_basis || 'accrual',
                fiscal_year_start: settings.financial_settings.fiscal_year_start || '01-01'
            }));
        }
    }, [company, settings]);

    const handleSave = () => {
        // Update structured settings
        updateSettings({
            financial_settings: {
                ...settings?.financial_settings,
                reporting_basis: defaults.reporting_basis,
                fiscal_year_start: defaults.fiscal_year_start
            }
        });

        // Update main company record for base currency
        if (company && defaults.base_currency !== company.base_currency) {
            updateProfile({
                base_currency: defaults.base_currency
            });
        }
    };

    const isSaving = isUpdating || isSavingProfile;

    return (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-gray-100 dark:border-slate-800 shadow-xl overflow-hidden mb-8">
            <div className="p-6 border-b dark:border-slate-800 flex justify-between items-center bg-gradient-to-r from-blue-50 to-white dark:from-blue-900/20 dark:to-slate-900/50">
                <div>
                    <h3 className="text-lg font-black text-gray-800 dark:text-gray-100 flex items-center gap-2">
                        <Landmark className="text-blue-500" size={20} />
                        الثوابت المالية والعملة
                    </h3>
                    <p className="text-xs font-medium text-gray-500 mt-1">
                        تحديد العملة الأساسية للميزانية العمومية وطريقة الاعتراف بالتقارير
                    </p>
                </div>
                <Button
                    onClick={handleSave}
                    isLoading={isSaving}
                    leftIcon={<Save size={16} />}
                    size="sm"
                    className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20"
                >
                    حفظ التغييرات
                </Button>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                    <label className="block text-sm font-black text-gray-700 dark:text-gray-300 flex items-center gap-2">
                        <Globe size={14} className="text-blue-500" />
                        العملة الأساسية (System Currency)
                    </label>
                    <select
                        value={defaults.base_currency}
                        onChange={(e) => setDefaults(p => ({ ...p, base_currency: e.target.value }))}
                        className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-950 border border-gray-100 dark:border-slate-800 rounded-2xl text-xs font-black dark:text-slate-200 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all appearance-none"
                    >
                        {currencies.data?.map((curr: any) => (
                            <option key={curr.code} value={curr.code}>
                                {curr.code} - {curr.name_ar}
                            </option>
                        ))}
                    </select>
                    <p className="text-[10px] text-gray-400 font-bold leading-relaxed">العملة التي تقاس بها كافة التقارير المالية الختامية.</p>
                </div>

                <div className="space-y-2">
                    <label className="block text-sm font-black text-gray-700 dark:text-gray-300">طريقة إعداد التقارير</label>
                    <div className="grid grid-cols-2 gap-2">
                        <button
                            onClick={() => setDefaults(p => ({ ...p, reporting_basis: 'accrual' }))}
                            className={`px-3 py-3 rounded-xl text-[10px] font-black transition-all border-2 ${defaults.reporting_basis === 'accrual' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-100 bg-gray-50 text-gray-400'}`}
                        >
                            أساس الاستحقاق
                        </button>
                        <button
                            onClick={() => setDefaults(p => ({ ...p, reporting_basis: 'cash' }))}
                            className={`px-3 py-3 rounded-xl text-[10px] font-black transition-all border-2 ${defaults.reporting_basis === 'cash' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-100 bg-gray-50 text-gray-400'}`}
                        >
                            الأساس النقدي
                        </button>
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="block text-sm font-black text-gray-700 dark:text-gray-300">بداية السنة المالية</label>
                    <input
                        type="text"
                        value={defaults.fiscal_year_start}
                        onChange={(e) => setDefaults(p => ({ ...p, fiscal_year_start: e.target.value }))}
                        placeholder="MM-DD"
                        className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-950 border border-gray-100 dark:border-slate-800 rounded-2xl text-xs font-black dark:text-slate-200 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                    />
                    <p className="text-[10px] text-gray-400 font-bold">تاريخ البدء الافتراضي للسنة (مثلاً: 01-01)</p>
                </div>
            </div>

            <div className={`p-4 mx-6 mb-6 rounded-2xl border flex items-center gap-4 transition-all ${defaults.reporting_basis === 'accrual' ? 'bg-emerald-50 border-emerald-100' : 'bg-amber-50 border-amber-100'}`}>
                <div className={`p-2 rounded-xl text-white ${defaults.reporting_basis === 'accrual' ? 'bg-emerald-500' : 'bg-amber-500'}`}>
                    <Info size={16} />
                </div>
                <div>
                    <p className={`text-[10px] font-black ${defaults.reporting_basis === 'accrual' ? 'text-emerald-800' : 'text-amber-800'}`}>
                        {defaults.reporting_basis === 'accrual'
                            ? 'سيتم الاعتراف بالإيرادات والمصروفات فور حدوثها (الفواتير) regardless of الدفع.'
                            : 'سيتم الاعتراف بالإيرادات والمصروفات فقط عند استلام أو دفع النقد.'}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default FinancialDefaultsManager;
