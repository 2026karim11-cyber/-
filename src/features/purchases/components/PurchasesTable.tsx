
import React from 'react';
import ExcelTable from '../../../ui/common/ExcelTable';
import MicroListItem from '../../../ui/common/MicroListItem';
import { formatCurrency } from '../../../core/utils';
import { Eye, Trash2, ArrowLeftRight, FileText, ShoppingCart } from 'lucide-react';

interface PurchasesTableProps {
    data: any[];
    isLoading: boolean;
    onView: (id: string) => void;
}

const PurchasesTable: React.FC<PurchasesTableProps> = ({ data, isLoading, onView }) => {
  
  if (isLoading) {
    return <div className="p-12 text-center text-gray-500 animate-pulse">جاري مزامنة سجلات التوريد...</div>;
  }

  return (
    <div className="space-y-4">
        {/* Mobile View: Micro UI Cards */}
        <div className="grid grid-cols-1 md:hidden gap-2">
            {data.map(item => (
                <MicroListItem
                    key={item.id}
                    icon={item.type === 'return_purchase' ? ArrowLeftRight : ShoppingCart}
                    iconColorClass={item.type === 'return_purchase' ? 'text-rose-500' : 'text-blue-500'}
                    title={item.parties?.name || 'مورد عام'}
                    subtitle={`#${item.invoice_number} | ${item.issue_date}`}
                    onClick={() => onView(item.id)}
                    tags={[{ label: item.status, color: item.status === 'posted' ? 'emerald' : 'slate' }]}
                    actions={
                      <div className="text-right">
                        <p dir="ltr" className="font-mono font-black text-sm">{formatCurrency(item.total_amount)}</p>
                      </div>
                    }
                />
            ))}
        </div>

        {/* Desktop View: Full Excel Table */}
        <div className="hidden md:block bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-sm border border-gray-100 dark:border-slate-800 overflow-hidden">
            <ExcelTable 
                columns={[
                    { 
                        header: 'رقم الفاتورة', 
                        accessor: (row: any) => (
                            <div className="flex items-center gap-2">
                                {row.type === 'return_purchase' && <ArrowLeftRight size={14} className="text-red-500" />}
                                <span dir="ltr" className={`font-mono font-black ${row.type === 'return_purchase' ? 'text-red-700' : 'text-blue-700'}`}>
                                    {row.invoice_number}
                                </span>
                            </div>
                        ),
                        width: 'w-40'
                    },
                    { header: 'التاريخ', accessor: (row: any) => <span dir="ltr" className="text-gray-500 font-mono font-bold">{row.issue_date}</span>, width: 'w-32' },
                    { header: 'المورد المستلم', accessor: (row: any) => <span className="font-black text-gray-800 dark:text-slate-200">{row.parties?.name || 'مورد عام'}</span> },
                    { header: 'إجمالي القيمة', accessor: (row: any) => <span dir="ltr" className={`font-black font-mono ${row.type === 'return_purchase' ? 'text-rose-600' : 'text-emerald-600'}`}>{formatCurrency(row.total_amount)}</span>, className: 'text-left' },
                    {
                        header: 'إجراءات',
                        accessor: (row: any) => (
                            <div className="flex items-center justify-center gap-1">
                                <button onClick={() => onView(row.id)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"><Eye size={16}/></button>
                                <button className="p-1.5 text-gray-300 hover:text-gray-600 rounded-lg transition-colors"><Trash2 size={16}/></button>
                            </div>
                        ),
                        width: 'w-24',
                        className: 'text-center'
                    }
                ]}
                data={data}
                colorTheme="blue"
            />
        </div>
    </div>
  );
};

export default PurchasesTable;
