
import React, { useState, useMemo, useCallback } from 'react';
import { ShoppingCart, Plus, RefreshCw, Wallet, History, BarChart3, Sparkles, Package } from 'lucide-react';
import PurchaseStats from '../components/PurchaseStats';
import PurchasesTable from '../components/PurchasesTable';
import CreatePurchaseModal from '../components/CreatePurchaseModal';
import PurchaseDetailsModal from '../components/PurchaseDetailsModal';
import CreatePaymentModal from '../components/CreatePaymentModal';
import PurchasesAnalytics from '../components/Analytics/PurchasesAnalytics';
import SupplyHistoryTable from '../components/SupplyHistoryTable';
import { usePurchases, useSupplyHistory } from '../hooks';
import MicroHeader from '../../../ui/base/MicroHeader';
import { useTranslation } from '../../../lib/hooks/useTranslation';
import SmartImportView from '../../smart-import/components/SmartImportView';
import { usePurchaseStore } from '../store';

const PurchasesPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'create' | 'list' | 'returns' | 'analytics' | 'smart_import' | 'supply_history'>('supply_history');
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [viewInvoiceId, setViewInvoiceId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const { t } = useTranslation();

  const { data: allPurchases, isLoading } = usePurchases();
  const { data: supplyHistory, isLoading: isHistoryLoading } = useSupplyHistory();

  const { bulkLoadItems, setMetadata, setSupplier } = usePurchaseStore();

  const TABS = [
    { id: 'supply_history', label: 'سجل التوريد', icon: Package },
    { id: 'create', label: t('new_invoice'), icon: Plus },
    { id: 'smart_import', label: 'استيراد ذكي (AI)', icon: Sparkles },
    { id: 'returns', label: t('supplier_returns'), icon: RefreshCw },
    { id: 'analytics', label: t('financial_analytics'), icon: BarChart3 }
  ];

  /**
   * معالجة البيانات القادمة من نظام الاستيراد الذكي (AI)
   * نستخدم bulkLoadItems لضمان نقل البيانات بشكل كتلي وآمن
   */
  const handleSmartImportConfirm = useCallback((data: { items: any[], supplierName?: string, currency?: string }) => {
    const { items, supplierName, currency } = data;

    // 1. تحميل كافة الأصناف بشكل كتلي (Atomic)
    bulkLoadItems(items);

    // 2. تعيين المورد المكتشف (كجهة افتراضية للمراجعة)
    if (supplierName) {
      setSupplier({ id: 'ai_detected', name: supplierName });
    }

    // 3. تعيين العملة المكتشفة
    if (currency) {
      setMetadata('currency', currency);
    }

    // 4. الانتقال لتبويب الإنشاء للمراجعة والاعتماد النهائي
    setActiveTab('create');
  }, [bulkLoadItems, setSupplier, setMetadata]);

  const headerActions = (
    <div className="flex gap-1.5">
      <button onClick={() => setIsPaymentModalOpen(true)} className="flex items-center gap-2 px-3 py-1.5 bg-purple-600 text-white rounded-lg active:scale-95 shadow-lg shadow-purple-500/20 text-[10px] font-black uppercase tracking-widest">
        <Wallet size={14} />
        سند صرف
      </button>
    </div>
  );

  const filteredData = useMemo(() => {
    if (!allPurchases) return [];
    return allPurchases.filter((item: any) => {
      if (activeTab === 'returns' && item.type !== 'return_purchase') return false;
      // List case was removed
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        return (item.invoice_number || '').toLowerCase().includes(term) || (item.parties?.name || '').toLowerCase().includes(term);
      }
      return true;
    });
  }, [allPurchases, searchTerm, activeTab]);

  const renderContent = () => {
    switch (activeTab) {
      case 'create':
        return <CreatePurchaseModal onSuccess={() => setActiveTab('supply_history')} />;
      case 'smart_import':
        return <SmartImportView mode="invoice" onConfirm={handleSmartImportConfirm} />;
      case 'returns':
        return <PurchasesTable data={filteredData} isLoading={isLoading} onView={setViewInvoiceId} />;
      case 'supply_history':
        return <SupplyHistoryTable data={supplyHistory || []} isLoading={isHistoryLoading} />;
      case 'analytics':
        return <PurchasesAnalytics />;
      default:
        // Fallback or specific handling if needed, though activeTab should match cases
        return null;
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-slate-950 font-cairo">
      <MicroHeader
        title={t('purchasing_and_supply')}
        icon={ShoppingCart}
        iconColor="text-blue-600"
        actions={headerActions}
        tabs={TABS}
        activeTab={activeTab}
        onTabChange={(id) => setActiveTab(id as any)}
        searchPlaceholder={t('search_by_invoice_or_supplier')}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
      />

      <div className="flex-1 overflow-y-auto px-2 pt-0 pb-16 custom-scrollbar">
        <div className="max-w-full mx-auto space-y-3 pt-2 h-full">
          {activeTab !== 'analytics' && activeTab !== 'create' && activeTab !== 'smart_import' && <PurchaseStats />}
          <div className="animate-in fade-in slide-in-from-bottom-1 h-full">
            {renderContent()}
          </div>
        </div>
      </div>

      <PurchaseDetailsModal invoiceId={viewInvoiceId} onClose={() => setViewInvoiceId(null)} />
      <CreatePaymentModal isOpen={isPaymentModalOpen} onClose={() => setIsPaymentModalOpen(false)} />
    </div>
  );
};

export default PurchasesPage;
