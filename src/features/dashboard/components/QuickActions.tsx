import React from 'react';
import { Plus, ShoppingCart, UserPlus, Receipt, FileText, ArrowRightLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../core/routes/paths';

const QuickActions: React.FC = () => {
  const navigate = useNavigate();

  const actions = [
    { label: 'فاتورة بيع', icon: ShoppingCart, color: 'blue', path: ROUTES.DASHBOARD.POS, classes: 'bg-blue-50 text-blue-600 dark:bg-blue-900/20' },
    { label: 'سند قبض', icon: FileText, color: 'emerald', path: ROUTES.DASHBOARD.BONDS, classes: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20' },
    { label: 'إضافة عميل', icon: UserPlus, color: 'purple', path: ROUTES.DASHBOARD.CLIENTS, classes: 'bg-purple-50 text-purple-600 dark:bg-purple-900/20' },
    { label: 'مصروف', icon: Receipt, color: 'rose', path: ROUTES.DASHBOARD.EXPENSES, classes: 'bg-rose-50 text-rose-600 dark:bg-rose-900/20' },
    { label: 'مناقلة', icon: ArrowRightLeft, color: 'orange', path: ROUTES.DASHBOARD.INVENTORY, classes: 'bg-orange-50 text-orange-600 dark:bg-orange-900/20' },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-gray-100 dark:border-slate-800 p-4 shadow-sm">
      <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 px-1">إجراءات سريعة</h3>
      <div className="grid grid-cols-5 gap-2">
        {actions.map((action, idx) => (
          <button
            key={idx}
            onClick={() => navigate(action.path)}
            className="flex flex-col items-center gap-2 group"
          >
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-sm group-hover:scale-110 group-active:scale-95 ${action.classes}`}>
              <action.icon size={20} />
            </div>
            <span className="text-[9px] font-bold text-gray-600 dark:text-slate-400 group-hover:text-gray-900 dark:group-hover:text-slate-200">{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuickActions;