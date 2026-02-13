
import { journalsApi } from '../api/journalsApi';
import { JournalEntryFormData } from '../types/models';
import { PostTransactionUsecase } from '../../../core/usecases/accounting/PostTransactionUsecase';

export const journalService = {
  /**
   * إنشاء قيد محاسبي جديد باستخدام المحرك المركزي
   */
  createJournal: async (formData: JournalEntryFormData, companyId: string, userId: string) => {
    // نفوض الأمر للـ Usecase الذي يستخدم الـ RPC أو الـ API
    return await PostTransactionUsecase.execute(formData, companyId, userId);
  },

  /**
   * تنسيق البيانات القادمة من الـ API لتناسب العرض في الواجهة
   */
  formatJournalsForUI: async (companyId: string): Promise<any[]> => {
    const { data, error } = await journalsApi.fetchJournals(companyId);
    if (error) throw error;

    return (data as any[] || []).map(j => ({
      ...j,
      date: j.entry_date, // Mapping entry_date to date for UI compatibility
      total_amount: (j.lines || []).reduce((sum: number, l: any) => sum + (Number(l.debit_amount) || 0), 0)
    }));
  }
};
