
import React, { useMemo } from 'react';
import SalesStats from './SalesStats';
import ExcelTable from '../../../../ui/common/ExcelTable';
import { useInvoices } from '../../hooks';
import { formatCurrency } from '../../../../core/utils';
import { Eye } from 'lucide-react';
import EmptyState from '../../../../ui/base/EmptyState';
import { InvoiceListItem, InvoiceType } from '../../types';

interface InvoiceListViewProps {
    viewType: InvoiceType;
    searchTerm: string;
    onViewDetails: (id: string) => void;
}

const InvoiceListView: React.FC<InvoiceListViewProps> = ({ viewType, searchTerm, onViewDetails }) => {
    const { data: allInvoices, isLoading } = useInvoices();

    const filteredData = useMemo(() => {
        if (!allInvoices) return [];
        return allInvoices.filter(item => {
            const typeMatch = (item as any).invoice_type === viewType || (item as any).type === viewType;
            if (!typeMatch) return false;
            if (searchTerm) {
                const term = searchTerm.toLowerCase();
                return item.invoice_number.toLowerCase().includes(term) || item.party?.name_ar.toLowerCase().includes(term);
            }
            return true;
        });
    }, [allInvoices, searchTerm, viewType]);

    const columns = [
        {
            header: 'العملية',
            accessor: (row: InvoiceListItem) => <span dir="ltr" className="font-mono font-bold text-blue-600">#{row.invoice_number}</span>,
            width: 'w-32'
        },
        {
            header: 'العميل',
            accessor: (row: InvoiceListItem) => <span className="font-bold text-gray-800 dark:text-slate-100">{row.party?.name_ar || 'عميل عام'}</span>
        },
        {
            header: 'التاريخ',
            accessor: (row: InvoiceListItem) => <span className="font-mono text-xs text-gray-500 dark:text-slate-400">{row.issue_date}</span>,
            width: 'w-24'
        },
        {
            header: 'الإجمالي',
            accessor: (row: InvoiceListItem) => <span dir="ltr" className="font-mono font-bold text-emerald-600">{formatCurrency(row.total_amount || 0)}</span>,
            width: 'w-32',
            className: 'text-left'
        },
        {
            header: 'الحالة',
            accessor: (row: InvoiceListItem) => (
                <span className={`px-2 py-1 rounded text-[10px] font-black uppercase ${row.status === 'paid' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                    row.status === 'posted' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                        'bg-gray-100 text-gray-600 dark:bg-slate-800 dark:text-slate-400'
                    }`}>
                    {row.status === 'paid' ? 'مدفوع' : row.status === 'posted' ? 'مرحل' : 'مسودة'}
                </span>
            ),
            width: 'w-24',
            className: 'text-center'
        },
        {
            header: 'إجراءات',
            accessor: (row: InvoiceListItem) => (
                <button onClick={() => onViewDetails(row.id)} className="p-1.5 hover:bg-blue-50 dark:hover:bg-slate-800 text-blue-600 dark:text-blue-400 rounded transition-colors">
                    <Eye size={16} />
                </button>
            ),
            width: 'w-16',
            className: 'text-center'
        }
    ];

    if (!isLoading && filteredData.length === 0) {
        return <EmptyState title="لا توجد فواتير" description="لم يتم العثور على سجلات مطابقة لمعايير البحث." />;
    }

    return (
        <div className="space-y-4">
            {viewType === 'sale' && <SalesStats />}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border dark:border-slate-800 shadow-sm overflow-hidden">
                <ExcelTable
                    columns={columns}
                    data={filteredData}
                    colorTheme={viewType === 'sale' ? 'blue' : 'orange'}
                />
            </div>
        </div>
    );
};

export default InvoiceListView;
