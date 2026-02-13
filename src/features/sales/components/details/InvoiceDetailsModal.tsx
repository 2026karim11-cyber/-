
import React, { useState } from 'react';
import { X, FileText, Loader2, Download, Printer } from 'lucide-react';
import { useInvoiceDetails } from '../../hooks';
import Modal from '../../../../ui/base/Modal';
import { formatCurrency, formatNumberDisplay } from '../../../../core/utils';
import { exportToPDF } from '../../../../core/utils/pdfExporter';
import PrintableInvoice from '../PrintableInvoice';
import ZatcaQRCode from './ZatcaQRCode';
import { useCompany } from '../../../settings/hooks';

interface Props {
  invoiceId: string | null;
  onClose: () => void;
}

const InvoiceDetailsModal: React.FC<Props> = ({ invoiceId, onClose }) => {
  const { data: invoiceData, isLoading } = useInvoiceDetails(invoiceId);
  const invoice = invoiceData as any;
  const { data: company } = useCompany();
  const [isExporting, setIsExporting] = useState(false);

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      await exportToPDF('invoice-printable-content', `Invoice-${invoice?.invoice_number}`);
    } finally {
      setIsExporting(false);
    }
  };

  // Prepare full data for PrintableInvoice
  const fullInvoiceData = invoice && company ? {
    ...invoice,
    company,
    party_name: invoice.parties?.name,
    items: invoice.items?.map((i: any) => ({
      ...i,
      name: i.description,
      price: i.unit_price
    }))
  } : null;

  return (
    <Modal
      isOpen={!!invoiceId}
      onClose={onClose}
      size="full"
      icon={FileText}
      title={`تفاصيل الفاتورة #${invoice?.invoice_number || ''}`}
      description="عرض تفصيلي لعملية البيع المسجلة"
      footer={
        <div className="flex gap-2 w-full">
          <button onClick={onClose} className="flex-1 py-3 text-sm font-bold bg-gray-100 dark:bg-slate-800 rounded-lg uppercase tracking-widest text-gray-600 dark:text-slate-400">إغلاق</button>
          {fullInvoiceData && (
            <button
              onClick={handleExportPDF}
              disabled={isExporting}
              className="flex-[2] py-3 text-sm font-bold bg-blue-600 text-white rounded-lg uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg"
            >
              {isExporting ? <Loader2 className="animate-spin" size={18} /> : <Download size={18} />}
              تصدير PDF
            </button>
          )}
        </div>
      }
    >
      {isLoading ? (
        <div className="p-20 text-center flex justify-center"><Loader2 className="animate-spin text-blue-500" /></div>
      ) : invoice ? (
        <>
          <div className="p-4 space-y-4">
            <div className="grid grid-cols-4 gap-2 text-xs">
              <div className="p-2 bg-gray-50 dark:bg-slate-800 rounded-lg"><strong>العميل:</strong> {invoice.parties?.name || 'عميل نقدي'}</div>
              <div className="p-2 bg-gray-50 dark:bg-slate-800 rounded-lg"><strong>التاريخ:</strong> {invoice.issue_date}</div>
              <div className="p-2 bg-gray-50 dark:bg-slate-800 rounded-lg"><strong>الحالة:</strong> {invoice.status}</div>
              {invoice.status === 'posted' && (
                <div className="p-2 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 rounded-lg border border-amber-200 dark:border-amber-800/50 flex items-center justify-center font-black">
                  قراءة فقط (مرحل)
                </div>
              )}
            </div>
            <table className="w-full text-sm">
              <thead className="border-b-2 border-black dark:border-slate-700"><tr className="bg-gray-100 dark:bg-slate-800"><th className="p-2 font-bold">الصنف</th><th className="p-2 font-bold">الكمية</th><th className="p-2 font-bold">السعر</th><th className="p-2 font-bold">الإجمالي</th></tr></thead>
              <tbody>
                {invoice.items?.map((item: any) => (
                  <tr key={item.id} className="border-b dark:border-slate-800">
                    <td className="p-2 font-bold">{item.description}</td>
                    <td className="p-2 text-center">{formatNumberDisplay(item.quantity)}</td>
                    <td className="p-2 text-left font-mono">{formatCurrency(item.unit_price)}</td>
                    <td className="p-2 text-left font-bold font-mono">{formatCurrency(item.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex justify-between items-end pt-4">
              <div className="flex items-center gap-4">
                {invoice.status === 'posted' && (
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[8px] font-bold text-gray-400 uppercase">ZATCA QR Code</span>
                    <ZatcaQRCode invoiceId={invoice.id} size={80} />
                  </div>
                )}
              </div>
              <div className="w-64 space-y-2">
                <div className="flex justify-between font-bold"><span>المجموع:</span> <span dir="ltr" className="font-mono">{formatCurrency(invoice.subtotal)}</span></div>
                <div className="flex justify-between font-bold"><span>الضريبة:</span> <span dir="ltr" className="font-mono">{formatCurrency(invoice.tax_amount)}</span></div>
                <div className="flex justify-between text-lg font-black bg-blue-600 text-white p-2"><span>الإجمالي:</span> <span dir="ltr" className="font-mono">{formatCurrency(invoice.total_amount)}</span></div>
              </div>
            </div>
          </div>

          {/* Hidden Printable Area for PDF Generation */}
          <div className="absolute top-0 left-0 w-full z-[-1] opacity-0 pointer-events-none">
            {fullInvoiceData && <PrintableInvoice invoice={fullInvoiceData} />}
          </div>
        </>
      ) : null}
    </Modal>
  );
};

export default InvoiceDetailsModal;
