import { GoogleGenAI } from "@google/genai";

// Fix: Initialize GoogleGenAI directly using process.env.API_KEY as per guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

let chat: any = null;

export const initializeChat = async (): Promise<void> => {
  // Fix: Check process.env.API_KEY directly instead of a local variable
  if (!process.env.API_KEY) return;
  
  try {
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
  // Fix: Use process.env.API_KEY directly for availability check
  if (!process.env.API_KEY) return "Eu sou a Lumen. Por favor, configure sua chave de API para conversar comigo sobre a Bíblia.";
  
  if (!chat) {
      await initializeChat();
  }

  try {
    // Fix: Access .text property directly (not as a method) from the response
    const response = await chat.sendMessage({ message });
    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Estou com dificuldades para me conectar à nuvem no momento. Por favor, tente novamente mais tarde.";
  }
};