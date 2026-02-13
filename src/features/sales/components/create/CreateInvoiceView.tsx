
import React, { useState } from 'react';
import { useSalesStore } from '../../store';
import { useCreateInvoice, useNextInvoiceNumber } from '../../hooks';
import { useCompany } from '../../../settings/hooks';
import InvoiceHeader from './InvoiceHeader';
import InvoiceMeta from './InvoiceMeta';
import InteractiveInvoiceTable from './InteractiveInvoiceTable';
import InvoiceTotals from './InvoiceTotals';
import InvoiceActions from './InvoiceActions';
import PrintableInvoice from '../PrintableInvoice';
import { InvoiceStatus } from '../../types';

interface CreateInvoiceViewProps {
  onSuccess: () => void;
}

const CreateInvoiceView: React.FC<CreateInvoiceViewProps> = ({ onSuccess }) => {
  const { data: company } = useCompany();
  const { data: nextInvoiceNumber } = useNextInvoiceNumber();
  const { items, selectedCustomer, summary, resetCart } = useSalesStore();
  const { mutate: createInvoice, isPending } = useCreateInvoice();
  // Removed require, use dynamic import inside useEffect if really needed, or top level. 
  // Actually partiesApi is used in useEffect via import(), so this require line is redundant/wrong.

  // Initialize General Customer
  React.useEffect(() => {
    if (!company || selectedCustomer) return;
    import('../../../parties/api').then(({ partiesApi }) => {
      partiesApi.getGeneralCustomer(company.id).then((generalCustomer: any) => {
        if (generalCustomer) {
          useSalesStore.getState().setCustomer({
            id: generalCustomer.id,
            name: generalCustomer.name_ar,
            phone: generalCustomer.phone || undefined
          });
        }
      });
    });
  }, [company?.id]); // Only auto-select once when company is available


  const [isPrinting, setIsPrinting] = useState(false);

  const handleSave = (status: InvoiceStatus) => {
    const validItems = items.filter(item => item.productId && item.name && item.quantity > 0);
    if (validItems.length === 0) return;

    createInvoice({
      party_id: selectedCustomer?.id || null,
      invoice_type: 'sale',
      items: validItems.map(item => ({
        productId: item.productId,
        name: item.name,
        sku: item.sku,
        quantity: item.quantity,
        unitPrice: item.price,
        taxRate: 15,
      })),
      discount_amount: summary.discountAmount,
      status: status,
    }, {
      onSuccess: () => {
        resetCart();
        onSuccess();
      },
    });
  };

  const handlePrint = () => {
    setIsPrinting(true);
    setTimeout(() => {
      window.print();
      setIsPrinting(false);
    }, 100);
  };

  const invoiceForPrint = {
    company: company,
    invoice_number: nextInvoiceNumber || '...',
    issue_date: new Date().toISOString().split('T')[0],
    party_name: selectedCustomer?.name || 'عميل نقدي',
    items: items.filter(i => i.name),
    total_amount: summary.totalAmount,
  };

  return (
    <>
      <div className="max-w-full mx-auto space-y-3 animate-in fade-in duration-500 pt-2 pb-24">
        <div className="bg-white dark:bg-slate-900 border-2 border-gray-100 dark:border-slate-800 shadow-2xl rounded-none flex flex-col overflow-hidden">
          {company && <InvoiceHeader company={company} />}
          <InvoiceMeta invoiceNumber={nextInvoiceNumber} />
          <InteractiveInvoiceTable />
          <InvoiceTotals />
        </div>

        <div className="flex justify-end">
          <InvoiceActions onSave={handleSave} onPrint={handlePrint} isSaving={isPending} />
        </div>
      </div>

      {isPrinting && <PrintableInvoice invoice={invoiceForPrint} />}
    </>
  );
};

export default CreateInvoiceView;
