
import React, { useState, useEffect } from 'react';
// Fix: Corrected import path to point to the barrel file.
import { useAccounts, useLedger } from '../../hooks/index';
import ExcelTable from '../../../../ui/common/ExcelTable';
import { formatCurrency, formatNumberDisplay } from '../../../../core/utils';
import { Loader2, Search, FileText } from 'lucide-react';
import EmptyState from '../../../../ui/base/EmptyState';

interface Props {
  dateRange: { from: string; to: string };
  accountId?: string; // Make accountId optional
}

const LedgerView: React.FC<Props> = ({ dateRange, accountId }) => {
  const { data: accounts } = useAccounts();
  const [selectedAccountId, setSelectedAccountId] = useState<string>(accountId || '');

  // Sync state if prop changes
  useEffect(() => {
    if (accountId) {
      setSelectedAccountId(accountId);
    }
  }, [accountId]);

  const { data: ledger, isLoading } = useLedger(
    selectedAccountId || null,
    dateRange.from,
    dateRange.to
  );

  const selectedAccount = accounts?.find(a => a.id === selectedAccountId);

  const columns = [
    { header: 'التاريخ', accessor: (row: any) => <span dir="ltr">{row.date}</span>, width: 'w-24' },
    { header: 'القيد', accessor: (row: any) => row.entry_number ? <span dir="ltr" className="font-mono">{row.entry_number}</span> : '-', width: 'w-20' },
    { header: 'البيان', accessor: (row: any) => row.description, className: 'text-right' },
    {
      header: 'مدين',
      accessor: (row: any) => row.debit > 0 ? <span dir="ltr" className="font-mono text-emerald-700 dark:text-emerald-400">{formatCurrency(row.debit)}</span> : '-',
      className: 'text-left',
      footer: (data: any[]) => <span dir="ltr" className="font-mono font-black text-emerald-600">{formatCurrency(data.reduce((sum, row) => sum + row.debit, 0))}</span>
    },
    {
      header: 'دائن',
      accessor: (row: any) => row.credit > 0 ? <span dir="ltr" className="font-mono text-red-700 dark:text-red-400">{formatCurrency(row.credit)}</span> : '-',
      className: 'text-left',
      footer: (data: any[]) => <span dir="ltr" className="font-mono font-black text-red-600">{formatCurrency(data.reduce((sum, row) => sum + row.credit, 0))}</span>
    },
    {
      header: 'الرصيد',
      accessor: (row: any) => (
        <span dir="ltr" className={`font-mono font-bold ${row.balance < 0 ? 'text-red-600' : 'text-blue-600'}`}>
          {formatCurrency(Math.abs(row.balance))} {row.balance < 0 ? 'Cr' : 'Dr'}
        </span>
      ),
      className: 'text-left'
    },
  ];

  return (
    <div className="space-y-4 print-area">
      {/* Show dropdown only if not controlled by prop */}
      {!accountId && (
        <div className="bg-white dark:bg-slate-900 p-2 rounded-none border border-gray-100 dark:border-slate-800 flex items-center gap-2 no-print shadow-sm">
          <div className="p-2 bg-blue-600 text-white"><FileText size={16} /></div>
          <select
            value={selectedAccountId}
            onChange={(e) => setSelectedAccountId(e.target.value)}
            className="flex-1 bg-transparent text-[11px] font-black outline-none dark:text-white"
          >
            <option value="">-- اختر حساباً لعرض دفتر الأستاذ --</option>
            {accounts?.map(acc => (
              <option key={acc.id} value={acc.id}>{acc.code} - {acc.name}</option>
            ))}
          </select>
        </div>
      )}

      {selectedAccountId ? (
        isLoading ? (
          <div className="flex justify-center p-12"><Loader2 className="animate-spin text-blue-600" /></div>
        ) : (
          <ExcelTable
            columns={columns}
            data={ledger || []}
            title={`كشف حساب: ${selectedAccount?.name}`}
            colorTheme="blue"
          />
        )
      ) : (
        <EmptyState
          icon={FileText}
          title="دفتر الأستاذ العام"
          description="يعرض هذا التقرير كشف حساب تفصيلي لكل حساب في شجرة الحسابات. يرجى اختيار حساب من القائمة أعلاه."
        />
      )}
    </div>
  );
};

export default LedgerView;