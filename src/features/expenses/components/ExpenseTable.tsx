
import React from 'react';
import { Trash2, FileText, Calendar, Receipt, DollarSign } from 'lucide-react';
import ExcelTable from '../../../ui/common/ExcelTable';
import { formatCurrency } from '../../../core/utils';
import { Expense } from '../types';
import { exportToCSV } from '../../../lib/exportUtils';
import EmptyState from '../../../ui/base/EmptyState';

interface ExpenseTableProps {
  expenses: Expense[];
  isLoading: boolean;
  onDelete: (id: string) => void;
}

const ExpenseTable: React.FC<ExpenseTableProps> = ({ expenses, isLoading, onDelete }) => {

  const handleExport = () => {
    const headers = ['Voucher', 'Description', 'Category', 'Supplier', 'Cost Center', 'Date', 'Amount', 'Tax', 'Currency', 'Status'];
    const exportData = expenses.map(e => ({
      no: e.voucher_number || '---',
      desc: e.description,
      cat: e.category?.name_ar || e.category_name,
      supplier: e.supplier?.name || '---',
      cost_center: e.cost_center?.name_ar || '---',
      date: e.expense_date,
      amount: e.amount,
      tax: e.tax_amount || 0,
      currency: e.currency_code,
      status: e.status
    }));
    exportToCSV(exportData, 'Al-Zahra-Expenses', headers);
  };

  const columns = [
    {
      header: 'السند / المرجع',
      accessor: (row: Expense) => (
        <div className="flex flex-col">
          <span dir="ltr" className="font-mono font-bold text-gray-400 dark:text-slate-500 text-[10px]">
            {row.voucher_number || '---'}
          </span>
          {row.cost_center && (
            <span className="text-[9px] font-black text-blue-500 bg-blue-50 dark:bg-blue-900/20 px-1 rounded mt-1 border border-blue-100 dark:border-blue-900/30 w-fit">
              {row.cost_center.name_ar}
            </span>
          )}
        </div>
      ),
      width: 'w-32',
      sortKey: 'voucher_number'
    },
    {
      header: 'البيان / المورد',
      accessor: (row: Expense) => (
        <div className="flex flex-col">
          <span className="font-bold text-gray-800 dark:text-slate-200">{row.description}</span>
          <div className="flex gap-2 items-center mt-1">
            <span className="text-[10px] text-gray-400 dark:text-slate-500 bg-gray-50 dark:bg-slate-800 px-1.5 rounded border dark:border-slate-700">
              {row.category?.name_ar || row.category_name}
            </span>
            {row.supplier && (
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
                • {row.supplier.name}
              </span>
            )}
          </div>
        </div>
      ),
      sortKey: 'description'
    },
    {
      header: 'مبلغ المصروف',
      accessor: (row: Expense) => (
        <div className="flex flex-col items-end">
          <span dir="ltr" className="font-black text-rose-600 dark:text-rose-400 font-mono">
            {row.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </span>
          <div className="flex gap-1 items-center">
            {row.tax_amount && row.tax_amount > 0 && (
              <span className="text-[9px] font-bold text-gray-400">
                (ض: {row.tax_amount})
              </span>
            )}
            <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest">{row.currency_code}</span>
          </div>
        </div>
      ),
      className: 'text-left',
      sortKey: 'amount'
    },
    {
      header: 'التاريخ',
      accessor: (row: Expense) => (
        <div className="flex items-center justify-center gap-2 text-xs text-gray-600 dark:text-slate-400 font-mono">
          <span dir="ltr">{row.expense_date}</span>
        </div>
      ),
      width: 'w-24',
      className: 'text-center',
      sortKey: 'expense_date'
    },
    {
      header: 'الحالة',
      accessor: (row: Expense) => (
        <span className={`px-2 py-1 rounded-full text-[10px] font-black border uppercase tracking-tighter ${row.status === 'paid'
            ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30'
            : row.status === 'posted'
              ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-100 dark:border-blue-900/30'
              : 'bg-gray-50 dark:bg-slate-800 text-gray-500 dark:text-slate-500 border-gray-200 dark:border-slate-700'
          }`}>
          {row.status === 'paid' ? 'مدفوع' : row.status === 'posted' ? 'مرحل' : 'مسودة'}
        </span>
      ),
      width: 'w-24',
      className: 'text-center'
    },
    {
      header: 'إجراءات',
      accessor: (row: Expense) => (
        <div className="flex justify-center items-center gap-1">
          <button
            onClick={() => { if (window.confirm('حذف هذا المصروف؟')) onDelete(row.id) }}
            className="p-1.5 text-gray-300 dark:text-slate-600 hover:text-red-500 dark:hover:text-red-400 transition-colors"
            title="حذف"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ),
      width: 'w-12',
      className: 'text-center',
    }
  ];

  if (!isLoading && expenses.length === 0) {
    return (
      <EmptyState
        icon={Receipt}
        title="سجل مصروفات خالٍ"
        description="لم يتم تسجيل أي مصروفات تشغيلية حتى الآن. المصروفات تساعدك في تتبع التدفق النقدي بدقة."
      />
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-gray-100 dark:border-slate-800 shadow-sm transition-colors">
      <ExcelTable
        columns={columns}
        data={expenses}
        colorTheme="orange"
        title="سجل المصروفات التشغيلية"
        onExport={handleExport}
      />
    </div>
  );
};

export default ExpenseTable;
