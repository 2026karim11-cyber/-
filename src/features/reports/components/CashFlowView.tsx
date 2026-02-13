
import React from 'react';
import { useCashFlow } from '../hooks';
import { formatCurrency } from '../../../core/utils';
import { Wallet, ArrowDownRight, ArrowUpRight, BarChart3 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import ExcelTable from '../../../ui/common/ExcelTable';

const CashFlowView: React.FC = () => {
  const { data, isLoading } = useCashFlow();

  if (isLoading) return <div className="p-20 text-center animate-pulse">جاري تحليل حركات السيولة...</div>;

  const columns = [
    { header: 'الحساب النقدي / البنكي', accessor: (row: any) => <span className="font-bold">{row.name}</span> },
    { header: 'الرصيد المتاح حالياً', accessor: (row: any) => <span dir="ltr" className="font-black font-mono text-blue-600">{formatCurrency(row.netBalance).replace('SAR', '')}</span>, className: 'text-left' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-600 pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Stats */}
        <div className="lg:col-span-1 space-y-4">
            <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-2xl">
                <p className="text-[10px] font-black uppercase opacity-50 tracking-[0.2em] mb-2">إجمالي النقد المتاح</p>
                <h2 dir="ltr" className="text-4xl font-black font-mono tracking-tighter mb-6">{formatCurrency(data?.currentLiquidity || 0)}</h2>
                <div className="flex gap-4">
                    <div className="flex-1 bg-white/5 p-3 rounded-2xl border border-white/10">
                        <ArrowUpRight size={14} className="text-emerald-400 mb-1" />
                        <span className="text-[9px] font-bold opacity-50 block uppercase">وارد الشهر</span>
                        <span dir="ltr" className="text-xs font-black font-mono text-emerald-400">48,200</span>
                    </div>
                    <div className="flex-1 bg-white/5 p-3 rounded-2xl border border-white/10">
                        <ArrowDownRight size={14} className="text-rose-400 mb-1" />
                        <span className="text-[9px] font-bold opacity-50 block uppercase">صادر الشهر</span>
                        <span dir="ltr" className="text-xs font-black font-mono text-rose-400">32,150</span>
                    </div>
                </div>
                <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl"></div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-[2rem] border dark:border-slate-800 overflow-hidden shadow-sm">
                <ExcelTable columns={columns} data={data?.accounts || []} colorTheme="blue" />
            </div>
        </div>

        {/* Chart Area */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-[2.5rem] border dark:border-slate-800 p-8 shadow-sm flex flex-col">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h3 className="font-black text-gray-800 dark:text-slate-100 flex items-center gap-2"><BarChart3 size={20} className="text-blue-500" /> تحليل التدفقات النقدية</h3>
                    <p className="text-[10px] font-bold text-gray-400 mt-1">مقارنة المقبوضات والمدفوعات لآخر 3 أشهر</p>
                </div>
                <div className="flex gap-3 text-[10px] font-black">
                    <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> تدفق وارد</span>
                    <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-rose-500"></span> تدفق صادر</span>
                </div>
            </div>
            
            <div className="flex-1 min-h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data?.monthlyTrend}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                        <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 800, fill: '#94a3b8'}} dy={10} />
                        <YAxis hide />
                        <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }} />
                        <Area type="monotone" dataKey="in" stroke="#10b981" fillOpacity={0.1} fill="#10b981" strokeWidth={3} />
                        <Area type="monotone" dataKey="out" stroke="#f43f5e" fillOpacity={0} strokeWidth={3} strokeDasharray="5 5" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
      </div>
    </div>
  );
};

export default CashFlowView;
