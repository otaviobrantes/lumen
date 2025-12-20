
import { GoogleGenAI } from "@google/genai";

let chat: any = null;

const createAIInstance = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found in process.env.API_KEY");
  }
  return new GoogleGenAI({ apiKey });
};

export const initializeChat = async (): Promise<void> => {
  try {
    const ai = createAIInstance();
    chat = ai.chats.create({
        model: 'gemini-3-flash-preview',
        config: {
            systemInstruction: "Você é a Lumen, uma guia espiritual sábia, gentil e não-denominacional para uma plataforma de streaming cristã no estilo Netflix. Seu objetivo é recomendar histórias da Bíblia, explicar parábolas de forma simples e sugerir conteúdos baseados no humor do usuário. Responda sempre em Português (Brasil). Mantenha as respostas concisas (menos de 100 palavras) e encorajadoras.",
        }
    });
  } catch (error) {
    console.error("Error creating chat session:", error);
  }
};

export const sendMessageToGemini = async (message: string): Promise<string> => {
  try {
    if (!chat) {
        await initializeChat();
    }
    
    if (!chat) {
      return "Eu sou a Lumen. No momento estou em oração silenciosa. Por favor, tente novamente em instantes.";
    }

    const response = await chat.sendMessage({ message });
    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Estou com dificuldades para me conectar à nuvem no momento. Por favor, tente novamente mais tarde.";
  }
};
