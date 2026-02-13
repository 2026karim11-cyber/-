import React, { useEffect, useState } from 'react';
import { useAccounts } from '../../../accounting/hooks';
import { useCompanySettings } from '../../hooks/useCompanySettings';
import { Loader2, Save, Info, GitBranch, ArrowRight } from 'lucide-react';
import Button from '../../../../ui/base/Button';
import { cn } from '../../../../core/utils';

// Define the keys we want to map
const ACCOUNT_MAPPINGS = [
    { key: 'sales', label: 'حساب المبيعات (Sales)', type: 'revenue', description: 'يسجل إيرادات المبيعات في القيد الآلي للفواتير' },
    { key: 'sales_returns', label: 'مردودات المبيعات', type: 'revenue', description: 'مدين في قيد المرتجعات' },
    { key: 'cogs', label: 'تكلفة البضاعة المباعة (COGS)', type: 'cost_of_sales', description: 'مدين في قيد المخزون (الجرد المستمر)' },
    { key: 'inventory', label: 'حساب المخزون (Inventory)', type: 'asset', description: 'دائن عند البيع ومدين عند الشراء' },
    { key: 'purchases', label: 'حساب المشتريات (Purchases)', type: 'expense', description: 'لأنظمة الجرد الدوري (اختياري)' },
    { key: 'tax_payable', label: 'ضريبة القيمة المضافة (VAT)', type: 'liability', description: 'حساب التسويات الضريبية' },
    { key: 'accounts_receivable', label: 'العملاء (Accounts Receivable)', type: 'asset', description: 'الحساب الرئيسي للذمم المدينة' },
    { key: 'accounts_payable', label: 'الموردين (Accounts Payable)', type: 'liability', description: 'الحساب الرئيسي للذمم الدائنة' },
    { key: 'discount_allowed', label: 'الخصم المسموح به', type: 'expense', description: 'مصروف الخصم الممنوح للعملاء' },
    { key: 'discount_received', label: 'الخصم المكتسب', type: 'revenue', description: 'إيراد الخصم المستلم من الموردين' },
];

const DefaultAccountsManager: React.FC = () => {
    const { data: accounts, isLoading: isLoadingAccounts } = useAccounts();
    const { settings, updateSettings, isUpdating } = useCompanySettings();

    const [mappings, setMappings] = useState<Record<string, string>>({});

    // Load initial settings
    useEffect(() => {
        if (settings?.financial_settings?.default_account_mapping) {
            setMappings(settings.financial_settings.default_account_mapping);
        }
    }, [settings]);

    const handleSave = () => {
        updateSettings({
            financial_settings: {
                ...settings?.financial_settings,
                default_account_mapping: mappings
            }
        });
    };

    if (isLoadingAccounts || !settings) {
        return <div className="p-8 text-center text-gray-400 animate-pulse text-xs font-bold">جاري تحميل دليل الحسابات وقواعد التوجيه...</div>;
    }

    const getFilteredAccounts = (type: string) => {
        if (!accounts) return [];
        return accounts.filter(acc => acc.is_active && !acc.is_parent);
    };

    const handleAutoFill = () => {
        if (!accounts) return;

        const suggestions: Record<string, string> = {};

        const findAccount = (prefixes: string[], nameKeywords: string[]) => {
            return accounts.find(acc =>
                (prefixes.some(p => acc.code.startsWith(p))) ||
                (nameKeywords.some(k => acc.name_ar?.includes(k) || acc.name_en?.toLowerCase().includes(k.toLowerCase())))
            )?.id;
        };

        const salesAcc = findAccount(['41'], ['مبيعات', 'Sales']) || findAccount(['4'], ['إيرادات']);
        if (salesAcc) suggestions.sales = salesAcc;

        const salesRetAcc = findAccount(['42'], ['مردودات', 'Returns']) || findAccount(['4'], ['مردودات']);
        if (salesRetAcc) suggestions.sales_returns = salesRetAcc;

        const cogsAcc = findAccount(['51'], ['تكلفة', 'COGS', 'Cost']);
        if (cogsAcc) suggestions.cogs = cogsAcc;

        const invAcc = findAccount(['12'], ['مخزون', 'Inventory']) || findAccount(['1'], ['بضاعة']);
        if (invAcc) suggestions.inventory = invAcc;

        const purchAcc = findAccount(['52'], ['مشتريات', 'Purchases']);
        if (purchAcc) suggestions.purchases = purchAcc;

        const taxAcc = findAccount(['22'], ['ضريبة', 'VAT', 'Tax']);
        if (taxAcc) suggestions.tax_payable = taxAcc;

        const arAcc = findAccount(['1103', '11'], ['عملاء', 'Receivable', 'العملاء']);
        if (arAcc) suggestions.accounts_receivable = arAcc;

        const apAcc = findAccount(['2103', '21'], ['موردين', 'Payable', 'الموردين']);
        if (apAcc) suggestions.accounts_payable = apAcc;

        const discAllAcc = findAccount(['5'], ['مسموح', 'Allowed']);
        if (discAllAcc) suggestions.discount_allowed = discAllAcc;

        const discRecAcc = findAccount(['4'], ['مكتسب', 'Received']);
        if (discRecAcc) suggestions.discount_received = discRecAcc;

        setMappings(prev => ({ ...prev, ...suggestions }));
    };

    return (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-gray-100 dark:border-slate-800 shadow-xl overflow-hidden mb-8">
            <div className="p-6 border-b dark:border-slate-800 flex justify-between items-center bg-gradient-to-r from-gray-50 to-white dark:from-slate-900 dark:to-slate-900/50">
                <div>
                    <h3 className="text-lg font-black text-gray-800 dark:text-gray-100 flex items-center gap-2">
                        <GitBranch className="text-blue-500" size={20} />
                        التوجيه المحاسبي الآلي
                    </h3>
                    <p className="text-xs font-medium text-gray-500 mt-1">
                        ربط العمليات التشغيلية (فواتير، مخزون) بالحسابات المالية لتوليد القيود تلقائياً
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button
                        onClick={handleAutoFill}
                        variant="ghost"
                        leftIcon={<Loader2 size={16} />}
                        size="sm"
                        className="text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                    >
                        تعبئة تلقائية (Auto-Match)
                    </Button>
                    <Button
                        onClick={handleSave}
                        isLoading={isUpdating}
                        leftIcon={<Save size={16} />}
                        size="sm"
                        className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20"
                    >
                        حفظ التغييرات
                    </Button>
                </div>
            </div>

            <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
                {ACCOUNT_MAPPINGS.map((item) => {
                    const filteredAccounts = getFilteredAccounts(item.type);
                    const selectedId = mappings[item.key] || '';

                    return (
                        <div key={item.key} className="group relative">
                            <div className="flex items-center justify-between mb-2">
                                <label className="text-xs font-black text-gray-700 dark:text-gray-300">
                                    {item.label}
                                </label>
                                <span className={cn(
                                    "text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider",
                                    selectedId ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" : "bg-gray-100 text-gray-500"
                                )}>
                                    {selectedId ? 'Linked' : 'Not Set'}
                                </span>
                            </div>

                            <div className="relative">
                                <select
                                    value={selectedId}
                                    onChange={(e) => setMappings(prev => ({ ...prev, [item.key]: e.target.value }))}
                                    className={cn(
                                        "w-full bg-gray-50 dark:bg-slate-950 border-2 rounded-xl px-4 py-3 text-sm font-medium outline-none transition-all appearance-none cursor-pointer",
                                        "focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10",
                                        selectedId ? "border-blue-100 dark:border-blue-900/30 text-gray-900 dark:text-white" : "border-gray-200 dark:border-slate-800 text-gray-400"
                                    )}
                                >
                                    <option value="">-- اختر الحساب --</option>
                                    {filteredAccounts.map(acc => (
                                        <option key={acc.id} value={acc.id}>
                                            {acc.code} - {acc.name_ar}
                                        </option>
                                    ))}
                                </select>
                                <ArrowRight className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={14} />
                            </div>

                            <p className="text-[10px] text-gray-400 mt-1.5 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 font-bold">
                                <Info size={10} />
                                {item.description}
                            </p>
                        </div>
                    );
                })}
            </div>

            <div className="bg-blue-50/50 dark:bg-blue-900/10 p-4 border-t dark:border-slate-800 border-blue-100 dark:border-blue-900/20">
                <p className="text-[10px] text-blue-600/80 dark:text-blue-400 font-bold text-center leading-relaxed">
                    ملاحظة: تغيير هذه الحسابات سيؤثر على القيود التي سيتم توليدها للعمليات المستقبلية فقط. العمليات المرحلة سابقاً لن تتأثر.
                </p>
            </div>
        </div>
    );
};

export default DefaultAccountsManager;
