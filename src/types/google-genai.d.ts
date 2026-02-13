declare module '@google/genai' {
    export class GoogleGenAI {
        constructor(options: { apiKey: string });
        models: {
            generateContent(options: any): Promise<any>;
        };
    }
    export const Type: any;
    export default any;
}
