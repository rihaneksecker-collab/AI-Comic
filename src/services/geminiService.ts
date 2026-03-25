import { GoogleGenAI, Type } from "@google/genai";
import { ComicPanel } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateComicScript(prompt: string, style: string): Promise<{ title: string, panels: { description: string, dialogue: string }[] }> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `You are a comic book writer. Create a 4-panel comic script based on this idea: "${prompt}". The art style should be: "${style}".
    Return a JSON object with a "title" (in Chinese) and a "panels" array of 4 items. Each panel must have:
    - "description": A detailed visual description of the scene for an AI image generator (in English). Include the art style in the description.
    - "dialogue": The dialogue or narration text for the panel (in Chinese).`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "The title of the comic in Chinese" },
          panels: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                description: { type: Type.STRING, description: "Detailed visual description in English" },
                dialogue: { type: Type.STRING, description: "Dialogue or narration in Chinese" },
              },
              required: ["description", "dialogue"],
            },
          },
        },
        required: ["title", "panels"],
      },
    },
  });

  const jsonStr = response.text?.trim();
  if (!jsonStr) throw new Error("Failed to generate script");
  return JSON.parse(jsonStr);
}

export async function generateImage(prompt: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          text: prompt,
        },
      ],
    },
  });
  
  const candidates = response.candidates;
  if (!candidates || candidates.length === 0) {
    throw new Error("No image candidates returned");
  }

  const parts = candidates[0].content?.parts;
  if (!parts) {
    throw new Error("No parts in the image response");
  }

  for (const part of parts) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  
  throw new Error("Failed to extract image data from response");
}
