
import React from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { TrendingUp, Target, Zap, Activity, ShoppingBag, ArrowUpRight } from 'lucide-react';
import { useDashboardData } from '../../../dashboard/hooks';
import Card from '../../../../ui/base/Card';

const SalesAnalyticsView: React.FC = () => {
  // Reuse the main data hook which already calculates sales per day
  const { salesData, targets } = useDashboardData();

  return (
    <div className="space-y-2 animate-in fade-in duration-700 pb-20">
      {/* High-Impact Performance Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
         <div className="bg-slate-900 rounded-none p-5 text-white border-r-4 border-blue-500 relative overflow-hidden">
            <span className="text-[8px] font-black uppercase opacity-50 tracking-[0.3em]">Sales Performance</span>
            <div className="flex items-center gap-2 mt-1">
                <TrendingUp size={18} className="text-emerald-400" />
                <h3 className="text-2xl font-black font-mono tracking-tighter">
                    {targets?.salesProgress || 0}%
                </h3>
            </div>
            <div className="absolute -right-2 -bottom-2 opacity-5"><Activity size={48} /></div>
         </div>

         <div className="bg-white dark:bg-slate-900 border dark:border-slate-800 p-5 rounded-none border-r-4 border-emerald-500">
            <span className="text-[8px] font-black text-gray-400 uppercase tracking-[0.3em]">Collection Rate</span>
            <div className="flex items-center gap-2 mt-1">
                <Zap size={18} className="text-amber-500" />
                <h3 className="text-2xl font-black font-mono tracking-tighter text-gray-800 dark:text-white">
                    {targets?.collectionRate || 0}%
                </h3>
            </div>
         </div>

         <div className="bg-blue-600 p-5 rounded-none text-white shadow-xl shadow-blue-500/20">
            <div className="flex justify-between items-start">
                <span className="text-[8px] font-black uppercase tracking-[0.3em]">Target Progress</span>
                <span className="text-[10px] font-black font-mono">{targets?.salesProgress || 0}%</span>
            </div>
            <div className="mt-4 h-1.5 bg-white/20 rounded-full overflow-hidden">
                <div 
                    className="h-full bg-white shadow-[0_0_10px_#fff] transition-all duration-1000"
                    style={{ width: `${targets?.salesProgress || 0}%` }}
                ></div>
            </div>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2">
         {/* Main Chart Card */}
         <div className="lg:col-span-8 bg-white dark:bg-slate-900 border dark:border-slate-800 p-4 h-80 flex flex-col">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h4 className="text-[11px] font-black text-gray-800 dark:text-slate-100 uppercase tracking-widest flex items-center gap-2">
                        <Activity size={14} className="text-blue-500" />
                        تحليل تدفق المبيعات (أيام)
                    </h4>
                </div>
            </div>
            <div className="flex-1 min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={salesData || []}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.05} />
                        <XAxis dataKey="name" hide />
                        <YAxis hide />
                        <Tooltip contentStyle={{ borderRadius: '0px', border: '2px solid #334155', backgroundColor: '#0f172a', fontSize: '10px', color: '#fff' }} />
                        <Area type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={3} fillOpacity={0.1} fill="#3b82f6" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
         </div>

         {/* Side Intelligence Panel */}
         <div className="lg:col-span-4 bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 p-4 space-y-4">
             <h4 className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4">Neural Predictions</h4>
             
             <div className="bg-white dark:bg-slate-900 p-3 border dark:border-slate-800 flex items-center gap-3 group hover:border-blue-500 transition-colors">
                <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Target size={18} />
                </div>
                <div>
                    <p className="text-[10px] font-black text-gray-800 dark:text-slate-100 uppercase">Growth Potential</p>
                    <p className="text-[8px] font-bold text-gray-400">Based on recent trend</p>
                </div>
             </div>

             <div className="bg-white dark:bg-slate-900 p-3 border dark:border-slate-800 flex items-center gap-3 group hover:border-rose-500 transition-colors">
                <div className="w-10 h-10 bg-rose-50 dark:bg-rose-900/20 text-rose-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <ShoppingBag size={18} />
                </div>
                <div>
                    <p className="text-[10px] font-black text-gray-800 dark:text-slate-100 uppercase">Inventory Risk</p>
                    <p className="text-[8px] font-bold text-gray-400">Check critical items</p>
                </div>
             </div>
         </div>
      </div>
    </div>
  );
};

export default SalesAnalyticsView;
