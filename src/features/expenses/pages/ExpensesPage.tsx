import React, { useState, useMemo } from 'react';
import { Receipt, Plus, Search, Filter, PieChart as PieIcon, List, Download } from 'lucide-react';
import ExpenseStats from '../components/ExpenseStats';
import ExpenseTable from '../components/ExpenseTable';
import CreateExpenseModal from '../components/CreateExpenseModal';
import ExpenseBreakdownChart from '../components/ExpenseBreakdownChart';
import { useExpensesData, useExpenseActions } from '../hooks';
import { expensesService } from '../service';
import Card from '../../../ui/base/Card';
// Fix: Added missing import for formatCurrency
import { formatCurrency } from '../../../core/utils';

const ExpensesPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'table' | 'analytics'>('table');

  const { expenses, isLoading, stats } = useExpensesData(searchTerm);
  const { createExpense, isCreating } = useExpenseActions();
  const breakdownData = useMemo(() => expensesService.getCategoryBreakdown(expenses), [expenses]);

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-slate-950">
      {/* Dynamic Header */}
      <div className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b dark:border-slate-800 p-3">
        <div className="lg:max-w-none mx-auto flex flex-col gap-3">
          <div className="flex justify-between items-center px-1">
            <h1 className="text-sm font-black text-gray-800 dark:text-slate-100 flex items-center gap-2">
              <Receipt className="text-rose-500" size={16} />
              مركز إدارة المصاريف
            </h1>
            <div className="flex gap-2">
              <div className="flex bg-gray-100 dark:bg-slate-800 p-1 rounded-xl">
                <button
                  onClick={() => setViewMode('table')}
                  className={`p-1.5 rounded-lg transition-all ${viewMode === 'table' ? 'bg-white dark:bg-slate-700 text-blue-600 shadow-sm' : 'text-gray-400'}`}
                >
                  <List size={14} />
                </button>
                <button
                  onClick={() => setViewMode('analytics')}
                  className={`p-1.5 rounded-lg transition-all ${viewMode === 'analytics' ? 'bg-white dark:bg-slate-700 text-blue-600 shadow-sm' : 'text-gray-400'}`}
                >
                  <PieIcon size={14} />
                </button>
              </div>
              <button onClick={() => setIsModalOpen(true)} className="bg-rose-600 text-white px-4 py-2 rounded-xl text-[10px] font-black active:scale-95 flex items-center gap-2 shadow-lg shadow-rose-500/20">
                <Plus size={14} /> إضافة مصروف
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 px-1">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="البحث في المصاريف..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-gray-50 dark:bg-slate-800 border-none rounded-xl py-2 pr-9 text-[10px] font-bold outline-none focus:ring-2 focus:ring-rose-500/20"
              />
              <Search size={14} className="absolute right-3 top-2.5 text-gray-400" />
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-28 custom-scrollbar">
        <div className="lg:max-w-none mx-auto space-y-6">
          <ExpenseStats customStats={stats} />

          {viewMode === 'analytics' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-500">
              <Card className="p-6">
                <h3 className="text-sm font-black text-gray-700 dark:text-slate-300 mb-6 flex items-center gap-2">
                  <PieIcon size={16} className="text-blue-500" /> توزيع المصاريف حسب الفئة
                </h3>
                <ExpenseBreakdownChart data={breakdownData} />
              </Card>
              <Card className="p-6">
                <h3 className="text-sm font-black text-gray-700 dark:text-slate-300 mb-6">ملخص مالي</h3>
                <div className="space-y-4">
                  {breakdownData.map(item => (
                    <div key={item.name} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-800/50 rounded-2xl">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                        <span className="text-xs font-bold">{item.name}</span>
                      </div>
                      <span dir="ltr" className="text-xs font-black font-mono">{formatCurrency(item.value)}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          ) : (
            <div className="animate-in fade-in slide-in-from-bottom-2">
              <ExpenseTable expenses={expenses} isLoading={isLoading} onDelete={() => { }} />
            </div>
          )}
        </div>
      </div>

      <CreateExpenseModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={(data) => createExpense(data, { onSuccess: () => setIsModalOpen(false) })}
        isSubmitting={isCreating}
      />
    </div>
  );
};

export default ExpensesPage;