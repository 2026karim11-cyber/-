import React, { useEffect, useState } from 'react';
import { useCompanyProfile, useUpdateProfile } from '../../hooks/useSettings';
import { useCompanySettings } from '../../hooks/useCompanySettings';
import { useTaxRates } from '../../../accounting/hooks/useTaxRates';
import { Percent, Save, Info } from 'lucide-react';
import Button from '../../../../ui/base/Button';
import Input from '../../../../ui/base/Input';

const TaxSettingsManager: React.FC = () => {
    const { data: company, isLoading: isLoadingCompany } = useCompanyProfile();
    const { settings, isLoading: isLoadingSettings, updateSettings, isUpdating } = useCompanySettings();
    const { data: taxRates } = useTaxRates();
    const { mutate: updateProfile, isPending: isSavingProfile } = useUpdateProfile();

    const [taxSettings, setTaxSettings] = useState({
        default_tax_rate_id: '',
        tax_number: '',
        enable_tax: true,
        tax_calculation_method: 'exclusive' as 'inclusive' | 'exclusive'
    });

    useEffect(() => {
        if (company) {
            setTaxSettings(p => ({
                ...p,
                tax_number: company.tax_number || ''
            }));
        }
        if (settings) {
            setTaxSettings(p => ({
                ...p,
                default_tax_rate_id: settings.tax_settings?.default_tax_rate_id || '',
                enable_tax: settings.tax_settings?.enable_tax ?? true,
                tax_calculation_method: settings.tax_settings?.tax_calculation_method || 'exclusive'
            }));
        }
    }, [company, settings]);

    const handleSave = () => {
        updateSettings({
            tax_settings: {
                enable_tax: taxSettings.enable_tax,
                default_tax_rate_id: taxSettings.default_tax_rate_id,
                tax_calculation_method: taxSettings.tax_calculation_method
            }
        });

        if (company && taxSettings.tax_number !== company.tax_number) {
            updateProfile({
                tax_number: taxSettings.tax_number
            });
        }
    };

    const isLoading = isLoadingCompany || isLoadingSettings;
    const isSaving = isUpdating || isSavingProfile;

    if (isLoading) return <div className="p-4 animate-pulse text-[10px] font-bold text-gray-400">جاري تحميل إعدادات الضريبة...</div>;

    return (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-gray-100 dark:border-slate-800 shadow-xl overflow-hidden mt-8">
            <div className="p-6 border-b dark:border-slate-800 flex justify-between items-center bg-gradient-to-r from-purple-50 to-white dark:from-purple-900/20 dark:to-slate-900/50">
                <div>
                    <h3 className="text-lg font-black text-gray-800 dark:text-gray-100 flex items-center gap-2">
                        <Percent className="text-purple-500" size={20} />
                        إعدادات الضريبة (VAT)
                    </h3>
                    <p className="text-xs font-medium text-gray-500 mt-1">
                        تكوين نسبة ضريبة القيمة المضافة والرقم الضريبي والامتثال لمتطلبات هيئة الزكاة
                    </p>
                </div>
                <Button
                    onClick={handleSave}
                    isLoading={isSaving}
                    leftIcon={<Save size={16} />}
                    size="sm"
                    className="bg-purple-600 hover:bg-purple-700 text-white shadow-lg shadow-purple-500/20"
                >
                    حفظ التغييرات
                </Button>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <div className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-slate-950 rounded-2xl border dark:border-slate-800 group hover:border-purple-200 transition-all">
                        <input
                            type="checkbox"
                            id="enable_tax"
                            checked={taxSettings.enable_tax}
                            onChange={(e) => setTaxSettings(p => ({ ...p, enable_tax: e.target.checked }))}
                            className="w-5 h-5 mt-1 accent-purple-600 cursor-pointer"
                        />
                        <label htmlFor="enable_tax" className="cursor-pointer">
                            <span className="block text-sm font-black text-gray-800 dark:text-gray-200">تفعيل الضريبة</span>
                            <span className="text-[10px] text-gray-400 font-bold block mt-0.5">تفعيل حساب الضريبة على كافة العمليات المالية والفواتير</span>
                        </label>
                    </div>

                    <div className="space-y-4">
                        <Input
                            label="الرقم الضريبي (Tax ID)"
                            value={taxSettings.tax_number}
                            onChange={(e) => setTaxSettings(p => ({ ...p, tax_number: e.target.value }))}
                            placeholder="3xxxxxxxxxxxxx3"
                            className="font-mono tracking-wider"
                        />

                        <div className="space-y-2">
                            <label className="block text-sm font-black text-gray-700 dark:text-gray-300">طريقة حساب الضريبة</label>
                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    onClick={() => setTaxSettings(p => ({ ...p, tax_calculation_method: 'exclusive' }))}
                                    className={`px-4 py-3 rounded-xl text-[10px] font-black transition-all border-2 ${taxSettings.tax_calculation_method === 'exclusive' ? 'border-purple-600 bg-purple-50 text-purple-700' : 'border-gray-100 bg-gray-50 text-gray-400'}`}
                                >
                                    غير شامل (Exclusive)
                                </button>
                                <button
                                    onClick={() => setTaxSettings(p => ({ ...p, tax_calculation_method: 'inclusive' }))}
                                    className={`px-4 py-3 rounded-xl text-[10px] font-black transition-all border-2 ${taxSettings.tax_calculation_method === 'inclusive' ? 'border-purple-600 bg-purple-50 text-purple-700' : 'border-gray-100 bg-gray-50 text-gray-400'}`}
                                >
                                    شامل (Inclusive)
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="space-y-2">
                        <label className="block text-sm font-black text-gray-700 dark:text-gray-300">نسبة الضريبة الافتراضية</label>
                        <select
                            value={taxSettings.default_tax_rate_id}
                            onChange={(e) => setTaxSettings(p => ({ ...p, default_tax_rate_id: e.target.value }))}
                            className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-950 border border-gray-100 dark:border-slate-800 rounded-2xl text-xs font-black dark:text-slate-200 focus:ring-4 focus:ring-purple-500/10 outline-none transition-all appearance-none"
                        >
                            <option value="">-- اختر النسبة الافتراضية --</option>
                            {taxRates?.map((rate: any) => (
                                <option key={rate.id} value={rate.id}>
                                    {rate.name_ar} ({rate.rate}%)
                                </option>
                            ))}
                        </select>
                        <p className="text-[10px] mt-1.5 text-orange-500 font-bold flex items-center gap-1">
                            <Info size={12} />
                            سيتم تطبيق هذه النسبة تلقائياً عند إنشاء منتجات أو فواتير جديدة
                        </p>
                    </div>

                    <div className="p-5 bg-blue-50 dark:bg-blue-900/10 rounded-2xl border border-blue-100 dark:border-blue-800/30">
                        <h4 className="text-[10px] font-black text-blue-800 dark:text-blue-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                            <Info size={14} />
                            ملاحظة هامة
                        </h4>
                        <p className="text-[10px] font-bold text-blue-600 dark:text-blue-300 leading-relaxed">
                            تأكد من مطابقة الرقم الضريبي للشهادة الصادرة من هيئة الزكاة والضريبة والجمارك (ZATCA) لضمان صحة الفواتير الإلكترونية والباركود (QR Code).
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TaxSettingsManager;
