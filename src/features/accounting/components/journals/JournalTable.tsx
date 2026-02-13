
import React from 'react';
import { Filter, FileText, CheckCircle2, Clock } from 'lucide-react';
import { useJournals } from '../../hooks/useJournals';
import { formatCurrency, formatNumberDisplay } from '../../../../core/utils';
import ExcelTable from '../../../../ui/common/ExcelTable';
import TableSkeleton from '../../../../ui/base/TableSkeleton';

const JournalTable: React.FC = () => {
  const { data: journals, isLoading, isError } = useJournals();

  if (isLoading) return <TableSkeleton rows={8} cols={4} />;

  const columns = [
    { 
        header: 'القيد', 
        accessor: (row: any) => (
            <div className="flex flex-col">
                <span dir="ltr" className="font-mono font-black text-blue-600 dark:text-blue-400">#{formatNumberDisplay(row.entry_number)}</span>
                <span className="text-[9px] text-gray-400 font-bold uppercase">{row.date}</span>
            </div>
        ),
        width: 'w-24' 
    },
    { 
        header: 'البيان', 
        accessor: (row: any) => <span className="font-bold text-gray-700 dark:text-slate-200 line-clamp-1">{row.description}</span> 
    },
    { 
        header: 'المبلغ', 
        accessor: (row: any) => <span dir="ltr" className="font-mono font-black text-gray-800 dark:text-slate-100">{formatCurrency(row.total_amount).replace('SAR', '')}</span>, 
        className: 'text-left'
    },
    { 
        header: 'الحالة', 
        accessor: (row: any) => (
            <div className="flex justify-center">
                {row.status === 'posted' ? (
                    <div className="p-1.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 rounded-none" title="مرحل">
                        <CheckCircle2 size={14} />
                    </div>
                ) : (
                    <div className="p-1.5 bg-gray-50 dark:bg-slate-800 text-gray-400 rounded-none" title="مسودة">
                        <Clock size={14} />
                    </div>
                )}
            </div>
        ),
        width: 'w-16',
        className: 'text-center'
    }
  ];

  return (
    <div className="animate-in fade-in duration-500">
      <ExcelTable 
          columns={columns} 
          data={journals || []} 
          colorTheme="blue"
      />
    </div>
  );
};

export default JournalTable;
