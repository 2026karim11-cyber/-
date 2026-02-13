import { GoogleGenAI } from "@google/genai";

const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve({
        inlineData: {
          data: base64String,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const documentAiService = {
  /**
   * تحليل المستند واستخراج كافة التفاصيل بما في ذلك المورد والشركة الصانعة
   */
  parseDocument: async (file: File, type: 'invoice' | 'inventory') => {
    try {
      const ai = new GoogleGenAI({ apiKey: (process.env.API_KEY || '') as string });
      const modelId = 'gemini-3-flash-preview';

      const filePart = await fileToGenerativePart(file);

      const systemInstruction = type === 'invoice'
        ? `You are an expert OCR and data entry system for auto parts. 
           Analyze this invoice and extract EVERY SINGLE ITEM in the table. 
           
           For each item, extract:
           - name: Description in Arabic.
           - partNumber: OEM or reference number.
           - brand: Manufacturer/Brand (e.g. Toyota, Denso, Bosch).
           - quantity: Number.
           - unitPrice: Price per unit.
           
           Also, identify the supplierName (اسم المورد).
           
           Return ONLY a JSON object:
           {
             "currency": "ISO Code",
             "supplierName": "Supplier Name",
             "items": [
                { "name": "...", "partNumber": "...", "brand": "...", "quantity": 0, "unitPrice": 0 }
             ]
           }`
        : `You are an inventory auditor. Extract EVERY product from this list.
           Include: name, partNumber, brand, stock_quantity, cost_price.
           Return ONLY a JSON object with "items" array.`;

      const response = await ai.models.generateContent({
        model: modelId,
        contents: {
          parts: [filePart, { text: "Extract all items, brands, and supplier info. Return valid JSON only." }]
        },
        config: {
          systemInstruction: systemInstruction,
          responseMimeType: "application/json",
          temperature: 0.1,
        }
      });

      const text = response.text || "{}";
      const result = JSON.parse(text);

      return {
        items: result.items || [],
        currency: result.currency || 'SAR',
        supplierName: result.supplierName || ''
      };

    } catch (error: any) {
      console.error("AI Parsing Error:", error);
      if (error.message?.includes("Requested entity was not found")) {
        if ((window as any).aistudio?.openSelectKey) await (window as any).aistudio.openSelectKey();
      }
      throw new Error("فشل في تحليل المستند. يرجى التأكد من وضوح الصورة.");
    }
  }
};