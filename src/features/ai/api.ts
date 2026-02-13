
import { GoogleGenAI } from "@google/genai";

export const aiApi = {
  analyzeFinancials: async (prompt: string) => {
    try {
      // استخدام Gemini 1.5 Flash لسرعة الاستجابة والموثوقية
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey || apiKey === 'PLACEHOLDER_API_KEY') {
        throw new Error("Gemini API Key is missing or invalid.");
      }
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: 'gemini-1.5-flash',
        contents: prompt,
        config: {
          systemInstruction: `أنت "المدقق المالي الذكي" لنظام الزهراء ERP. 
          مهمتك: اكتشاف الأخطاء المحاسبية، تحليل هوامش الربح، وتقديم نصائح لزيادة التدفق النقدي.
          رد دائماً بتنسيق JSON حصراً.`,
          responseMimeType: "application/json",
          temperature: 0.1, // دقة عالية جداً
          thinkingConfig: { thinkingBudget: 4000 } // تفعيل خاصية التفكير للمهام المالية
        }
      });
      return response.text;
    } catch (error: any) {
      console.error("Gemini AI API Error:", error);
      return null;
    }
  }
};
