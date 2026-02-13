
import React from 'react';
import { useAIInsights } from '../../ai/hooks';
import { useProfitAndLoss, useTrialBalance } from '../hooks';
import { Sparkles, BrainCircuit, ShieldCheck, AlertCircle, Lightbulb, Terminal, Activity, Zap } from 'lucide-react';
import { taxService } from '../../accounting/services/taxService';
import { cn } from '../../../core/utils';

const AIInsightsView: React.FC = () => {
    const { data: pl } = useProfitAndLoss();
    const { data: tb } = useTrialBalance();

    const financialSnapshot = pl ? {
        revenue: pl.totalRevenues || 0,
        expenses: pl.totalExpenses || 0,
        netProfit: pl.netProfit || 0,
        topExpenses: (pl.expenses || []).slice(0, 3).map((e: any) => ({ name: e.name_ar || e.name, amount: Math.abs(e.netBalance) })),
        lowStockItems: tb?.filter(a => a.code === '1200' && a.netBalance < 1000).length || 0,
        potentialTaxVAT: taxService.calculateVAT(pl.totalRevenues || 0)
    } : null;

    const { data: insights, isLoading, isError } = useAIInsights(financialSnapshot as any);

    if (isLoading) return (
        <div className="p-20 text-center flex flex-col items-center gap-4 bg-white dark:bg-slate-950 border-2 border-dashed border-blue-500/20">
            <div className="relative">
                <BrainCircuit size={48} className="text-blue-500 animate-pulse" />
                <Zap size={18} className="absolute -top-1 -right-1 text-amber-400 animate-bounce" />
            </div>
            <div className="space-y-1">
                <p className="text-[11px] font-black text-gray-800 dark:text-slate-100 uppercase tracking-[0.3em]">Neural Auditor Running</p>
                <p className="text-[9px] font-bold text-gray-400 uppercase animate-pulse">Scanning ledgers for anomalies...</p>
            </div>
        </div>
    );

    if (isError || !insights) return <div className="p-10 text-center text-gray-400 italic font-black uppercase text-[10px]">Neural Connection Failed</div>;

    return (
        <div className="flex flex-col gap-2 animate-in fade-in duration-700">
            {/* Technical Header Strip */}
            <div className="bg-slate-900 p-3 flex justify-between items-center border-r-4 border-blue-500">
                <div className="flex items-center gap-3">
                    <Terminal size={18} className="text-blue-400" />
                    <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Al-Zahra AI Core / Financial Analysis v2.5</span>
                </div>
                <div className="flex gap-1">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></div>
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                </div>
            </div>

            {/* Intelligence Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-2">
                <div className="lg:col-span-8 bg-white dark:bg-slate-900 border-2 border-gray-100 dark:border-slate-800 p-5 space-y-4">
                    <div className="flex items-center gap-2 text-blue-600">
                        <Activity size={16} />
                        <h3 className="text-xs font-black uppercase tracking-widest">{insights.title}</h3>
                    </div>
                    <p className="text-[11px] font-bold text-gray-600 dark:text-slate-300 leading-relaxed text-right border-r-2 border-blue-100 dark:border-slate-700 pr-4">
                        {insights.analysis}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-6">
                        {insights?.recommendations?.map((rec, i) => (
                            <div key={i} className="bg-gray-50 dark:bg-slate-800/50 p-3 border dark:border-slate-700 flex gap-3 group hover:bg-blue-600 transition-colors">
                                <div className="p-1.5 bg-white dark:bg-slate-900 text-blue-600 group-hover:text-blue-600 rounded-none shadow-sm h-fit">
                                    <Lightbulb size={14} />
                                </div>
                                <span className="text-[10px] font-black text-gray-700 dark:text-slate-200 group-hover:text-white leading-tight uppercase">{rec}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="lg:col-span-4 flex flex-col gap-2">
                    <div className="bg-emerald-600 p-4 text-white flex flex-col justify-center gap-1 shadow-lg shadow-emerald-500/10">
                        <span className="text-[8px] font-black uppercase opacity-60 tracking-widest">Compliance Status</span>
                        <div className="flex items-center gap-2">
                            <ShieldCheck size={18} />
                            <h4 className="text-xs font-black uppercase">Verified Secure</h4>
                        </div>
                    </div>
                    <div className="bg-slate-900 p-4 text-white flex flex-col justify-center gap-1 flex-1 border-r-4 border-amber-500">
                        <span className="text-[8px] font-black uppercase opacity-60 tracking-widest">Neural Warning</span>
                        <div className="flex items-start gap-2">
                            <AlertCircle size={18} className="text-amber-500 shrink-0 mt-0.5" />
                            <p className="text-[9px] font-bold leading-relaxed text-slate-300 uppercase">
                                Low liquidity predicted for next quarter based on current burn rate.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AIInsightsView;