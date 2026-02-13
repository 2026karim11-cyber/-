
import React from 'react';
import { X, Calendar, User, FileText, Printer, Download, Loader2, Package, ShieldCheck } from 'lucide-react';
import { usePurchaseDetails } from '../hooks';
import { formatCurrency, formatNumberDisplay } from '../../../core/utils';

interface PurchaseDetailsModalProps {
    invoiceId: string | null;
    onClose: () => void;
}

const PurchaseDetailsModal: React.FC<PurchaseDetailsModalProps> = ({ invoiceId, onClose }) => {
    const { data: invoiceData, isLoading } = usePurchaseDetails(invoiceId);
    const invoice = invoiceData as any;

    if (!invoiceId) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-[95vw] my-auto animate-in fade-in zoom-in duration-200 flex flex-col max-h-[90vh] border dark:border-slate-800 transition-colors">

                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-800/30 rounded-t-3xl">
                    <div className="flex items-center gap-4">
                        <div className="p-2.5 bg-blue-600/10 rounded-2xl text-blue-600">
                            <FileText size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-black text-gray-800 dark:text-slate-100 uppercase tracking-tight">تفاصيل فاتورة الشراء</h2>
                            <p dir="ltr" className="text-xs text-gray-500 dark:text-slate-400 font-mono font-bold mt-0.5">#{invoice?.invoice_number || '---'}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button className="p-2.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-gray-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-all shadow-sm" title="طباعة">
                            <Printer size={20} />
                        </button>
                        <button onClick={onClose} className="p-2.5 text-gray-400 hover:text-red-500 transition-colors">
                            <X size={28} />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-8">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center h-64 gap-4">
                            <Loader2 className="animate-spin text-blue-600" size={40} />
                            <p className="text-sm font-bold text-gray-500">جاري تحميل بيانات الفاتورة...</p>
                        </div>
                    ) : invoice ? (
                        <div className="space-y-10">
                            {/* Info Cards Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="bg-gray-50 dark:bg-slate-800/50 p-5 rounded-2xl border border-gray-100 dark:border-slate-800 transition-colors">
                                    <div className="flex items-center gap-2 text-gray-400 dark:text-slate-500 mb-2 text-[10px] font-black uppercase tracking-widest">
                                        <User size={14} />
                                        <span>المورد المستفيد</span>
                                    </div>
                                    <p className="font-extrabold text-gray-800 dark:text-slate-100 text-lg">{invoice.parties?.name || 'مورد غير معروف'}</p>
                                    <p dir="ltr" className="text-xs text-gray-400 dark:text-slate-500 font-mono mt-1">{invoice.parties?.phone || 'بدون رقم هاتف'}</p>
                                </div>

                                <div className="bg-gray-50 dark:bg-slate-800/50 p-5 rounded-2xl border border-gray-100 dark:border-slate-800 transition-colors">
                                    <div className="flex items-center gap-2 text-gray-400 dark:text-slate-500 mb-2 text-[10px] font-black uppercase tracking-widest">
                                        <Calendar size={14} />
                                        <span>تاريخ العملية</span>
                                    </div>
                                    <p dir="ltr" className="font-extrabold text-gray-800 dark:text-slate-100 text-lg font-mono">{invoice.issue_date}</p>
                                    <p className="text-[10px] text-gray-400 dark:text-slate-500 font-bold mt-1 uppercase tracking-tight">تاريخ الاستحقاق: {invoice.due_date || invoice.issue_date}</p>
                                </div>

                                <div className="bg-gray-50 dark:bg-slate-800/50 p-5 rounded-2xl border border-gray-100 dark:border-slate-800 transition-colors">
                                    <div className="flex items-center gap-2 text-gray-400 dark:text-slate-500 mb-2 text-[10px] font-black uppercase tracking-widest">
                                        <ShieldCheck size={14} />
                                        <span>حالة القيد المخزني</span>
                                    </div>
                                    <span className={`inline-flex px-4 py-1.5 rounded-full text-xs font-black uppercase border ${invoice.status === 'posted'
                                        ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30'
                                        : invoice.status === 'paid'
                                            ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-100 dark:border-blue-900/30'
                                            : 'bg-gray-50 dark:bg-slate-700 text-gray-600 dark:text-slate-400 border-gray-200 dark:border-slate-600'
                                        }`}>
                                        {invoice.status === 'posted' ? 'مرحلة للمخازن' : invoice.status === 'paid' ? 'مدفوعة بالكامل' : 'مسودة قيد'}
                                    </span>
                                </div>
                            </div>

                            {/* Items Table */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 px-1">
                                    <Package size={20} className="text-gray-400 dark:text-slate-500" />
                                    <h3 className="font-black text-gray-800 dark:text-slate-100 uppercase tracking-tight">تفاصيل البضاعة الواردة</h3>
                                </div>
                                <div className="border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm transition-colors">
                                    <table className="w-full text-sm text-right">
                                        <thead className="bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-400 font-black uppercase text-[11px] tracking-wider border-b dark:border-slate-700">
                                            <tr>
                                                <th className="p-4 w-12 text-center">#</th>
                                                <th className="p-4">الصنف / المنتج</th>
                                                <th className="p-4 text-center">الكمية</th>
                                                <th className="p-4 text-left">سعر الوحدة</th>
                                                <th className="p-4 text-left">الإجمالي</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 dark:divide-slate-800 bg-white dark:bg-slate-900/50">
                                            {invoice.items?.map((item: any, index: number) => (
                                                <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                                                    <td dir="ltr" className="p-4 text-center text-gray-400 dark:text-slate-500 font-mono text-xs">{index + 1}</td>
                                                    <td className="p-4">
                                                        <div className="font-extrabold text-gray-800 dark:text-slate-200">{item.description}</div>
                                                        {item.product?.sku && <span dir="ltr" className="block text-[10px] text-gray-400 dark:text-slate-500 font-mono mt-1">SKU: {item.product.sku}</span>}
                                                    </td>
                                                    <td dir="ltr" className="p-4 text-center font-black text-gray-700 dark:text-slate-200">{formatNumberDisplay(item.quantity)}</td>
                                                    <td dir="ltr" className="p-4 text-left font-mono font-bold text-gray-600 dark:text-slate-400">{formatCurrency(item.unit_price)}</td>
                                                    <td dir="ltr" className="p-4 text-left font-mono font-black text-blue-600 dark:text-blue-400">{formatCurrency(item.total)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* Totals Section */}
                            <div className="flex flex-col md:flex-row justify-between items-start gap-8 pt-6 border-t border-gray-100 dark:border-slate-800 transition-colors">
                                <div className="flex-1 w-full">
                                    {invoice.notes && (
                                        <div className="bg-amber-50 dark:bg-amber-900/10 p-5 rounded-2xl border border-amber-100 dark:border-amber-900/30 text-sm transition-colors">
                                            <h4 className="font-black text-amber-800 dark:text-amber-500 text-xs uppercase mb-2 tracking-widest">ملاحظات المرفقة</h4>
                                            <p className="text-amber-900 dark:text-amber-200/80 leading-relaxed">{invoice.notes}</p>
                                        </div>
                                    )}
                                </div>

                                <div className="w-full md:w-80 space-y-3">
                                    <div className="flex justify-between text-sm font-bold text-gray-500 dark:text-slate-500 px-2">
                                        <span>المجموع قبل الضريبة</span>
                                        <span dir="ltr" className="font-mono">{formatCurrency(invoice.subtotal)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm font-bold text-gray-500 dark:text-slate-500 px-2">
                                        <span>ضريبة القيمة المضافة</span>
                                        <span dir="ltr" className="font-mono">{formatCurrency(invoice.tax_amount)}</span>
                                    </div>
                                    <div className="bg-blue-600 dark:bg-blue-900/50 p-5 rounded-2xl shadow-xl shadow-blue-500/10 flex justify-between items-center transform transition-transform hover:scale-[1.02]">
                                        <span className="font-black text-white text-xs uppercase tracking-widest">الإجمالي النهائي</span>
                                        <span dir="ltr" className="font-black text-2xl text-white font-mono">{formatCurrency(invoice.total_amount)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-20 text-gray-400 dark:text-slate-600">
                            <FileText size={64} className="mx-auto mb-4 opacity-10" />
                            <p className="text-xl font-bold">لا يمكن العثور على بيانات الفاتورة</p>
                        </div>
                    )}
                </div>

                {/* Footer Actions */}
                <div className="p-6 border-t border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-800/30 rounded-b-3xl flex justify-between items-center transition-colors">
                    <button className="flex items-center gap-2 px-6 py-2.5 bg-gray-800 dark:bg-slate-700 text-white font-black rounded-xl hover:bg-black dark:hover:bg-slate-600 transition-all shadow-lg shadow-gray-900/10">
                        <Download size={18} />
                        <span>تحميل نسخة PDF</span>
                    </button>
                    <button
                        onClick={onClose}
                        className="px-6 py-2.5 text-gray-600 dark:text-slate-400 font-bold hover:bg-white dark:hover:bg-slate-800 rounded-xl transition-all"
                    >
                        إغلاق النافذة
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PurchaseDetailsModal;
