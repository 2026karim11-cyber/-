
import React, { useState } from 'react';
import { Banknote, Save, Loader2, ArrowRightLeft, Plus, Trash2, Globe, TrendingUp, AlertCircle, X } from 'lucide-react';
import { useCurrencies, useCurrencyMutation } from '../hooks';
import { formatNumberDisplay } from '../../../core/utils';
import Button from '../../../ui/base/Button';
import Input from '../../../ui/base/Input';
import Modal from '../../../ui/base/Modal';
import { cn } from '../../../core/utils';

const CurrencyManager: React.FC = () => {
    const { currencies, rates } = useCurrencies();
    const { setRate, addCurrency, deleteCurrency, isSaving } = useCurrencyMutation();

    const [activeRateEdit, setActiveRateEdit] = useState<string | null>(null);
    const [newRateValue, setNewRateValue] = useState<number>(0);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newCurrency, setNewCurrency] = useState({ code: '', name_ar: '', symbol: '' });

    const handleUpdateRate = (code: string) => {
        setRate({
            currency_code: code,
            rate_to_base: newRateValue,
            effective_date: new Date().toISOString().split('T')[0]
        }, {
            onSuccess: () => setActiveRateEdit(null)
        });
    };

    const handleAddCurrency = () => {
        if (!newCurrency.code || !newCurrency.name_ar) return;
        addCurrency(newCurrency, {
            onSuccess: () => {
                setIsAddModalOpen(false);
                setNewCurrency({ code: '', name_ar: '', symbol: '' });
            }
        });
    };

    if (currencies.isLoading || rates.isLoading) {
        return <div className="p-20 text-center animate-pulse font-black text-gray-400">جاري مزامنة أسواق الصرف...</div>;
    }

    const baseCurrency = currencies.data?.find((c: any) => c.is_base);
    const otherCurrencies = currencies.data?.filter((c: any) => !c.is_base) || [];

    const getLatestRate = (code: string) => {
        const history = rates.data?.filter((r: any) => r.currency_code === code) || [];
        // Ensure we get the latest rate by sorting
        history.sort((a: any, b: any) => new Date(b.effective_date).getTime() - new Date(a.effective_date).getTime());
        return history.length > 0 ? history[0].rate_to_base : 1;
    };

    return (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-3 duration-500">
            {/* Base Currency Highlight */}
            <div className="bg-slate-900 dark:bg-black rounded-3xl p-5 text-white shadow-2xl relative overflow-hidden flex items-center justify-between border-2 border-emerald-500/20">
                <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        <span className="text-[8px] font-black uppercase tracking-[0.3em] opacity-60">Base Currency</span>
                    </div>
                    <h2 className="text-2xl font-black">{baseCurrency?.name_ar || 'ريال سعودي'}</h2>
                    <p className="text-[10px] font-mono font-bold text-emerald-400">{baseCurrency?.code} - {baseCurrency?.symbol}</p>
                </div>
                <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                    <Globe size={32} className="text-white/20" />
                </div>
                <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl"></div>
            </div>

            {/* Action Bar */}
            <div className="flex justify-between items-center px-1">
                <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                    <TrendingUp size={14} className="text-blue-500" /> أسعار الصرف الحالية
                </h3>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all active:scale-95 flex items-center gap-1.5 shadow-lg shadow-blue-500/20"
                >
                    <Plus size={14} /> إضافة عملة
                </button>
            </div>

            {/* Currency Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {otherCurrencies.map((curr: any) => {
                    const currentRate = getLatestRate(curr.code);
                    const isEditing = activeRateEdit === curr.code;

                    return (
                        <div key={curr.code} className={cn(
                            "group bg-white dark:bg-slate-900 border-2 transition-all p-4 rounded-3xl flex flex-col justify-between",
                            isEditing ? "border-blue-500 ring-4 ring-blue-500/10" : "border-gray-100 dark:border-slate-800 hover:border-blue-200 dark:hover:border-slate-700 shadow-sm"
                        )}>
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-gray-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center font-black text-blue-600 text-xs shadow-inner">
                                        {curr.symbol}
                                    </div>
                                    <div>
                                        <h4 className="text-xs font-black text-gray-800 dark:text-slate-100">{curr.name_ar}</h4>
                                        <span className="text-[9px] font-mono font-bold text-gray-400">{curr.code}</span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => { if (confirm('حذف العملة نهائياً؟')) deleteCurrency(curr.code); }}
                                    className="p-2 text-gray-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>

                            <div className="bg-gray-50 dark:bg-slate-950 p-3 rounded-2xl border dark:border-slate-800">
                                <div className="flex justify-between items-end">
                                    <div className="flex-1">
                                        <span className="text-[7px] font-black text-gray-400 uppercase block mb-1">Exchange Rate (1 {baseCurrency?.code})</span>
                                        {isEditing ? (
                                            <div className="flex gap-2 animate-in slide-in-from-right-2">
                                                <input
                                                    autoFocus
                                                    type="number"
                                                    defaultValue={currentRate}
                                                    onChange={(e) => setNewRateValue(parseFloat(e.target.value))}
                                                    className="w-full bg-white dark:bg-slate-800 border-2 border-blue-500 p-2 rounded-xl text-sm font-black font-mono outline-none"
                                                />
                                                <button onClick={() => handleUpdateRate(curr.code)} className="p-2 bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-500/20 active:scale-90">
                                                    <Save size={18} />
                                                </button>
                                                <button onClick={() => setActiveRateEdit(null)} className="p-2 bg-white dark:bg-slate-800 border dark:border-slate-700 text-gray-400 rounded-xl">
                                                    <X size={18} />
                                                </button>
                                            </div>
                                        ) : (
                                            <h3 className="text-xl font-black font-mono text-gray-700 dark:text-slate-200 leading-none">
                                                {formatNumberDisplay(currentRate)} <span className="text-[10px] opacity-40">{curr.code}</span>
                                            </h3>
                                        )}
                                    </div>
                                    {!isEditing && (
                                        <button
                                            onClick={() => { setActiveRateEdit(curr.code); setNewRateValue(currentRate); }}
                                            className="text-[9px] font-black text-blue-600 bg-blue-50 dark:bg-blue-900/20 px-3 py-1.5 rounded-xl hover:bg-blue-600 hover:text-white transition-all uppercase tracking-tighter"
                                        >تحديث السعر</button>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Info Alert */}
            <div className="bg-blue-50 dark:bg-blue-950/20 p-4 border-2 border-dashed border-blue-100 dark:border-blue-900/30 flex gap-3 items-start">
                <AlertCircle size={18} className="text-blue-500 shrink-0 mt-0.5" />
                <p className="text-[10px] font-bold text-blue-800/70 dark:text-blue-400/70 leading-relaxed">
                    تعديل سعر الصرف يؤثر فقط على العمليات الجديدة. العمليات السابقة (الفواتير والسندات) تحتفظ بسعر الصرف الذي تمت به وقت الإنشاء لضمان دقة التقارير التاريخية.
                </p>
            </div>

            {/* Add Currency Modal */}
            <Modal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                icon={Plus}
                title="إضافة عملة جديدة"
                description="تعريف عملة أجنبية جديدة في النظام"
                footer={
                    <div className="flex w-full gap-2 p-1">
                        <button onClick={() => setIsAddModalOpen(false)} className="flex-1 py-3 text-[10px] font-black text-gray-500 uppercase">إلغاء</button>
                        <Button onClick={handleAddCurrency} isLoading={isSaving} className="flex-[2] rounded-none">تأكيد الإضافة</Button>
                    </div>
                }
            >
                <div className="p-4 space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                        <Input label="رمز العملة (Code)" placeholder="Ex: CNY" dir="ltr" value={newCurrency.code} onChange={e => setNewCurrency({ ...newCurrency, code: e.target.value.toUpperCase() })} />
                        <Input label="الرمز الرمزي (Symbol)" placeholder="Ex: ¥" dir="ltr" value={newCurrency.symbol} onChange={e => setNewCurrency({ ...newCurrency, symbol: e.target.value })} />
                    </div>
                    <Input label="اسم العملة بالعربية" placeholder="يوان صيني" value={newCurrency.name_ar} onChange={e => setNewCurrency({ ...newCurrency, name_ar: e.target.value })} />
                </div>
            </Modal>
        </div>
    );
};


export default CurrencyManager;
