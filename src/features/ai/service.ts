
import { aiApi } from './api';
import { FinancialDataSnapshot, AIInsight } from './types';

export const aiService = {
  generateReportAnalysis: async (data: FinancialDataSnapshot): Promise<AIInsight> => {
    const prompt = `
      حلل الوضع المالي التالي للمنشأة:
      - الإيرادات: ${data.revenue}
      - المصروفات: ${data.expenses}
      - صافي الربح: ${data.netProfit}
      - عدد الأصناف المنتهية: ${data.lowStockItems}
      - أكبر المصروفات: ${data.topExpenses.map(e => `${e.name}: ${e.amount}`).join(', ')}
      
      المطلوب: إرجاع كائن JSON يحتوي على (title, analysis, recommendations[], severity).
    `;

    try {
      const result = await aiApi.analyzeFinancials(prompt);
      const parsed = JSON.parse(result || '{}');
      return {
        title: parsed.title || 'تحليل مالي آلي',
        analysis: parsed.analysis || 'جاري معالجة البيانات المالية...',
        recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations : [],
        severity: parsed.severity || 'info'
      };
    } catch (error) {
      console.error("AI Insights Parse Error:", error);
      return {
        title: 'التحقق المالي المباشر',
        analysis: 'فشل النظام في إنشاء تحليل مفصل حالياً، يرجى مراجعة التقارير اليدوية.',
        recommendations: [],
        severity: 'warning'
      };
    }
  }
};