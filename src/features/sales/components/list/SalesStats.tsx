import React from 'react';
import { DollarSign, FileText, BarChart, TrendingUp } from 'lucide-react';
import StatCard from '../../../../ui/common/StatCard';
import { useSalesStats } from '../../hooks';
import { formatCurrency, formatNumberDisplay } from '../../../../core/utils';

const SalesStats: React.FC = () => {
  const { data: stats, isLoading } = useSalesStats();

  if (isLoading || !stats) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 animate-pulse">
        {[...Array(4)].map((_, i) => <div key={i} className="h-24 bg-gray-100 dark:bg-slate-800 rounded-none"></div>)}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
      <StatCard 
        title="إجمالي المبيعات" 
        value={formatCurrency(stats.totalSales)}
        icon={DollarSign}
        colorClass="text-emerald-500"
        iconBgClass="bg-emerald-500"
      />
      <StatCard 
        title="عدد الفواتير" 
        value={formatNumberDisplay(stats.invoiceCount)}
        icon={FileText}
        colorClass="text-blue-500"
        iconBgClass="bg-blue-500"
      />
      <StatCard 
        title="متوسط الفاتورة" 
        value={formatCurrency(stats.avgSale)}
        icon={BarChart}
        colorClass="text-indigo-500"
        iconBgClass="bg-indigo-500"
      />
      <StatCard 
        title="النمو الشهري" 
        value="+12.5%"
        icon={TrendingUp}
        colorClass="text-amber-500"
        iconBgClass="bg-amber-500"
      />
    </div>
  );
};

export default SalesStats;
