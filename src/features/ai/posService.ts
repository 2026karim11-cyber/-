import { CartItem } from "../sales/types";

export const aiPosService = {
  /**
   * تقديم توصيات "قطع مكملة" بناءً على محتوى سلة التسوق
   */
  getComplementaryParts: async (cartItems: CartItem[]): Promise<string[]> => {
    if (cartItems.length === 0) return [];

    try {
      // Dynamic import to prevent Vite 504 Optimization errors from crashing the whole page
      const { GoogleGenerativeAI } = await import("@google/generative-ai");
      const genAI = new GoogleGenerativeAI(process.env.API_KEY || '');
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const itemNames = cartItems.map(i => i.name).join(", ");

      const prompt = `العميل يشتري الآن: [${itemNames}]. اقترح 3 أسماء قطع غيار أخرى ترتبط ميكانيكياً بهذه القطع وغالباً ما تُباع معها. رد بأسماء القطع فقط مفصولة بفاصلة.`;

      const result = await model.generateContent({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.3,
        }
      });

      const response = result.response;

      const text = response.text() || "";
      return text.split(',').map((s: string) => s.trim()).filter((s: string) => s.length > 0);
    } catch (error: any) {
      console.error("AI Recommendation Error:", error);

      if (error.message?.includes("Requested entity was not found")) {
        if ((window as any).aistudio && (window as any).aistudio.openSelectKey) {
          await (window as any).aistudio.openSelectKey();
        }
      }

      return [];
    }
  }
};
