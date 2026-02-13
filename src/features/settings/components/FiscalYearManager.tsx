
import React, { useState } from 'react';
import { Calendar, Plus, Lock, ShieldAlert } from 'lucide-react';
import { useFiscalYears, useFiscalYearMutations } from '../hooks';
import { useAuthStore } from '../../auth/store';
import { AuthorizeActionUsecase } from '../../../core/usecases/auth/AuthorizeActionUsecase';
import MicroListItem from '../../../ui/common/MicroListItem';
import Button from '../../../ui/base/Button';
import FiscalYearModal from './financial/FiscalYearModal';
import Modal from '../../../ui/base/Modal';
import { useAccounts } from '../../accounting/hooks/useAccounts';

const FiscalYearManager: React.FC = () => {
  const { data: years, isLoading } = useFiscalYears();
  const { addFiscalYear, updateFiscalYear, closeFiscalYear, isAdding, isUpdating } = useFiscalYearMutations();
  const { user } = useAuthStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingYear, setEditingYear] = useState<any>(null);

  const { data: accounts } = useAccounts();
  const [closingYearId, setClosingYearId] = useState<string | null>(null);
  const [selectedAccountId, setSelectedAccountId] = useState<string>('');
  const [closeError, setCloseError] = useState<string | null>(null);

  const handleSave = (data: any) => {
    if (editingYear) {
      updateFiscalYear({ id: editingYear.id, data }, { onSuccess: () => setIsModalOpen(false) });
    } else {
      addFiscalYear(data, { onSuccess: () => setIsModalOpen(false) });
    }
  };

  const handleEdit = (year: any) => {
    setEditingYear(year);
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    setEditingYear(null);
    setIsModalOpen(true);
  };

  const handleCloseClick = (id: string) => {
    try {
      AuthorizeActionUsecase.requireAdmin(user as any);
      setClosingYearId(id);
      setCloseError(null);
      setSelectedAccountId('');
    } catch (error: any) {
      alert(error.message);
    }
  };

  const confirmClose = () => {
    if (!closingYearId) return;
    if (!selectedAccountId) {
      setCloseError('يجب اختيار حساب الأرباح المبقاة/المحتجزة');
      return;
    }

    closeFiscalYear({ id: closingYearId, retainedEarningsAccountId: selectedAccountId }, {
      onSuccess: () => {
        setClosingYearId(null);
      },
      onError: (err: any) => {
        setCloseError(err.message || 'فشل إغلاق السنة المالية');
      }
    });
  };

  if (isLoading) return <div className="p-8 text-center animate-pulse">جاري تحميل...</div>;

  const equityAccounts = accounts?.filter(a => a.type === 'equity' && !a.is_parent) || [];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm overflow-hidden p-4 space-y-3">
      <div className="flex justify-between items-center px-1">
        <h3 className="text-sm font-black text-gray-700 dark:text-slate-300">السنوات المالية</h3>
        <Button onClick={handleAddNew} size="sm" leftIcon={<Plus size={12} />}>سنة جديدة</Button>
      </div>

      <div className="space-y-2">
        {years?.map((year: any) => (
          <MicroListItem
            key={year.id}
            icon={year.is_closed ? Lock : Calendar}
            iconColorClass={year.is_closed ? "text-gray-400" : "text-purple-500"}
            title={`السنة المالية ${year.name}`}
            subtitle={`${year.start_date} → ${year.end_date}`}
            tags={[{ label: year.is_closed ? 'مغلقة' : 'نشطة', color: year.is_closed ? 'slate' : 'emerald' }]}
            onClick={() => !year.is_closed && handleEdit(year)}
            actions={!year.is_closed && (
              <button
                onClick={(e) => { e.stopPropagation(); handleCloseClick(year.id); }}
                className="p-1.5 text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg transition-colors"
                title="إغلاق السنة"
              >
                <ShieldAlert size={14} />
              </button>
            )}
          />
        ))}
      </div>

      <FiscalYearModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        isSaving={isAdding || isUpdating}
        initialData={editingYear}
      />

      <Modal
        isOpen={!!closingYearId}
        onClose={() => setClosingYearId(null)}
        icon={ShieldAlert}
        title="إغلاق السنة المالية"
        description="هذه العملية نهائية ولا يمكن التراجع عنها. سيتم ترحيل الأرصدة وإغلاق حسابات الإيرادات والمصروفات."
        footer={
          <div className="flex gap-2 w-full">
            <Button variant="outline" onClick={() => setClosingYearId(null)} className="flex-1">إلغاء</Button>
            <Button onClick={confirmClose} className="flex-1 bg-rose-600 hover:bg-rose-700 text-white">تأكيد الإغلاق</Button>
          </div>
        }
      >
        <div className="space-y-4 p-1">
          <div className="bg-rose-50 border border-rose-200 rounded-lg p-3 text-xs text-rose-800">
            <p className="font-bold mb-1">تنبيه هام:</p>
            <p>سيتم إنشاء قيود إقفال آلية لجميع حسابات المصروفات والإيرادات، وسيتم ترحيل صافي الربح/الخسارة إلى حساب الأرباح المحتجزة المختار أدناه.</p>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-700">حساب الأرباح المحتجزة (Retained Earnings)</label>
            <select
              value={selectedAccountId}
              onChange={(e) => setSelectedAccountId(e.target.value)}
              className="w-full p-2 rounded-lg border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:ring-2 focus:ring-rose-500/20 outline-none"
              dir="ltr"
            >
              <option value="">اختر الحساب...</option>
              {equityAccounts.map(acc => (
                <option key={acc.id} value={acc.id}>
                  {acc.code} - {acc.name}
                </option>
              ))}
            </select>
            {closeError && <p className="text-xs text-rose-600 font-bold">{closeError}</p>}
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default FiscalYearManager;
