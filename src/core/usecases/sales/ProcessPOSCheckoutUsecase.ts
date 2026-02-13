
import { salesService } from '../../../features/sales/service';
import { CreateInvoiceDTO } from '../../../features/sales/types';

/**
 * Usecase: معالجة عملية البيع الكاملة من نقطة البيع
 * تم تبسيط التنسيق هنا لأن قاعدة البيانات (SQL Trigger) أصبحت هي المسؤول عن
 * ضمان التزامن بين الفاتورة، المخزن، والقيد المحاسبي.
 */
export class ProcessPOSCheckoutUsecase {
  static async execute(data: CreateInvoiceDTO, companyId: string, userId: string) {
    console.log("[Neural Core] Initiating Unified POS Checkout Flow...");

    // إنشاء الفاتورة بحالة 'posted'
    // قاعدة البيانات (SQL Trigger) ستتولى تلقائياً:
    // - خصم الكميات من المستودع الرئيسي
    // - إنشاء القيد المحاسبي المزدوج (من ح/العميل إلى ح/المبيعات والضريبة)
    // - تحديث رصيد العميل أو الصندوق
    const invoice = await salesService.processNewSale(companyId, userId, {
      ...data,
      status: 'posted' // الترحيل الفوري لضمان تحديث الأرصدة
    });

    console.log("[Neural Core] Checkout Process Delegated to DB Engine Successfully.");
    return invoice;
  }
}
