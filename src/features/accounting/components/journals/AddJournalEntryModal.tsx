import React, { useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { X, Plus, Trash2, Save, Loader2, Calculator } from 'lucide-react';
import { JournalEntryFormData } from '../../types/models';
import { useAccounts, useCostCenters } from '../../hooks/index';
import { formatCurrency } from '../../../../core/utils';

interface AddJournalEntryModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: JournalEntryFormData) => void;
    isSubmitting: boolean;
}

const AddJournalEntryModal: React.FC<AddJournalEntryModalProps> = ({ isOpen, onClose, onSubmit, isSubmitting }) => {
    const { data: accounts, isLoading: isLoadingAccounts } = useAccounts();
    const costCentersQuery = useCostCenters();
    const costCenters = costCentersQuery.data || [];

    const { control, register, handleSubmit, watch, reset, setValue } = useForm<JournalEntryFormData>({
        defaultValues: {
            date: new Date().toISOString().split('T')[0],
            description: '',
            lines: [
                { account_id: '', description: '', debit: 0, credit: 0, cost_center_id: null },
                { account_id: '', description: '', debit: 0, credit: 0, cost_center_id: null }
            ]
        }
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: "lines"
    });

    const lines = watch("lines");

    const totals = lines.reduce((acc, line) => ({
        debit: acc.debit + (Number(line.debit) || 0),
        credit: acc.credit + (Number(line.credit) || 0)
    }), { debit: 0, credit: 0 });

    const difference = totals.debit - totals.credit;
    const isBalanced = Math.abs(difference) < 0.01 && totals.debit > 0;

    useEffect(() => {
        if (isOpen) {
            reset();
        }
    }, [isOpen, reset]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-5xl my-auto animate-in fade-in zoom-in duration-200 flex flex-col max-h-[95vh] border dark:border-slate-800">

                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-800/30 rounded-t-3xl">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-accent/10 rounded-xl">
                            <Calculator className="text-accent" size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-800 dark:text-slate-100">قيد يومية جديد</h2>
                            <p className="text-xs text-gray-500 dark:text-slate-400 font-medium">إنشاء قيد محاسبي يدوي في دفتر اليومية</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-red-500 transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col flex-1 overflow-hidden">
                    <div className="flex-1 overflow-y-auto p-6 space-y-6">

                        {/* Header Fields */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-gray-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-gray-100 dark:border-slate-800">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-gray-600 dark:text-slate-400">تاريخ القيد</label>
                                <input
                                    type="date"
                                    {...register('date', { required: true })}
                                    className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl dark:text-slate-100 focus:ring-2 focus:ring-accent/20 focus:border-accent outline-none transition-all font-mono"
                                    dir="ltr"
                                />
                            </div>
                            <div className="md:col-span-2 space-y-1.5">
                                <label className="text-xs font-bold text-gray-600 dark:text-slate-400">البيان (الوصف العام)</label>
                                <input
                                    type="text"
                                    {...register('description', { required: true })}
                                    placeholder="مثال: إثبات فاتورة مبيعات رقم 102"
                                    className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl dark:text-slate-100 focus:ring-2 focus:ring-accent/20 focus:border-accent outline-none transition-all font-bold"
                                />
                            </div>
                        </div>

                        {/* Lines Table */}
                        <div className="border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm transition-colors">
                            <div className="bg-gray-100 dark:bg-slate-800 px-4 py-3 grid grid-cols-12 gap-3 text-[10px] font-black text-gray-400 dark:text-slate-500 uppercase tracking-widest border-b dark:border-slate-800">
                                <div className="col-span-1 text-center">#</div>
                                <div className="col-span-3">الحساب</div>
                                <div className="col-span-3">البيان</div>
                                <div className="col-span-2">مركز التكلفة</div>
                                <div className="col-span-1.5 text-left">مدين</div>
                                <div className="col-span-1.5 text-left">دائن</div>
                            </div>

                            <div className="divide-y divide-gray-100 dark:divide-slate-800 bg-white dark:bg-slate-900/50">
                                {fields.map((field, index) => (
                                    <div key={field.id} className="grid grid-cols-12 gap-3 px-4 py-3 items-start group hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
                                        <div className="col-span-1 flex items-center justify-center pt-2">
                                            <span dir="ltr" className="w-6 h-6 rounded-full bg-gray-100 dark:bg-slate-800 text-gray-400 dark:text-slate-500 flex items-center justify-center text-[10px] font-black border dark:border-slate-700">
                                                {index + 1}
                                            </span>
                                        </div>

                                        <div className="col-span-3">
                                            {isLoadingAccounts ? (
                                                <div className="text-[10px] text-gray-400 p-2 animate-pulse">جاري التحميل...</div>
                                            ) : (
                                                <select
                                                    {...register(`lines.${index}.account_id` as const, { required: true })}
                                                    className="w-full px-2 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-xl text-[10px] font-bold dark:text-slate-200 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all appearance-none"
                                                >
                                                    <option value="">اختر الحساب...</option>
                                                    {accounts?.map(acc => (
                                                        <option key={acc.id} value={acc.id}>
                                                            {acc.code} - {acc.name}
                                                        </option>
                                                    ))}
                                                </select>
                                            )}
                                        </div>

                                        <div className="col-span-3">
                                            <input
                                                type="text"
                                                {...register(`lines.${index}.description` as const)}
                                                placeholder="شرح الحركة..."
                                                className="w-full px-2 py-2 bg-transparent border border-transparent hover:border-gray-200 dark:hover:border-slate-700 rounded-xl text-[10px] font-bold dark:text-slate-200 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                                            />
                                        </div>

                                        <div className="col-span-2">
                                            <select
                                                {...register(`lines.${index}.cost_center_id` as const)}
                                                className="w-full px-2 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-xl text-[10px] font-bold dark:text-slate-200 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all appearance-none"
                                            >
                                                <option value="">(اختياري)</option>
                                                {costCenters?.map((cc: any) => (
                                                    <option key={cc.id} value={cc.id}>
                                                        {cc.name_ar}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="col-span-1.5">
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                placeholder="0.00"
                                                {...register(`lines.${index}.debit` as const, { valueAsNumber: true })}
                                                className="w-full px-2 py-2 bg-emerald-50/5 dark:bg-emerald-900/5 border border-transparent hover:border-emerald-100 dark:hover:border-emerald-900/10 rounded-xl text-[10px] font-black dark:text-emerald-400 focus:ring-2 focus:ring-emerald-500/20 outline-none text-left font-mono"
                                                onChange={(e) => {
                                                    if (parseFloat(e.target.value) > 0) setValue(`lines.${index}.credit`, 0);
                                                }}
                                                dir="ltr"
                                            />
                                        </div>

                                        <div className="col-span-1.5 relative">
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                placeholder="0.00"
                                                {...register(`lines.${index}.credit` as const, { valueAsNumber: true })}
                                                className="w-full px-2 py-2 bg-rose-50/5 dark:bg-rose-900/5 border border-transparent hover:border-rose-100 dark:hover:border-rose-900/10 rounded-xl text-[10px] font-black dark:text-rose-400 focus:ring-2 focus:ring-rose-500/20 outline-none text-left font-mono"
                                                onChange={(e) => {
                                                    if (parseFloat(e.target.value) > 0) setValue(`lines.${index}.debit`, 0);
                                                }}
                                                dir="ltr"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => remove(index)}
                                                className="absolute -left-8 top-2 p-1 text-gray-300 dark:text-slate-600 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <button
                                type="button"
                                onClick={() => append({ account_id: '', description: '', debit: 0, credit: 0, cost_center_id: null })}
                                className="w-full py-3 bg-gray-50/50 dark:bg-slate-900/50 hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-500 dark:text-slate-400 text-[10px] font-black flex items-center justify-center gap-2 border-t border-gray-100 dark:border-slate-800 transition-colors uppercase tracking-widest"
                            >
                                <Plus size={14} />
                                <span>إضافة سطر جديد للقيد</span>
                            </button>
                        </div>

                        {/* Totals Section */}
                        <div className="flex justify-end pt-2">
                            <div className="bg-gray-50 dark:bg-slate-800/50 rounded-2xl p-5 border border-gray-100 dark:border-slate-800 w-full md:w-80 space-y-3 shadow-inner">
                                <div className="flex justify-between text-[10px] font-bold">
                                    <span className="text-gray-500 dark:text-slate-400 uppercase tracking-widest">إجمالي المدين</span>
                                    <span dir="ltr" className="font-mono font-black text-emerald-600 dark:text-emerald-400">{formatCurrency(totals.debit)}</span>
                                </div>
                                <div className="flex justify-between text-[10px] font-bold">
                                    <span className="text-gray-500 dark:text-slate-400 uppercase tracking-widest">إجمالي الدائن</span>
                                    <span dir="ltr" className="font-mono font-black text-rose-600 dark:text-rose-400">{formatCurrency(totals.credit)}</span>
                                </div>
                                <div className={`flex justify-between text-[11px] pt-3 border-t border-gray-200 dark:border-slate-700 font-black ${isBalanced ? 'text-emerald-600' : 'text-rose-600'}`}>
                                    <span className="uppercase tracking-widest">الفرق (التوازن)</span>
                                    <span dir="ltr" className="font-mono">{formatCurrency(Math.abs(difference))}</span>
                                </div>
                                {!isBalanced && (
                                    <div className="text-[9px] font-black text-rose-500 dark:text-rose-400 text-center bg-rose-50/50 dark:bg-rose-900/20 p-2 rounded-xl border border-rose-100 dark:border-rose-900/30 animate-pulse uppercase tracking-tighter">
                                        {totals.debit === 0 ? 'يجب إدخال مبالغ للقيد' : 'القيد المحاسبي غير متوازن'}
                                    </div>
                                )}
                            </div>
                        </div>

                    </div>

                    {/* Footer Actions */}
                    <div className="p-6 border-t border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-800/30 flex justify-end gap-3 rounded-b-3xl">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-2.5 text-[11px] font-black text-gray-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 hover:shadow-sm rounded-xl transition-all uppercase tracking-widest"
                        >
                            إلغاء العملية
                        </button>
                        <button
                            type="submit"
                            disabled={!isBalanced || isSubmitting}
                            className="px-8 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 dark:disabled:bg-slate-800 disabled:cursor-not-allowed text-white text-[11px] font-black rounded-xl shadow-lg shadow-blue-500/20 transition-all flex items-center gap-2 uppercase tracking-widest"
                        >
                            {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                            <span>حفظ وترحيل القيد</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddJournalEntryModal;