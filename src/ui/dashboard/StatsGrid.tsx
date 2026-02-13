
import React from 'react';
import { useNavigate } from 'react-router-dom';
import StatCard from '../../ui/common/StatCard';
import { useTranslation } from '../../lib/hooks/useTranslation';
import { DollarSign, Receipt, TrendingDown, FileText } from 'lucide-react';
import { ROUTES } from '../../core/routes/paths';

interface StatsGridProps {
  stats: {
    sales: string;
    expenses: string;
    debts: string;
    invoices: string;
  };
}

const StatsGrid: React.FC<StatsGridProps> = ({ stats }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const statItems = [
    { title: t('total_sales'), value: stats.sales, icon: DollarSign, colorClass: "text-emerald-500", iconBgClass: "bg-emerald-500", path: ROUTES.DASHBOARD.SALES },
    { title: t('total_expenses'), value: stats.expenses, icon: Receipt, colorClass: "text-rose-500", iconBgClass: "bg-rose-500", path: ROUTES.DASHBOARD.EXPENSES },
    { title: t('total_debts'), value: stats.debts, icon: TrendingDown, colorClass: "text-amber-500", iconBgClass: "bg-amber-500", path: ROUTES.DASHBOARD.ACCOUNTING },
    { title: t('total_invoices'), value: stats.invoices, icon: FileText, colorClass: "text-blue-500", iconBgClass: "bg-blue-500", path: ROUTES.DASHBOARD.SALES },
  ];

  return (
    <section className="grid grid-cols-2 md:grid-cols-4 gap-2">
      {statItems.map(item => (
        <div key={item.title} onClick={() => navigate(item.path)} className="cursor-pointer">
          <StatCard {...item} />
        </div>
      ))}
    </section>
  );
};

export default StatsGrid;
