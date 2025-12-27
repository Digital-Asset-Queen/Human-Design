
import { GoogleGenAI, Type, Chat, GenerateContentResponse } from "@google/genai";
import { UserFormData, HDReport, Agent } from "../types";
import { SYSTEM_INSTRUCTION_BASE } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateInitialReport = async (agent: Agent, userData: UserFormData): Promise<HDReport> => {
  const prompt = `จงวิเคราะห์ข้อมูลต่อไปนี้เพื่อสร้างรายงาน Human Design เบื้องต้น (JSON format):
  วันเกิด: ${userData.dob}
  เวลา: ${userData.tob}
  สถานที่: ${userData.province}, ${userData.country}
  ความสนใจ: ${userData.interests}
  
  กรุณาใช้ความรู้ด้าน Human Design และโหราศาสตร์สากลเพื่อประเมิน Energy Type และ Strategy ของผู้ใช้ (เช่น Generator, Projector, etc.) และเขียนคำแนะนำที่สอดคล้องกับความสนใจของเขาด้วย`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION_BASE.replace('{name}', agent.name).replace('{persona}', agent.persona),
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          energyType: { type: Type.STRING },
          energyDescription: { type: Type.STRING },
          strategy: { type: Type.STRING },
          strategyDescription: { type: Type.STRING },
          lifePurpose: { type: Type.STRING },
          purposeDescription: { type: Type.STRING },
          masteryAdvice: { type: Type.STRING },
        },
        required: ["energyType", "energyDescription", "strategy", "strategyDescription", "lifePurpose", "purposeDescription", "masteryAdvice"]
      }
    }
  });

  return JSON.parse(response.text || '{}');
};

export const getDeepDive = async (agent: Agent, report: HDReport, interests: string): Promise<string> => {
  const prompt = `ช่วยวิเคราะห์เจาะลึกศักยภาพในตัวฉันจากความสนใจเรื่อง ${interests} และข้อมูลประเภทพลังงาน ${report.energyType} ของฉันหน่อยจ๊ะ ขอคำแนะนำเชิงปฏิบัติ 3 ข้อ`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION_BASE.replace('{name}', agent.name).replace('{persona}', agent.persona) + ` ข้อมูลปัจจุบันของผู้ใช้: ${JSON.stringify(report)}`
    }
  });

  return response.text || '';
};

export const getSummary = async (agent: Agent, report: HDReport, interests: string): Promise<string> => {
  const prompt = `ขอสรุปสั้นๆ 5 ข้อสำหรับคนประเภท ${report.energyType} ที่สนใจ ${interests} เพื่อพกพาและนำไปใช้ในชีวิตประจำวันทันที`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION_BASE.replace('{name}', agent.name).replace('{persona}', agent.persona) + ` ข้อมูลปัจจุบันของผู้ใช้: ${JSON.stringify(report)}`
    }
  });

  return response.text || '';
};

export const createAgentChat = (agent: Agent, report: HDReport, interests: string): Chat => {
  return ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: SYSTEM_INSTRUCTION_BASE.replace('{name}', agent.name).replace('{persona}', agent.persona) + 
      ` ข้อมูลของผู้ใช้: Type คือ ${report.energyType}, Strategy คือ ${report.strategy}, สนใจเรื่อง ${interests}. 
      จงตอบคำถามอย่างเป็นกันเองเหมือนเป็นพี่เลี้ยงที่ปรึกษา (Mentor)`
    }
  });
};
