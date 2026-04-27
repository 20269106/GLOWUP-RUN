import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface CosmeticProduct {
  name: string;
  brand: string;
  reason: string;
  priceRange: string;
}

export async function getCosmeticRecommendations(season: string, skinType: string): Promise<CosmeticProduct[]> {
  const prompt = `Based on the user's personal color profile "${season}" and skin type "${skinType}", recommend 5 actual Korean cosmetic products (K-Beauty) that are currently available for purchase. For each product, provide the brand name, product name, the reason for recommendation (specifically mentioning how it fits the skin type and color profile), and a typical price range in KRW.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: "You are a professional Korean beauty consultant. Provide recommendations in Korean.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  brand: { type: Type.STRING },
                  name: { type: Type.STRING },
                  reason: { type: Type.STRING },
                  priceRange: { type: Type.STRING },
                },
                required: ["brand", "name", "reason", "priceRange"],
              },
            },
          },
          required: ["recommendations"],
        },
      },
    });

    const result = JSON.parse(response.text || "{}");
    return result.recommendations || [];
  } catch (error) {
    console.error("Gemini API Error:", error);
    return [];
  }
}
