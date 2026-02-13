
import React, { useState } from 'react';
import { useParties, useStatement } from '../hooks';
import ExcelTable from '../../../ui/common/ExcelTable';
import { formatCurrency } from '../../../core/utils';
import { FileText, Printer } from 'lucide-react';
import { PartyType } from '../types';
import Button from '../../../ui/base/Button';

const StatementView: React.FC<{ partyType: PartyType }> = ({ partyType }) => {
  const [selectedPartyId, setSelectedPartyId] = useState<string>('');
  const { data: parties } = useParties(partyType);
  const { data: statement, isLoading } = useStatement(selectedPartyId, partyType);

  const selectedParty = parties.find(p => p.id === selectedPartyId);

  const columns = [
    { header: 'التاريخ', accessor: (row: any) => <span dir="ltr">{row.date}</span>, width: 'w-24' },
    { header: 'المرجع', accessor: (row: any) => <span dir="ltr" className="font-mono">{row.ref}</span>, width: 'w-24' },
    { header: 'البيان', accessor: (row: any) => row.desc },
    { header: 'مدين', accessor: (row: any) => row.debit > 0 ? <span dir="ltr">{formatCurrency(row.debit)}</span> : '-', className: 'text-left font-mono text-emerald-700' },
    { header: 'دائن', accessor: (row: any) => row.credit > 0 ? <span dir="ltr">{formatCurrency(row.credit)}</span> : '-', className: 'text-left font-mono text-rose-700' },
    { header: 'الرصيد', accessor: (row: any) => <span dir="ltr" className="font-mono font-black">{formatCurrency(row.balance)}</span>, className: 'text-left bg-gray-50 dark:bg-slate-800' },
  ];

  return (
    <div className="space-y-3 print-area">
      <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border dark:border-slate-800 flex gap-4 items-center no-print">
        <div className="flex-1">
          <label className="text-xs font-bold text-gray-500">اختر {partyType === 'customer' ? 'العميل' : 'المورد'}</label>
          <select
            value={selectedPartyId}
            onChange={(e) => setSelectedPartyId(e.target.value)}
            className="w-full mt-1 bg-gray-50 dark:bg-slate-800 border dark:border-slate-700 rounded-lg py-2 px-3 text-sm font-bold"
          >
            <option value="">-- اختر من القائمة --</option>
            {parties?.map(p => <option key={p.id} value={p.id}>{(p as any).name || p.name_ar}</option>)}
          </select>
        </div>
        <Button onClick={() => window.print()} disabled={!selectedPartyId} className="mt-auto" leftIcon={<Printer size={14} />}>
          طباعة الكشف
        </Button>
      </div>

      {selectedPartyId ? (
        isLoading ? <div className="p-20 text-center">جاري تحميل الكشف...</div> :
          <ExcelTable columns={columns} data={statement || []} title={`كشف حساب: ${(selectedParty as any)?.name || selectedParty?.name_ar}`} colorTheme={partyType === 'customer' ? 'green' : 'blue'} />
      ) : (
        <div className="p-20 text-center text-gray-400 border-2 border-dashed rounded-lg bg-gray-50/50">
          يرجى اختيار جهة لعرض كشف الحساب
        </div>
      )}
    </div>
  );
};

export default StatementView;
