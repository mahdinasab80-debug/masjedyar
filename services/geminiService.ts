
import { GoogleGenAI, Type } from "@google/genai";
import { SubTask } from "../types";

// The return type is updated to reflect the actual schema returned by the model.
export const breakDownProgramWithAI = async (
  programTitle: string,
  programDescription: string
): Promise<{ title: string; description: string; estimatedDuration: string }[]> => {
  try {
    // Initialization with an object containing the apiKey.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `
      شما دستیار هوشمند مدیر یک مسجد هستید.
      برنامه یا مراسمی با عنوان "${programTitle}" و توضیحات "${programDescription}" در پیش است.
      لطفا این برنامه را به لیست دقیقی از وظایف کوچک و اجرایی برای داوطلبان و نمازگزاران بشکنید.
      وظایف باید عملی، کوتاه و مشخص باشند.
      خروجی باید یک آرایه JSON باشد.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              estimatedDuration: { type: Type.STRING }
            },
            required: ["title", "description", "estimatedDuration"]
          }
        }
      }
    });

    // response.text is a property, not a function.
    const text = response.text || "[]";
    return JSON.parse(text);
  } catch (error) {
    console.error("Error breaking down tasks:", error);
    return [];
  }
};

export const askReligiousAssistant = async (query: string, history: {role: string, parts: any[]}[] = []) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [...history, { role: 'user', parts: [{ text: query }] }],
      config: {
        systemInstruction: "شما 'امین' هستید، دستیار هوشمند مسجد. به سوالات نمازگزاران درباره احکام، اخلاق و برنامه‌های مسجد با لحنی مهربان و دقیق پاسخ می‌دهید. پاسخ‌ها باید کوتاه و کاربردی باشند."
      }
    });
    // Accessing response.text as a property.
    return response.text;
  } catch (error) {
    console.error("AI Assistant Error:", error);
    return "متاسفانه در حال حاضر قادر به پاسخگویی نیستم.";
  }
};

export const findNearbyMosques = async (lat: number, lng: number) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      // Maps grounding is specifically supported in Gemini 2.5 series models.
      model: "gemini-2.5-flash",
      contents: "مساجد نزدیک من را پیدا کن و آدرس دقیق آن‌ها را بده.",
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: { latitude: lat, longitude: lng }
          }
        }
      }
    });
    
    // groundingChunks should be extracted and returned to provide direct links to users.
    return {
      text: response.text,
      links: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
    };
  } catch (error) {
    console.error("Maps Grounding Error:", error);
    return null;
  }
};
