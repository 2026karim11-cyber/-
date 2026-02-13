
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { X, Save, DollarSign, Calendar, FileText, Tag, Plus, Repeat, CreditCard, ShieldCheck, Wallet, Landmark, Loader2 } from 'lucide-react';
import { ExpenseFormData } from '../types';
import { useExpenseCategories, useExpenseCategoryMutation } from '../hooks';
import { useCurrencies } from '../../settings/hooks';
import { useTaxRates, useCostCenters, useAccounts } from '../../accounting/hooks';
import { useSuppliers } from '../../suppliers/hooks';
import Button from '../../../ui/base/Button';
import Input from '../../../ui/base/Input';
import Modal from '../../../ui/base/Modal';
import { cn, formatCurrency } from '../../../core/utils';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: ExpenseFormData) => void;
    isSubmitting: boolean;
}

const CreateExpenseModal: React.FC<Props> = ({ isOpen, onClose, onSubmit, isSubmitting }) => {
    const { data: categories } = useExpenseCategories();
    const { currencies, rates } = useCurrencies();
    const { data: taxRates } = useTaxRates();
    const { data: costCenters } = useCostCenters();
    const { data: suppliers } = useSuppliers();
    const { data: accounts } = useAccounts();
    const { mutate: addCategory, isPending: isAddingCategory } = useExpenseCategoryMutation();

    const [newCatMode, setNewCatMode] = useState(false);
    const [newCatName, setNewCatName] = useState('');

    const { register, handleSubmit, formState: { errors }, reset, watch, setValue } = useForm<ExpenseFormData>({
        defaultValues: {
            expense_date: new Date().toISOString().split('T')[0],
            status: 'posted',
            currency_code: 'SAR',
            exchange_rate: 1,
            payment_method: 'cash',
            is_recurring: false,
            is_taxable: true,
            amount: 0,
            net_amount: 0,
            tax_amount: 0
        }
    });

    const selectedCurrency = watch('currency_code');
    const isRecurring = watch('is_recurring');
    const amount = watch('amount') || 0;
    const taxRateId = watch('tax_rate_id');
    const isTaxable = watch('is_taxable');

    // Currency Exchange Rate Logic
    useEffect(() => {
        if (selectedCurrency === 'SAR') {
            setValue('exchange_rate', 1);
        } else {
            const rate = rates.data?.find(r => r.currency_code === selectedCurrency);
            if (rate) setValue('exchange_rate', rate.rate_to_base);
        }
    }, [selectedCurrency, rates.data, setValue]);

    // Tax Calculation Logic
    useEffect(() => {
        if (!isTaxable) {
            setValue('net_amount', amount);
            setValue('tax_amount', 0);
            return;
        }

        const selectedRate = taxRates?.find(r => r.id === taxRateId);
        const rateValue = selectedRate ? Number(selectedRate.rate) : 0;

        // Calculate net and tax from total amount
        // total = net + (net * rate) -> total = net * (1 + rate) -> net = total / (1 + rate)
        const net = amount / (1 + rateValue);
        const tax = amount - net;

        setValue('net_amount', Number(net.toFixed(2)));
        setValue('tax_amount', Number(tax.toFixed(2)));
    }, [amount, taxRateId, isTaxable, taxRates, setValue]);

    const handleAddCategory = () => {
        if (!newCatName.trim()) return;
        addCategory(newCatName, {
            onSuccess: () => {
                setNewCatMode(false);
                setNewCatName('');
            }
        });
    };

    const cashBankAccounts = accounts?.filter(a =>
        a.code.startsWith('111') || // Cash
        a.code.startsWith('1112')   // Bank
    ) || [];

    const footer = (
        <div className="flex w-full gap-2 p-1">
            <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 text-[11px] font-black text-gray-500 bg-gray-50 dark:bg-slate-800 border dark:border-slate-700 uppercase tracking-widest hover:bg-gray-100 transition-colors"
            >
                إلغاء
            </button>
            <Button
                onClick={handleSubmit(onSubmit)}
                isLoading={isSubmitting}
                className="flex-[2] rounded-none text-[11px] font-black bg-rose-600 border-rose-700 shadow-xl uppercase tracking-widest"
                leftIcon={<Save size={16} />}
            >
                حفظ واعتماد المصروف
            </Button>
        </div>
    );

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            icon={Landmark}
            title="قسيمة صرف مالي"
            description="إدارة التدفقات النقدية الخارجة"
            footer={footer}
            size="lg"
        >
            <form className="flex flex-col">
                {/* القسم الأول: المبلغ والعملة */}
                <div className="p-5 bg-white dark:bg-slate-900 border-b dark:border-slate-800 flex flex-row gap-4 items-end">
                    <div className="flex-1">
                        <label className="block text-[10px] font-black text-rose-600 dark:text-rose-400 uppercase tracking-widest mb-1.5 px-1">إجمالي المبلغ المطلوب صرفه (شامل الضريبة)</label>
                        <div className="relative">
                            <input
                                type="number" step="0.01"
                                {...register('amount', { required: true, min: 0.01, valueAsNumber: true })}
                                className="w-full px-4 py-3 bg-white dark:bg-slate-950 border-2 border-rose-100 dark:border-rose-900/30 rounded-xl text-2xl font-black text-rose-600 dark:text-rose-400 outline-none focus:border-rose-500 transition-all font-mono"
                                placeholder="0.00"
                            />
                            <DollarSign className="absolute right-3.5 top-1/2 -translate-y-1/2 text-rose-300" size={20} />
                        </div>
                    </div>
                    <div className="w-24 shrink-0 space-y-1.5">
                        <label className="block text-[9px] font-black text-gray-400 uppercase text-center">العملة</label>
                        <select {...register('currency_code')} className="w-full bg-gray-50 dark:bg-slate-800 border-2 border-gray-100 dark:border-slate-700 p-3 rounded-xl text-sm font-black outline-none appearance-none text-center">
                            {currencies.data?.map(c => <option key={c.code} value={c.code}>{c.code}</option>)}
                        </select>
                    </div>
                </div>

                {/* تفصيل الضريبة (ZATCA Compliance) */}
                <div className="px-5 py-3 bg-rose-50/30 dark:bg-rose-950/10 border-b dark:border-slate-800 grid grid-cols-3 gap-4">
                    <div className="space-y-1">
                        <label className="text-[9px] font-black text-gray-400 uppercase">المبلغ الصافي</label>
                        <div className="text-sm font-black text-gray-700 dark:text-slate-300 font-mono">{formatCurrency(watch('net_amount') || 0)}</div>
                    </div>
                    <div className="space-y-1">
                        <label className="text-[9px] font-black text-gray-400 uppercase">نسبة الضريبة</label>
                        <select {...register('tax_rate_id')} className="w-full bg-transparent border-none p-0 text-sm font-black text-rose-600 outline-none appearance-none">
                            <option value="">بدون ضريبة (0%)</option>
                            {taxRates?.map(r => <option key={r.id} value={r.id}>{r.name_ar} ({Number(r.rate) * 100}%)</option>)}
                        </select>
                    </div>
                    <div className="space-y-1 text-left">
                        <label className="text-[9px] font-black text-gray-400 uppercase">قيمة الضريبة</label>
                        <div className="text-sm font-black text-rose-500 font-mono">{formatCurrency(watch('tax_amount') || 0)}</div>
                    </div>
                </div>

                {/* القسم الثاني: التصنيف والبيان */}
                <div className="p-5 border-b dark:border-slate-800 bg-gray-50/30 dark:bg-slate-950/30 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">تصنيف المصروف</label>
                            <div className="flex gap-2">
                                <div className="relative flex-1">
                                    <select {...register('category_id', { required: true })} className="w-full px-10 py-3 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-bold outline-none appearance-none">
                                        <option value="">-- اختر التصنيف --</option>
                                        {categories?.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                                    </select>
                                    <Landmark className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                </div>
                                <button type="button" onClick={() => setNewCatMode(true)} className="w-12 h-12 bg-gray-100 dark:bg-slate-800 rounded-xl flex items-center justify-center text-gray-400 hover:bg-blue-50 dark:hover:bg-slate-700 hover:text-blue-500 transition-colors border dark:border-slate-700">
                                    <Plus size={16} />
                                </button>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">مركز التكلفة</label>
                            <select {...register('cost_center_id')} className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-bold outline-none appearance-none">
                                <option value="">-- عام (بدون مركز) --</option>
                                {costCenters?.map(cc => <option key={cc.id} value={cc.id}>{cc.name_ar}</option>)}
                            </select>
                        </div>
                    </div>

                    {newCatMode && (
                        <div className="flex gap-2 p-3 bg-blue-50 dark:bg-slate-800/50 border border-blue-100 dark:border-slate-700 rounded-xl animate-in fade-in">
                            <input autoFocus value={newCatName} onChange={(e) => setNewCatName(e.target.value)}
                                placeholder="اسم التصنيف الجديد..."
                                className="flex-1 bg-white dark:bg-slate-700 border-none rounded-lg text-sm font-bold outline-none px-3" />
                            <Button type="button" onClick={handleAddCategory} isLoading={isAddingCategory} size="sm" className="px-4">حفظ</Button>
                            <button type="button" onClick={() => setNewCatMode(false)} className="p-2 text-gray-400 hover:text-rose-500"><X size={16} /></button>
                        </div>
                    )}

                    <Input label="شرح المصروف (البيان)" {...register('description', { required: true })} placeholder="مثال: فاتورة كهرباء شهر أكتوبر..." icon={<Tag className="text-blue-500" />} />

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">المورد / الجهة المستلمة</label>
                            <select {...register('supplier_id')} className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-bold outline-none appearance-none font-sans">
                                <option value="">-- مصروف نقدي مباشر (بدون مورد) --</option>
                                {suppliers?.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        </div>
                        <Input label="رقم السند المرجعي" {...register('voucher_number')} placeholder="Manual ID..." dir="ltr" icon={<FileText className="text-amber-500" />} />
                    </div>
                </div>

                {/* القسم المالي المتقدم */}
                <div className="p-5 bg-white dark:bg-slate-900 border-b dark:border-slate-800 grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">تاريخ الصرف</label>
                        <div className="relative">
                            <input type="date" {...register('expense_date', { required: true })} className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-bold outline-none" dir="ltr" />
                            <Calendar className="absolute right-3.5 top-1/2 -translate-y-1/2 text-emerald-500 pointer-events-none" size={16} />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">حساب السداد</label>
                        <select {...register('payment_account_id', { required: true })} className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-bold outline-none appearance-none">
                            <option value="">-- اختر حساب الصندوق/البنك --</option>
                            {cashBankAccounts.map(a => <option key={a.id} value={a.id}>{a.name_ar} ({a.code})</option>)}
                        </select>
                    </div>
                </div>

                {/* القسم الرابع: المالية والقيد والملاحظات */}
                <div className="p-5 space-y-4 bg-gray-50/30 dark:bg-slate-950/30">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col">
                            <label className="text-[9px] font-black text-gray-400 uppercase mb-1.5 px-1">طريقة السداد</label>
                            <div className="flex h-[42px] bg-gray-100 dark:bg-slate-800 p-1 rounded-xl border dark:border-slate-700">
                                <button type="button" onClick={() => setValue('payment_method', 'cash')} className={cn("flex-1 rounded-lg text-[10px] font-black transition-all", watch('payment_method') === 'cash' ? "bg-white dark:bg-slate-600 text-blue-600 shadow-sm" : "text-gray-400")}>كاش</button>
                                <button type="button" onClick={() => setValue('payment_method', 'bank')} className={cn("flex-1 rounded-lg text-[10px] font-black transition-all", watch('payment_method') === 'bank' ? "bg-white dark:bg-slate-600 text-blue-600 shadow-sm" : "text-gray-400")}>بنكي</button>
                            </div>
                        </div>
                        <div className="flex flex-col">
                            <label className="text-[9px] font-black text-gray-400 uppercase mb-1.5 px-1">حالة القيد</label>
                            <div className="flex h-[42px] bg-gray-100 dark:bg-slate-800 p-1 rounded-xl border dark:border-slate-700">
                                <button type="button" onClick={() => setValue('status', 'posted')} className={cn("flex-1 rounded-lg text-[10px] font-black transition-all", watch('status') === 'posted' ? "bg-blue-600 text-white shadow-sm" : "text-gray-400")}>مرحل</button>
                                <button type="button" onClick={() => setValue('status', 'draft')} className={cn("flex-1 rounded-lg text-[10px] font-black transition-all", watch('status') === 'draft' ? "bg-white dark:bg-slate-600 text-gray-800 shadow-sm" : "text-gray-400")}>مسودة</button>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[9px] font-black text-gray-400 uppercase px-1">ملاحظات إضافية</label>
                        <textarea {...register('notes')} rows={2} className="w-full bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 p-3 rounded-xl text-xs font-bold outline-none" placeholder="أي تفاصيل أخرى تخص المصروف..."></textarea>
                    </div>
                </div>
            </form>
        </Modal>
    );
};

export default CreateExpenseModal;
