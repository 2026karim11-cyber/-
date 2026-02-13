
import React from 'react';
// Fix: Corrected import path to point to the barrel file.
import { useTrialBalance } from '../../hooks/index';
import ExcelTable from '../../../../ui/common/ExcelTable';
import { formatCurrency } from '../../../../core/utils';
import { Loader2 } from 'lucide-react';

interface Props {
    dateRange: { from: string; to: string };
}

const TrialBalanceView: React.FC<Props> = ({ dateRange }) => {
  const { data: trialData, isLoading } = useTrialBalance(dateRange.from, dateRange.to);

  const columns = [
    { header: 'كود الحساب', accessor: (row: any) => <span dir="ltr" className="font-mono font-bold">{row.code}</span>, width: 'w-32' },
    { header: 'اسم الحساب', accessor: (row: any) => row.name, className: 'font-bold' },
    { 
        header: 'إجمالي مدين', 
        accessor: (row: any) => <span dir="ltr">{formatCurrency(row.total_debit)}</span>, 
        className: 'text-left font-mono text-gray-600',
        footer: (data: any[]) => <span dir="ltr" className="text-emerald-700">{formatCurrency(data.reduce((sum, r) => sum + r.total_debit, 0))}</span>
    },
    { 
        header: 'إجمالي دائن', 
        accessor: (row: any) => <span dir="ltr">{formatCurrency(row.total_credit)}</span>, 
        className: 'text-left font-mono text-gray-600',
        footer: (data: any[]) => <span dir="ltr" className="text-emerald-700">{formatCurrency(data.reduce((sum, r) => sum + r.total_credit, 0))}</span>
    },
    { 
        header: 'رصيد مدين', 
        accessor: (row: any) => row.net_balance > 0 ? <span dir="ltr">{formatCurrency(row.net_balance)}</span> : '-', 
        className: 'text-left font-mono bg-blue-50/50 font-bold text-blue-800',
        footer: (data: any[]) => <span dir="ltr">{formatCurrency(data.reduce((sum, r) => sum + (r.net_balance > 0 ? r.net_balance : 0), 0))}</span>
    },
    { 
        header: 'رصيد دائن', 
        accessor: (row: any) => row.net_balance < 0 ? <span dir="ltr">{formatCurrency(Math.abs(row.net_balance))}</span> : '-', 
        className: 'text-left font-mono bg-red-50/50 font-bold text-red-800',
        footer: (data: any[]) => <span dir="ltr">{formatCurrency(data.reduce((sum, r) => sum + (r.net_balance < 0 ? Math.abs(r.net_balance) : 0), 0))}</span>
    },
  ];

  if (isLoading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-green-600" /></div>;

  return (
    <div className="space-y-4 print-area">
        <ExcelTable 
            title={`ميزان المراجعة (${dateRange.from} - ${dateRange.to})`}
            columns={columns} 
            data={trialData || []} 
            colorTheme="green"
        />
        
        {/* Verification Logic */}
        {trialData && (
            <div className="flex justify-center mt-4">
                {(() => {
                    const totalDr = trialData.reduce((s, r) => s + (r.net_balance > 0 ? r.net_balance : 0), 0);
                    const totalCr = trialData.reduce((s, r) => s + (r.net_balance < 0 ? Math.abs(r.net_balance) : 0), 0);
                    const diff = Math.abs(totalDr - totalCr);
                    
                    if (diff < 0.01) {
                        return <span className="bg-emerald-100 text-emerald-800 px-4 py-2 rounded-full font-bold shadow-sm border border-emerald-200">✨ الميزان متطابق تماماً</span>;
                    } else {
                        return <span dir="ltr" className="bg-red-100 text-red-800 px-4 py-2 rounded-full font-bold shadow-sm border border-red-200">⚠️ يوجد فرق: {formatCurrency(diff)}</span>;
                    }
                })()}
            </div>
        )}
    </div>
  );
};

export default TrialBalanceView;