import { GoogleGenAI, Type } from "@google/genai";
import { CalculationType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getNumberInsight = async (n: number | string, type: CalculationType): Promise<string> => {
  try {
    let topic = "";
    if (type === 'square') {
      const num = Number(n);
      topic = `${num} soni va uning kvadrati ${num * num}`;
    } else if (type === 'cube') {
      const num = Number(n);
      topic = `${num} soni va uning kubi ${num * num * num}`;
    } else {
      topic = `Matematik ifoda natijasi: ${n}`;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Matematikaga oid juda qisqa va qiziqarli fakt bering. Mavzu: ${topic}. Javobni faqat o'zbek tilida, bir yoki ikki jumla bilan bering.`,
    });
    return response.text || "Matematika olami juda qiziq!";
  } catch (error) {
    console.error("Gemini API error:", error);
    return "AI bilan bog'lanishda xatolik yuz berdi.";
  }
};

export const solveMathProblem = async (problem: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Siz professional matematik o'qituvchisiz. Quyidagi misolni o'zbek tilida, bosqichma-bosqich, juda tushunarli qilib yechib bering. Har bir qadamda qaysi formuladan foydalanilganini ko'rsating. Misol: ${problem}`,
      config: {
        thinkingConfig: { thinkingBudget: 4000 }
      }
    });
    return response.text || "Yechim topilmadi.";
  } catch (error) {
    return "Misolni yechishda xatolik yuz berdi. Iltimos, ifodani tekshirib ko'ring.";
  }
};

export const searchScientist = async (name: string): Promise<any> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Quyidagi olim haqida juda batafsil va tarixiy aniq ma'lumot bering: ${name}. Ma'lumotlar o'zbek tilida bo'lsin.
      Olimning hayoti, eng muhim asarlari va kashfiyotlari haqida yozing. 
      MUHIM: 'imagePrompt' maydoniga ushbu olimning realistik tarixiy portretini yaratish uchun inglizcha juda batafsil prompt yozing (masalan: 'A cinematic high-quality realistic portrait of Mirzo Ulugbek, the 15th-century Timurid astronomer and Sultan, wearing traditional royal robes, observatory background, 8k resolution').`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            period: { type: Type.STRING },
            discovery: { type: Type.STRING },
            formula: { type: Type.STRING },
            description: { type: Type.STRING },
            fullBiography: { type: Type.STRING },
            majorWorks: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING }
            },
            legacy: { type: Type.STRING },
            imagePrompt: { type: Type.STRING, description: "AI rasm generatsiyasi uchun inglizcha prompt" }
          },
          required: ["name", "period", "discovery", "formula", "description", "fullBiography", "majorWorks", "legacy", "imagePrompt"]
        }
      }
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Scientist search error:", error);
    throw error;
  }
};

export const generateScientistImage = async (prompt: string): Promise<string> => {
  try {
    const imageResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
          aspectRatio: "3:4"
        }
      }
    });

    for (const part of imageResponse.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("Rasm generatsiya qilinmadi");
  } catch (error) {
    console.error("Image generation error:", error);
    // Fallback if AI image fails
    return "https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=400";
  }
};