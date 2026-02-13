
import { accountingService } from '../../../features/accounting/services/index';

export type OperationType = 'sale_invoice' | 'purchase_invoice' | 'receipt_bond' | 'payment_bond' | 'expense';
export type PaymentMethod = 'cash' | 'card' | 'credit';

interface FinancialOperation {
  type: OperationType;
  date: string;
  amount: number;
  taxAmount: number;
  referenceId: string;
  referenceNumber: string;
  partyName: string;
  description?: string;
  paymentMethod?: PaymentMethod;
  costCenterId?: string | null;
}

/**
 * محرك الربط المالي الذكي لنظام الزهراء
 * مخصص لتوحيد المعالجة المالية للفواتير والسندات والمصاريف
 */
export class AutoFinancialLinker {
  static async linkOperation(op: FinancialOperation, companyId: string, userId: string) {
    console.debug(`[Neural Link] Routing financial operation: ${op.type} (${op.paymentMethod || 'credit'})`);

    if (op.type === 'expense' || op.type === 'receipt_bond' || op.type === 'payment_bond' || op.type === 'sale_invoice' || op.type === 'purchase_invoice') {
      const systemAccounts = {
        cash: '1111',
        bank: '1112',
        receivables: '1121',
        inventory: '1131',
        payables: '2111',
        sales: '4110',
        purchases: '5110',
        vat: '2130',
        expenses: '5290'
      };

      const lines: any[] = [];
      const findId = async (code: string) => {
        const acc = await (accountingService as any).findAccountByCode(companyId, code);
        if (!acc) {
          console.warn(`System account (code: ${code}) not found. Skipping automation line.`);
          return null;
        }
        return acc.id;
      };

      if (op.type === 'expense') {
        const expId = await findId(systemAccounts.expenses);
        const cashId = await findId(systemAccounts.cash);
        const vatId = await findId(systemAccounts.vat);

        if (expId && cashId) {
          const tax = op.taxAmount || 0;
          const net = op.amount - tax;

          // Expense Line (Net)
          lines.push({
            account_id: expId,
            debit: net,
            credit: 0,
            description: op.description || 'مصروفات',
            cost_center_id: op.costCenterId
          });

          // VAT Line (Tax)
          if (tax > 0 && vatId) {
            lines.push({
              account_id: vatId,
              debit: tax,
              credit: 0,
              description: `ضريبة مدخلات - ${op.description}`
            });
          }

          // Cash/Bank Line (Total)
          lines.push({
            account_id: cashId,
            debit: 0,
            credit: op.amount,
            description: 'صرف مالي'
          });
        }
      }
      else if (op.type === 'sale_invoice') {
        // Determine debit account based on payment method
        let debitAccountCode = systemAccounts.receivables;
        if (op.paymentMethod === 'cash') debitAccountCode = systemAccounts.cash;
        if (op.paymentMethod === 'card') debitAccountCode = systemAccounts.bank;

        const debitId = await findId(debitAccountCode);
        const salesId = await findId(systemAccounts.sales);
        const vatId = await findId(systemAccounts.vat);

        if (salesId && debitId) {
          const tax = op.taxAmount || 0;
          const net = op.amount - tax;

          // Debit Side (Cash/Bank/AR)
          lines.push({
            account_id: debitId,
            debit: op.amount,
            credit: 0,
            description: `فاتورة مبيعات رقم ${op.referenceNumber} - ${op.partyName}`
          });

          // Sales Revenue (Credit)
          lines.push({
            account_id: salesId,
            debit: 0,
            credit: net,
            description: `صافي مبيعات الفاتورة ${op.referenceNumber}`
          });

          // VAT (Credit)
          if (tax > 0 && vatId) {
            lines.push({
              account_id: vatId,
              debit: 0,
              credit: tax,
              description: `ضريبة مبيعات الفاتورة ${op.referenceNumber}`
            });
          }
        }
      }
      else if (op.type === 'purchase_invoice') {
        // Determine credit account based on payment method
        let creditAccountCode = systemAccounts.payables;
        if (op.paymentMethod === 'cash') creditAccountCode = systemAccounts.cash;
        if (op.paymentMethod === 'card') creditAccountCode = systemAccounts.bank;

        const creditId = await findId(creditAccountCode);
        const inventoryId = await findId(systemAccounts.inventory);
        const vatId = await findId(systemAccounts.vat);

        if (inventoryId && creditId) {
          const tax = op.taxAmount || 0;
          const net = op.amount - tax;

          // Inventory Asset (Debit)
          lines.push({
            account_id: inventoryId,
            debit: net,
            credit: 0,
            description: `فاتورة مشتريات رقم ${op.referenceNumber} - ${op.partyName}`
          });

          // VAT (Debit)
          if (tax > 0 && vatId) {
            lines.push({
              account_id: vatId,
              debit: tax,
              credit: 0,
              description: `ضريبة مشتريات الفاتورة ${op.referenceNumber}`
            });
          }

          // Credit Side (Cash/Bank/AP)
          lines.push({
            account_id: creditId,
            debit: 0,
            credit: op.amount,
            description: `استحقاق فاتورة مشتريات ${op.referenceNumber}`
          });
        }
      }
      else if (op.type === 'receipt_bond') {
        const cashId = await findId(systemAccounts.cash);
        const arId = await findId(systemAccounts.receivables);

        if (cashId && arId) {
          lines.push({ account_id: cashId, debit: op.amount, credit: 0, description: `قبض نقدي سند رقم ${op.referenceNumber}` });
          lines.push({ account_id: arId, debit: 0, credit: op.amount, description: `سداد عميل - ${op.partyName}` });
        }
      }
      else if (op.type === 'payment_bond') {
        const cashId = await findId(systemAccounts.cash);
        const apId = await findId(systemAccounts.payables);

        if (cashId && apId) {
          lines.push({ account_id: apId, debit: op.amount, credit: 0, description: `صرف لمورد - ${op.partyName}` });
          lines.push({ account_id: cashId, debit: 0, credit: op.amount, description: `صرف نقدي سند رقم ${op.referenceNumber}` });
        }
      }

      if (lines.length >= 2) {
        return await accountingService.createJournal({
          date: op.date,
          description: op.description || `قيد آلي: ${op.type} (${op.referenceNumber})`,
          reference_type: op.type,
          lines: lines
        }, companyId, userId);
      }
    }
  }
}
