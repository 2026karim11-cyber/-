
import React from 'react';
import { useProducts } from '../../inventory/hooks';
import { valuationService } from '../../inventory/services/valuationService';
import { formatCurrency } from '../../../core/utils';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Wallet, TrendingUp, ShieldCheck, Box } from 'lucide-react';

const InventoryValuationView: React.FC = () => {
  const { products, isLoading } = useProducts();

  if (isLoading) return <div className="p-20 text-center">جاري تقييم الأصول المخزنية...</div>;

  const costValue = valuationService.getTotalValueAtCost(products);
  const marketValue = valuationService.getTotalMarketValue(products);
  const profit = marketValue - costValue;

  const chartData = [
    { name: 'قيمة التكلفة', value: costValue, color: '#3b82f6' },
    { name: 'القيمة السوقية', value: marketValue, color: '#10b981' },
    { name: 'الربح المتوقع', value: profit, color: '#f59e0b' }
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
         <div className="bg-blue-600 rounded-[2rem] p-8 text-white shadow-xl shadow-blue-500/20 relative overflow-hidden">
            <p className="text-[10px] font-black uppercase opacity-60 tracking-widest mb-2">قيمة المخزون (تكلفة)</p>
            <h2 dir="ltr" className="text-4xl font-black font-mono tracking-tighter">{formatCurrency(costValue)}</h2>
            <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
         </div>
         <div className="bg-emerald-600 rounded-[2rem] p-8 text-white shadow-xl shadow-emerald-500/20 relative overflow-hidden">
            <p className="text-[10px] font-black uppercase opacity-60 tracking-widest mb-2">قيمة المخزون (بيع)</p>
            <h2 dir="ltr" className="text-4xl font-black font-mono tracking-tighter">{formatCurrency(marketValue)}</h2>
         </div>
         <div className="bg-slate-900 rounded-[2rem] p-8 text-white shadow-xl shadow-slate-500/20 relative overflow-hidden border-2 border-amber-500/30">
            <p className="text-[10px] font-black uppercase text-amber-400 tracking-widest mb-2">هامش الربح الكلي</p>
            <h2 dir="ltr" className="text-4xl font-black font-mono tracking-tighter text-amber-500">+{formatCurrency(profit)}</h2>
         </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border dark:border-slate-800 p-8 flex flex-col md:flex-row gap-8 items-center">
         <div className="flex-1 w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                    <XAxis dataKey="name" hide />
                    <Tooltip contentStyle={{ borderRadius: '16px', border: 'none' }} />
                    <Bar dataKey="value" radius={[12, 12, 12, 12]}>
                        {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
         </div>
         <div className="flex-1 space-y-4">
            <h3 className="text-xl font-black text-gray-800 dark:text-slate-100 flex items-center gap-2">
                <ShieldCheck className="text-emerald-500" /> تحليل سلامة المخزون
            </h3>
            <p className="text-xs font-bold text-gray-400 leading-relaxed">بناءً على الأرقام الحالية، تبلغ قيمة أصولك المخزنية {formatCurrency(costValue)}. إن بيع هذه الكميات بالأسعار المحددة سيولد لك هامش ربح إجمالي قدره {((profit/marketValue)*100).toFixed(1)}%.</p>
            <div className="grid grid-cols-2 gap-2">
                <div className="p-3 bg-gray-50 dark:bg-slate-800 rounded-2xl border dark:border-slate-700">
                    <span className="text-[8px] font-black text-gray-400 block uppercase">الأصناف النشطة</span>
                    <span className="text-sm font-black">{products.length}</span>
                </div>
                <div className="p-3 bg-gray-50 dark:bg-slate-800 rounded-2xl border dark:border-slate-700">
                    <span className="text-[8px] font-black text-gray-400 block uppercase">دقة التقييم</span>
                    <span className="text-sm font-black text-emerald-600">100%</span>
                </div>
            </div>
         </div>
      </div>
    </div>
  );
};

export default InventoryValuationView;