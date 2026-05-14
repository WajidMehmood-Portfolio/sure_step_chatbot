import { GoogleGenAI } from "@google/genai";
import { SYSTEM_PROMPT } from "../constants";

const apiKey = process.env.GEMINI_API_KEY;

export interface ChatMessage {
  role: "user" | "model";
  text: string;
}

export async function chatWithSureStep(history: ChatMessage[], message: string) {
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not defined");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  // Transform history to the format expected by the SDK
  const contents = history.map(msg => ({
    role: msg.role === "user" ? "user" : "model",
    parts: [{ text: msg.text }]
  }));

  // Add the current message
  contents.push({
    role: "user",
    parts: [{ text: message }]
  });

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: contents,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      temperature: 0.7,
    },
  });

  return response.text || "I'm sorry, I couldn't process that. Please try again.";
}
