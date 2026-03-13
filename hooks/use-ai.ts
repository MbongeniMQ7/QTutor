'use client';

import { GoogleGenAI, GenerateContentResponse, Modality, Type } from "@google/genai";
import { useState } from "react";

const API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY;

export function useAI() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getAI = () => {
    if (!API_KEY) throw new Error("Gemini API key is missing");
    return new GoogleGenAI({ apiKey: API_KEY });
  };

  const chat = async (message: string, history: { role: "user" | "model"; parts: { text: string }[] }[] = []) => {
    setLoading(true);
    setError(null);
    try {
      const ai = getAI();
      const chatSession = ai.chats.create({
        model: "gemini-3.1-pro-preview",
        history: history,
        config: {
          maxOutputTokens: 2000,
        },
      });
      const result = await chatSession.sendMessage({ message });
      return result.text;
    } catch (err: any) {
      setError(err.message);
      console.error("AI Chat Error:", err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const generateImage = async (prompt: string) => {
    setLoading(true);
    setError(null);
    try {
      const ai = getAI();
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-image-preview',
        contents: {
          parts: [{ text: prompt }],
        },
        config: {
          imageConfig: {
            aspectRatio: "1:1",
            imageSize: "1K"
          },
        },
      });

      if (!response.candidates?.[0]?.content?.parts) return null;
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
      return null;
    } catch (err: any) {
      setError(err.message);
      console.error("AI Image Error:", err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const analyzeCode = async (code: string) => {
    setLoading(true);
    setError(null);
    try {
      const ai = getAI();
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: `Analyze the following code and provide constructive feedback for a student. Focus on correctness, style, and efficiency.
        
        Code:
        ${code}`,
        config: {
          systemInstruction: "You are an expert programming tutor. Be encouraging but thorough.",
        },
      });
      return response.text;
    } catch (err: any) {
      setError(err.message);
      console.error("AI Analysis Error:", err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { chat, generateImage, analyzeCode, loading, error };
}
