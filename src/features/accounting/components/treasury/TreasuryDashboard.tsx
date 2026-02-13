
import React, { useMemo } from 'react';
import { useAccounts, useTreasuryTransactions, useTreasuryStats } from '../../hooks/index'; // Updated import
import { formatCurrency } from '../../../../core/utils';
import { Wallet, Landmark, Globe, TrendingUp, ArrowUpRight, ArrowDownLeft, Activity } from 'lucide-react';
import { cn } from '../../../../core/utils';
import { FinancialHealthWidget } from './FinancialHealthWidget';

interface Props {
    dateRange: { from: string; to: string };
}

const TreasuryDashboard: React.FC<Props> = ({ dateRange }) => {
    const { data: accounts } = useAccounts(); // Kept for currency distribution if needed
    const { data: statsData, isLoading: isLoadingStats } = useTreasuryStats();
    const { data: recentTransactions, isLoading: isLoadingTx } = useTreasuryTransactions(10);

    const stats = statsData || { cash: 0, bank: 0, exchanges: 0, sales: 0, purchases: 0, total_liquidity: 0 };

    const currencySplit = useMemo(() => {
        if (!accounts) return [];
        const currencies: Record<string, number> = {};
        accounts.filter(a => a.type === 'asset' && (a.code.startsWith('10') || a.code.startsWith('111')) && !accounts.some(sub => sub.parent_id === a.id)).forEach(acc => {
            const code = acc.currency_code || 'SAR';
            currencies[code] = (currencies[code] || 0) + (acc.balance || 0);
        });
        return Object.entries(currencies).sort((a, b) => b[1] - a[1]);
    }, [accounts]);

    // Re-implement currency split properly if we keep useAccounts or move it to backend too. 
    // For now, let's keep previous logic for Currency Split but use stats for Top Cards.

    const cards = [
        { title: 'إجمالي النقدية', amount: stats.cash, icon: <Wallet />, color: 'emerald', trend: '+12%' },
        { title: 'أرصدة البنوك', amount: stats.bank, icon: <Landmark />, color: 'blue', trend: '+5%' },
        { title: 'المبيعات (إيرادات)', amount: stats.sales, icon: <TrendingUp />, color: 'violet', trend: 'عالي' },
        { title: 'المشتريات (مصروفات)', amount: stats.purchases, icon: <Activity />, color: 'rose', trend: 'متوسط' }
    ];

    return (
        <div className="space-y-6">
            <FinancialHealthWidget />
            {/* Top Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {cards.map((card, i) => (
                    <div key={i} className="bg-white dark:bg-slate-900 border dark:border-slate-800 p-5 rounded-none relative overflow-hidden group hover:shadow-lg transition-all">
                        <div className="relative z-10">
                            <div className={cn(
                                "w-10 h-10 rounded-xl flex items-center justify-center mb-4 transition-colors",
                                card.color === 'emerald' ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30" :
                                    card.color === 'blue' ? "bg-blue-50 text-blue-600 dark:bg-blue-950/30" :
                                        "bg-amber-50 text-amber-600 dark:bg-amber-950/30"
                            )}>
                                {card.icon}
                            </div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-slate-500 mb-1">{card.title}</p>
                            <h4 dir="ltr" className="text-2xl font-black font-mono tracking-tighter dark:text-white">
                                {card.amount.toLocaleString()} <span className="text-[10px] opacity-40">SAR</span>
                            </h4>
                        </div>
                        <div className="absolute top-4 left-4">
                            <span className={cn(
                                "text-[10px] font-black px-2 py-0.5 rounded-full",
                                card.trend.startsWith('+') ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                            )}>
                                {card.trend}
                            </span>
                        </div>
                        <div className="absolute -left-2 -bottom-2 opacity-[0.03] group-hover:scale-110 transition-transform dark:opacity-[0.05]">
                            {React.cloneElement(card.icon as React.ReactElement, { size: 80 })}
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Transactions */}
                <div className="lg:col-span-2 bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-none overflow-hidden">
                    <div className="p-4 border-b dark:border-slate-800 flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <Activity size={16} className="text-blue-500" />
                            <h5 className="text-[11px] font-black uppercase tracking-widest">آخر العمليات المالية</h5>
                        </div>
                        <button className="text-[10px] font-black text-blue-600 hover:underline">عرض الكل</button>
                    </div>
                    <div className="divide-y dark:divide-slate-800 max-h-[30rem] overflow-y-auto">
                        {recentTransactions?.map((entry: any) => (
                            <div key={entry.id} className="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className={cn(
                                        "w-8 h-8 rounded-full flex items-center justify-center",
                                        entry.type === 'receipt' ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
                                    )}>
                                        {entry.type === 'receipt' ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[11px] font-black mb-0.5 line-clamp-1">{entry.description}</p>
                                        <p className="text-[9px] text-gray-400 font-bold uppercase">
                                            {new Date(entry.date).toLocaleDateString()} • {entry.account_name}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-left">
                                    <p dir="ltr" className={cn("font-mono font-black text-sm", entry.type === 'receipt' ? "text-emerald-600" : "text-rose-600")}>
                                        {formatCurrency(Math.abs(entry.amount))}
                                    </p>
                                    <p className="text-[8px] text-gray-400 font-black uppercase">SAR</p>
                                </div>
                            </div>
                        ))}
                        {(!recentTransactions || recentTransactions.length === 0) && (
                            <div className="p-10 text-center text-gray-400">
                                <Activity size={32} className="mx-auto mb-2 opacity-20" />
                                <p className="text-xs font-bold">لا يوجد عمليات حديثة في هذه الفترة</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Currency Distribution */}
                <div className="bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-none overflow-hidden">
                    <div className="p-4 border-b dark:border-slate-800 flex items-center gap-2">
                        <Globe size={16} className="text-emerald-500" />
                        <h5 className="text-[11px] font-black uppercase tracking-widest">توزيع السيولة حسب العملة</h5>
                    </div>
                    <div className="p-4 space-y-4">
                        {currencySplit.map(([code, value]) => (
                            <div key={code} className="space-y-1">
                                <div className="flex justify-between items-center text-[10px] font-black uppercase">
                                    <span>{code}</span>
                                    <span dir="ltr">{value.toLocaleString()}</span>
                                </div>
                                <div className="h-1.5 w-full bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-blue-500 transition-all duration-1000"
                                        style={{ width: `${Math.min(100, (value / (stats.total || 1)) * 100)}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TreasuryDashboard;
