
import React, { useState, Suspense, lazy } from 'react';
import { useDashboardData } from './hooks';
import { useTranslation } from '../../lib/hooks/useTranslation';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../core/routes/paths';

import StatsGrid from '../../ui/dashboard/StatsGrid';
import TopCustomersTable from '../../ui/dashboard/TopCustomersTable';
import ChartBox from '../../ui/dashboard/ChartBox';
import AlertsSection from '../../ui/dashboard/AlertsSection';
import RecentActivity from './components/RecentActivity';
import QuickActions from './components/QuickActions';
import { RefreshCw, TrendingUp, Target, Activity } from 'lucide-react';
import MicroHeader from '../../ui/base/MicroHeader';
import ChartSkeleton from '../../ui/base/ChartSkeleton';

const SalesChart = lazy(() => import('../../ui/dashboard/SalesChart'));
const CategoriesChart = lazy(() => import('../../ui/dashboard/CategoriesChart'));

const DashboardPage: React.FC = () => {
    const { t } = useTranslation();
    const {
        stats,
        salesData,
        categoryData,
        topCustomers,
        recentActivities,
        targets,
        isLoading,
        refetch,
        isRefetching
    } = useDashboardData();

    const [timeRange, setTimeRange] = useState('month');

    if (isLoading) {
        return <div className="p-10 text-center animate-pulse font-black text-gray-400">{t('loading_financial_data')}</div>;
    }

    // Calculate Growth (Simple Logic: Compare last point vs average)
    const currentSales = salesData && salesData.length > 0 ? (salesData[salesData.length - 1] as any).value : 0;
    const avgSales = (salesData?.reduce((a: number, b: any) => a + b.value, 0) || 0) / (salesData?.length || 1);
    const growthRate = avgSales > 0 ? ((currentSales - avgSales) / avgSales) * 100 : 0;

    return (
        <div className="flex flex-col h-full bg-[#f8fafc] dark:bg-slate-950 font-cairo">
            <MicroHeader
                title={t('smart_performance_summary')}
                icon={Activity}
                iconColor="text-emerald-500"
                actions={
                    <div className="flex items-center gap-1">
                        <button onClick={() => refetch()} className="p-2 text-gray-400 hover:text-blue-500 active:scale-90 transition-all">
                            <RefreshCw size={14} className={isRefetching ? 'animate-spin' : ''} />
                        </button>
                    </div>
                }
            />

            <div className="flex-1 overflow-y-auto p-2 space-y-4 custom-scrollbar pb-24">
                {/* Micro-Stats Grid */}
                <StatsGrid stats={stats as any || { sales: '0', expenses: '0', debts: '0', invoices: '0' }} />

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {/* Center Column: Charts & Actions */}
                    <div className="lg:col-span-2 space-y-4">
                        <AlertsSection />

                        {/* Main Growth Analysis */}
                        <div className="bg-white dark:bg-slate-900 border dark:border-slate-800 p-4 rounded-[2.5rem] shadow-sm flex flex-col h-80 relative overflow-hidden">
                            <div className="flex justify-between items-center mb-6 relative z-10">
                                <div className="flex items-center gap-3">
                                    <div className="p-2.5 bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-500/20">
                                        <TrendingUp size={18} />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-black text-gray-800 dark:text-slate-100 uppercase tracking-tighter">{t('sales_flow_analysis')}</h3>
                                        <p className="text-[9px] font-bold text-gray-400">Live Sales Data Stream</p>
                                    </div>
                                </div>
                                <div className="text-left">
                                    <span className={`text-[18px] font-black font-mono tracking-tighter ${growthRate >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                        {growthRate > 0 ? '+' : ''}{growthRate.toFixed(1)}%
                                    </span>
                                    <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">{t('growth_rate')}</p>
                                </div>
                            </div>
                            <div className="flex-1 min-h-0 relative z-10">
                                <Suspense fallback={<ChartSkeleton />}>
                                    <SalesChart data={salesData || []} />
                                </Suspense>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <ChartBox title={t('top_customers')} className="rounded-[2.5rem] h-full">
                                <TopCustomersTable customers={topCustomers || []} />
                            </ChartBox>
                            <QuickActions />
                        </div>
                    </div>

                    {/* Sidebar Column: Targets & Activity */}
                    <div className="lg:col-span-1 space-y-4">
                        {/* Smart Targets */}
                        <div className="bg-slate-900 p-5 rounded-[2.5rem] text-white shadow-2xl flex flex-col justify-between relative overflow-hidden group">
                            <div className="relative z-10">
                                <div className="flex items-center gap-2 mb-6">
                                    <Target size={20} className="text-amber-400 animate-pulse" />
                                    <h3 className="text-xs font-black uppercase tracking-[0.2em]">{t('monthly_targets')}</h3>
                                </div>
                                <div className="space-y-6">
                                    <div>
                                        <div className="flex justify-between items-center mb-1.5">
                                            <span className="text-[9px] font-black text-slate-400 uppercase">{t('sales_target')}</span>
                                            <span className="text-[10px] font-black font-mono">{targets?.salesProgress || 0}%</span>
                                        </div>
                                        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-amber-400 shadow-[0_0_10px_#fbbf24] transition-all duration-1000"
                                                style={{ width: `${targets?.salesProgress || 0}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex justify-between items-center mb-1.5">
                                            <span className="text-[9px] font-black text-slate-400 uppercase">{t('collection_rate')}</span>
                                            <span className="text-[10px] font-black font-mono">{targets?.collectionRate || 0}%</span>
                                        </div>
                                        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-emerald-500 transition-all duration-1000"
                                                style={{ width: `${targets?.collectionRate || 0}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 bg-white/5 p-4 border border-white/10 relative z-10 rounded-xl">
                                <p className="text-[10px] font-black text-blue-400 mb-1 uppercase tracking-widest">{t('financial_intelligence_alert')}</p>
                                <p className="text-[9px] font-medium text-slate-300 leading-relaxed">
                                    {targets?.salesProgress && targets.salesProgress > 80
                                        ? "أداء ممتاز! أنت قريب من تحقيق الهدف الشهري."
                                        : "معدل المبيعات الحالي يتطلب تكثيف الجهود للوصول للهدف."}
                                </p>
                            </div>

                            <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-blue-600/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700"></div>
                        </div>

                        <RecentActivity activities={recentActivities} />

                        <ChartBox title={t('top_categories')} className="rounded-[2.5rem] min-h-[300px]">
                            <div className="flex flex-col h-full items-center">
                                <Suspense fallback={<ChartSkeleton />}>
                                    <CategoriesChart data={categoryData || []} />
                                </Suspense>
                            </div>
                        </ChartBox>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;
