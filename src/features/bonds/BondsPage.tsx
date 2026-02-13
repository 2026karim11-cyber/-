import React, { useState } from 'react';
import { FileText, Plus, Search, ArrowDownCircle, ArrowUpCircle, Printer, Download, User, Calendar, Hash } from 'lucide-react';
import { useBonds, useBondMutation } from './hooks';
import { BondType, Bond } from './types';
import MicroHeader from '../../ui/base/MicroHeader';
import MicroListItem from '../../ui/common/MicroListItem';
import Button from '../../ui/base/Button';
import CreateBondModal from './components/CreateBondModal';
import { formatCurrency } from '../../core/utils';
import { cn } from '../../core/utils';
import { useTranslation } from '../../lib/hooks/useTranslation';

const BondsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<BondType>('receipt');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const { t } = useTranslation();

  const { data: bonds, isLoading } = useBonds(activeTab);
  const { mutate: createBond, isPending: isCreating } = useBondMutation();

  const filteredBonds = bonds?.filter(b =>
    b.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (b.party_name || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const headerActions = (
    <Button
      onClick={() => setIsModalOpen(true)}
      variant={activeTab === 'receipt' ? 'success' : 'danger'}
      size="sm"
      leftIcon={<Plus size={14} />}
    >
      {activeTab === 'receipt' ? t('new_receipt_bond') : t('new_payment_bond')}
    </Button>
  );

  return (
    <div className="flex flex-col h-full bg-[#f8fafc] dark:bg-slate-950 font-cairo">
      <MicroHeader
        title={t('bonds_management')}
        icon={FileText}
        iconColor={activeTab === 'receipt' ? 'text-emerald-600' : 'text-rose-600'}
        actions={headerActions}
        tabs={[
          { id: 'receipt', label: t('receipt_bonds'), icon: ArrowDownCircle },
          { id: 'payment', label: t('payment_bonds'), icon: ArrowUpCircle }
        ]}
        activeTab={activeTab}
        onTabChange={(id) => setActiveTab(id as BondType)}
        searchPlaceholder={t('search_in_bonds')}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
      />

      <div className="flex-1 overflow-y-auto px-2 pt-2 pb-16 custom-scrollbar">
        <div className="lg:max-w-none mx-auto">
          {isLoading ? (
            <div className="p-20 text-center font-black text-[10px] text-gray-400 uppercase animate-pulse">Syncing Financial Records...</div>
          ) : (
            <div className="flex flex-col divide-y-0 gap-1 animate-in fade-in slide-in-from-bottom-2 duration-500">
              {filteredBonds?.map((bond) => (
                <MicroListItem
                  key={bond.id}
                  icon={bond.bond_type === 'receipt' ? ArrowDownCircle : ArrowUpCircle}
                  iconColorClass={bond.bond_type === 'receipt' ? "text-emerald-500" : "text-rose-500"}
                  title={bond.description}
                  subtitle={`${bond.party_name || 'حساب عام'} | المرجع: #${bond.bond_number}`}
                  tags={[
                    { label: bond.bond_date, color: 'slate' },
                    { label: bond.currency_code, color: 'blue' }
                  ]}
                  actions={
                    <div className="flex flex-col items-end gap-1">
                      <span dir="ltr" className={cn("text-xs font-black font-mono leading-none", bond.bond_type === 'receipt' ? "text-emerald-600" : "text-rose-600")}>
                        {bond.bond_type === 'receipt' ? '+' : '-'}{bond.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                      <button className="p-1 text-gray-300 hover:text-blue-500 transition-colors">
                        <Printer size={12} />
                      </button>
                    </div>
                  }
                />
              ))}
              {filteredBonds?.length === 0 && (
                <div className="p-20 text-center text-gray-300 font-black uppercase text-[10px] tracking-widest border-2 border-dashed dark:border-slate-800 mt-4">
                  No financial records detected for this period
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <CreateBondModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        type={activeTab}
        onSubmit={(data) => createBond(data, { onSuccess: () => setIsModalOpen(false) })}
        isSubmitting={isCreating}
      />
    </div>
  );
};

export default BondsPage;
