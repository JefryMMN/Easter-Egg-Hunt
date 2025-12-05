import { GoogleGenAI, Type } from "@google/genai";
import { Position } from '../types';

export const generateClue = async (
  seedDate: string,
  eggPos: Position,
  mapWidth: number,
  mapHeight: number
): Promise<string> => {
  // Determine general direction relative to map center
  let direction = "";
  if (eggPos.y < mapHeight / 3) direction += "North";
  if (eggPos.y > (mapHeight * 2) / 3) direction += "South";
  if (eggPos.x < mapWidth / 3) direction += "West";
  if (eggPos.x > (mapWidth * 2) / 3) direction += "East";
  if (direction === "") direction = "Central";

  // Functional Fallback: If no API key, give a basic directional hint so gameplay is still supported
  if (!process.env.API_KEY) {
    return `Offline sensors detect a faint signal resonance from the ${direction} sector.`;
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
    You are the "Gregorious System", an ancient Macintosh operating system spirit from the 1980s.
    Today is ${seedDate}. The secret egg is hidden in the ${direction} part of the winter forest.
    Generate a short, cryptic, poetic, one-sentence clue about the egg's location.
    Use metaphors related to snow, cold, pine trees, or vintage computing.
    Do not explicitly state the direction.
    Tone: Nostalgic, mysterious, slightly mechanical.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        maxOutputTokens: 60,
        temperature: 0.8,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            clue: { type: Type.STRING }
          }
        }
      }
    });

    // Handle potential JSON parsing if the model follows schema strictly
    const text = response.text;
    if (text) {
       try {
         const json = JSON.parse(text);
         return json.clue;
       } catch (e) {
         return text; // Fallback if raw text
       }
    }
    return "Winter whispers to those who listen closely...";
  } catch (error) {
    console.error("Gemini API Error:", error);
    // Fallback to the offline hint if the API call fails
    return `Connection lost. Backup sensors indicate the target is in the ${direction} sector.`;
  }
};