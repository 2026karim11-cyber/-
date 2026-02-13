import React from 'react';
import ExcelTable from '../../../ui/common/ExcelTable';
import MicroListItem from '../../../ui/common/MicroListItem';
import { formatCurrency, formatNumberDisplay } from '../../../core/utils';
import { Package, Calendar, MapPin, Hash, User } from 'lucide-react';
import { SupplyHistoryEntry } from '../types';

interface SupplyHistoryTableProps {
    data: SupplyHistoryEntry[];
    isLoading: boolean;
}

const SupplyHistoryTable: React.FC<SupplyHistoryTableProps> = ({ data, isLoading }) => {
    if (isLoading) {
        return <div className="p-12 text-center text-gray-500 animate-pulse">جاري تحميل سجل التوريد...</div>;
    }

    if (!data || data.length === 0) {
        return (
            <div className="p-12 text-center text-gray-400 flex flex-col items-center gap-4">
                <Package size={48} strokeWidth={1} />
                <p>لا توجد سجلات توريد حتى الآن</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Mobile View */}
            <div className="grid grid-cols-1 md:hidden gap-2">
                {data.map((item) => (
                    <MicroListItem
                        key={item.id}
                        icon={Package}
                        iconColorClass="text-emerald-500"
                        title={item.product_name}
                        subtitle={`${item.supplier_name} | ${new Date(item.transaction_date).toLocaleDateString('ar-SA')}`}
                        tags={[
                            { label: item.warehouse_name, color: 'blue' },
                            { label: `#${item.invoice_number}`, color: 'slate' }
                        ]}
                        actions={
                            <div className="text-right">
                                <p dir="ltr" className="font-mono font-black text-sm text-emerald-600">+{formatNumberDisplay(item.quantity)}</p>
                                <p dir="ltr" className="text-[10px] text-gray-400">{formatCurrency(item.total_cost)}</p>
                            </div>
                        }
                    />
                ))}
            </div>

            {/* Desktop View */}
            <div className="hidden md:block bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-sm border border-gray-100 dark:border-slate-800 overflow-hidden">
                <ExcelTable
                    columns={[
                        {
                            header: 'التاريخ',
                            accessor: (row: SupplyHistoryEntry) => (
                                <div className="flex items-center gap-2 text-gray-500">
                                    <Calendar size={14} />
                                    <span dir="ltr" className="font-mono font-bold">{new Date(row.transaction_date).toLocaleDateString('ar-SA')}</span>
                                </div>
                            ),
                            width: 'w-32'
                        },
                        {
                            header: 'رقم الفاتورة',
                            accessor: (row: SupplyHistoryEntry) => (
                                <div className="flex items-center gap-2">
                                    <Hash size={14} className="text-gray-400" />
                                    <span dir="ltr" className="font-mono font-black text-blue-700">{row.invoice_number}</span>
                                </div>
                            ),
                            width: 'w-32'
                        },
                        {
                            header: 'المورد',
                            accessor: (row: SupplyHistoryEntry) => (
                                <div className="flex items-center gap-2">
                                    <User size={14} className="text-gray-400" />
                                    <span className="font-bold text-gray-700 dark:text-gray-300">{row.supplier_name}</span>
                                </div>
                            )
                        },
                        {
                            header: 'الصنف',
                            accessor: (row: SupplyHistoryEntry) => <span className="font-black text-gray-800 dark:text-white">{row.product_name}</span>,
                            width: 'w-64'
                        },
                        {
                            header: 'الكمية',
                            accessor: (row: SupplyHistoryEntry) => <span dir="ltr" className="font-black font-mono text-emerald-600">+{formatNumberDisplay(row.quantity)}</span>,
                            width: 'w-24',
                            className: 'text-center'
                        },
                        {
                            header: 'المستودع',
                            accessor: (row: SupplyHistoryEntry) => (
                                <div className="flex items-center gap-1.5 text-xs font-bold text-gray-500 bg-gray-50 dark:bg-slate-800 px-2 py-1 rounded-full w-fit">
                                    <MapPin size={12} />
                                    {row.warehouse_name}
                                </div>
                            ),
                            width: 'w-32'
                        },
                        {
                            header: 'الإجمالي',
                            accessor: (row: SupplyHistoryEntry) => <span dir="ltr" className="font-mono font-bold text-gray-600">{formatCurrency(row.total_cost)}</span>,
                            width: 'w-32',
                            className: 'text-left'
                        }
                    ]}
                    data={data}
                    colorTheme="green"
                />
            </div>
        </div>
    );
};

export default SupplyHistoryTable;
