import React from 'react';
import { Plus, Receipt, ArrowDownCircle, ArrowUpCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../../core/routes/paths';
import { useAccountingView } from '../../hooks/index';

const QuickActions: React.FC = () => {
  const navigate = useNavigate();
  const { openJournalModal, setActiveView } = useAccountingView();

  const actions = [
    {
      label: 'قيد محاسبي',
      icon: Plus,
      classes: 'bg-blue-50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-800/50 text-blue-600 dark:text-blue-400 hover:bg-blue-600 dark:hover:bg-blue-500',
      onClick: openJournalModal
    },
    {
      label: 'مصروف',
      icon: Receipt,
      classes: 'bg-rose-50 dark:bg-rose-900/10 border-rose-100 dark:border-rose-800/50 text-rose-600 dark:text-rose-400 hover:bg-rose-600 dark:hover:bg-rose-500',
      onClick: () => navigate(ROUTES.DASHBOARD.EXPENSES)
    },
    {
      label: 'سند قبض',
      icon: ArrowDownCircle,
      classes: 'bg-emerald-50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-800/50 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-600 dark:hover:bg-emerald-500',
      onClick: () => navigate(ROUTES.DASHBOARD.BONDS)
    },
    {
      label: 'سند صرف',
      icon: ArrowUpCircle,
      classes: 'bg-amber-50 dark:bg-amber-900/10 border-amber-100 dark:border-amber-800/50 text-amber-600 dark:text-amber-400 hover:bg-amber-600 dark:hover:bg-amber-500',
      onClick: () => navigate(ROUTES.DASHBOARD.BONDS)
    },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-none border border-gray-100 dark:border-slate-800 p-3 shadow-sm">
      <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 px-1">إجراءات سريعة</h3>
      <div className="grid grid-cols-2 gap-2">
        {actions.map(action => (
          <button
            key={action.label}
            onClick={action.onClick}
            className={`group ${action.classes} border p-3 hover:text-white transition-all text-right`}
          >
            <action.icon size={16} className="mb-2 transition-transform group-hover:scale-110" />
            <span className="text-[10px] font-black">{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuickActions;