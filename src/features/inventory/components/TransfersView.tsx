import React, { useState } from 'react';
import { ArrowLeftRight, Plus, FileText } from 'lucide-react';
import NewTransferModal from './NewTransferModal';
import { useTransfers } from '../hooks/useInventoryManagement';
import ExcelTable from '../../../ui/common/ExcelTable';
import EmptyState from '../../../ui/base/EmptyState';
import TableSkeleton from '../../../ui/base/TableSkeleton';

const TransfersView: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { data: transfers, isLoading } = useTransfers();

  const columns = [
    { header: '#', accessor: (row: any) => <span className="font-mono font-bold text-gray-400">{row.transfer_number}</span>, width: 'w-28' },
    { header: 'من مستودع', accessor: (row: any) => <span className="font-bold text-rose-600">{row.from_warehouse_name}</span> },
    { header: 'إلى مستودع', accessor: (row: any) => <span className="font-bold text-emerald-600">{row.to_warehouse_name}</span> },
    { header: 'التاريخ', accessor: (row: any) => new Date(row.created_at).toLocaleDateString('ar-SA'), width: 'w-32' },
    { header: 'الأصناف', accessor: (row: any) => `${row.item_count} أصناف`, className: 'text-center', width: 'w-24' },
    { 
        header: 'الحالة', 
        accessor: (row: any) => (
            <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-2 py-0.5 rounded-full text-[9px] font-black">
                {row.status === 'completed' ? 'مكتملة' : 'معلقة'}
            </span>
        ),
        className: 'text-center',
        width: 'w-24'
    },
  ];

  if (isLoading) {
      return <TableSkeleton rows={5} cols={6} />;
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-[10px] font-black active:scale-95 flex items-center gap-2 shadow-lg shadow-emerald-500/20"
        >
          <Plus size={14} strokeWidth={3} />
          <span>مناقلة جديدة</span>
        </button>
      </div>

      {!isLoading && transfers?.length === 0 ? (
        <EmptyState
          icon={ArrowLeftRight}
          title="لا توجد عمليات مناقلة"
          description="لم يتم تسجيل أي عمليات نقل بضاعة بين المستودعات بعد. ابدأ بإنشاء أول عملية مناقلة."
        />
      ) : (
        <ExcelTable 
          columns={columns}
          data={transfers || []}
          colorTheme="green"
          title="سجل المناقلات المخزنية"
        />
      )}

      <NewTransferModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
};

export default TransfersView;