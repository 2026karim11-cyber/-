import React from 'react';
import { X, Box, TrendingUp, Layers, MapPin, Car, ShieldCheck, DollarSign, Calendar, FileText, Hash, TrendingDown, Package, User } from 'lucide-react';
import { Product } from '../types';
import { formatCurrency, formatNumberDisplay } from '../../../core/utils';
import { cn } from '../../../core/utils';

interface Props {
    product: Product | null;
    onClose: () => void;
}

const StatCard: React.FC<{ icon: any, label: string, value: string | number, color: string }> = ({ icon: Icon, label, value, color }) => (
    <div className={cn("bg-opacity-10 p-4 rounded-2xl border flex items-start gap-3", color.replace('text-', 'bg-').replace('600', '50'), color.replace('text-', 'border-'))}>
        <div className={cn("p-2 rounded-xl bg-opacity-20", color.replace('text-', 'bg-'))}>
            <Icon size={16} className={color} />
        </div>
        <div>
            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">{label}</p>
            <h3 dir="ltr" className={cn("text-lg font-black font-mono leading-none tracking-tight", color)}>{value}</h3>
        </div>
    </div>
);

const ProductDetailModal: React.FC<Props> = ({ product, onClose }) => {
    if (!product) return null;

    return (
        <div onClick={onClose} className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 transition-all duration-300">
            <div onClick={e => e.stopPropagation()} className="bg-gray-50 dark:bg-slate-950 w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col border dark:border-slate-800 animate-in zoom-in duration-300 max-h-[95vh] rounded-[2rem]">

                {/* Header */}
                <div className="flex justify-between items-center p-4 border-b dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0 rounded-t-[2rem]">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-600/10 text-blue-600 rounded-2xl">
                            <Box size={24} />
                        </div>
                        <div>
                            <h2 className="text-lg font-black text-gray-800 dark:text-slate-100 leading-tight">{product.name}</h2>
                            <p dir="ltr" className="text-xs font-bold text-gray-400 font-mono tracking-tighter mt-1">{product.sku}</p>
                        </div>
                    </div>
                    <button type="button" onClick={onClose} className="p-2 text-gray-400 hover:text-red-500 active:scale-90 transition-all">
                        <X size={24} />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-1 space-y-4">
                            <div className="w-full h-48 bg-white dark:bg-slate-900 rounded-2xl border dark:border-slate-800 p-4 flex items-center justify-center">
                                {product.image_url ? (
                                    <img src={product.image_url} className="max-w-full max-h-full object-contain" />
                                ) : (
                                    <Box size={64} className="text-gray-200 dark:text-slate-800" />
                                )}
                            </div>
                            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border dark:border-slate-800">
                                <h4 className="text-[10px] font-black text-gray-400 uppercase mb-2">بيانات أساسية</h4>
                                <div className="space-y-2 text-xs">
                                    <div className="flex justify-between"><span>رقم القطعة:</span> <strong className="font-mono">{product.part_number || 'N/A'}</strong></div>
                                    <div className="flex justify-between"><span>الشركة:</span> <strong className="text-blue-600">{product.brand}</strong></div>
                                    <div className="flex justify-between"><span>المورد:</span> <strong>{product.supplier_name || 'غير محدد'}</strong></div>
                                    <div className="flex justify-between"><span>الفئة:</span> <strong>{product.category_name || 'عام'}</strong></div>
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-2 grid grid-cols-2 gap-4">
                            <StatCard icon={DollarSign} label="سعر التكلفة" value={formatCurrency(product.cost_price || 0)} color="text-rose-600" />
                            <StatCard icon={TrendingUp} label="سعر البيع" value={formatCurrency(product.sale_price || 0)} color="text-emerald-600" />
                            <StatCard icon={Package} label="إجمالي المشتريات" value={formatNumberDisplay(product.total_purchases_qty || 0)} color="text-blue-600" />
                            <StatCard icon={TrendingDown} label="إجمالي المبيعات" value={formatNumberDisplay(product.total_sales_qty || 0)} color="text-blue-600" />
                            <StatCard icon={TrendingUp} label="إجمالي الأرباح" value={formatCurrency(product.total_profit || 0)} color="text-emerald-600" />
                            {/* Total Loss removed as it's not in the type */}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border dark:border-slate-800">
                            <h4 className="text-[10px] font-black text-gray-400 uppercase mb-3 flex items-center gap-1.5"><Layers size={12} /> توزيع المخزون</h4>
                            <div className="space-y-2">
                                {product.warehouse_distribution?.map((wh, i) => (
                                    <div key={i} className="flex justify-between items-center bg-gray-50 dark:bg-slate-800/50 p-3 rounded-xl border dark:border-slate-800">
                                        <span className="text-xs font-bold text-gray-700 dark:text-slate-300">{wh.warehouse_name}</span>
                                        <div className="flex items-center gap-4">
                                            <span className="text-[10px] text-gray-400 font-mono font-bold">الرف: {wh.location}</span>
                                            <span dir="ltr" className="text-sm font-black text-blue-600 font-mono">{formatNumberDisplay(wh.quantity)}</span>
                                        </div>
                                    </div>
                                )) || <div className="text-center p-2 text-xs text-gray-400">لا توجد بيانات توزيع</div>}
                            </div>
                        </div>
                        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border dark:border-slate-800">
                            <h4 className="text-[10px] font-black text-gray-400 uppercase mb-3 flex items-center gap-1.5"><Car size={12} /> التوافق</h4>
                            <div className="space-y-2">
                                {product.compatibility?.map((c, i) => (
                                    <div key={i} className="flex justify-between items-center bg-gray-50 dark:bg-slate-800/50 p-3 rounded-xl border dark:border-slate-800">
                                        <span className="text-xs font-bold text-gray-700 dark:text-slate-300">{c.make} {c.model}</span>
                                        <span className="text-xs font-bold text-gray-500">{c.years.join(', ')}</span>
                                    </div>
                                )) || <div className="text-center p-2 text-xs text-gray-400">لا توجد بيانات توافق</div>}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetailModal;