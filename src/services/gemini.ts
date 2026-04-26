import { GoogleGenAI } from "@google/genai";
import { Song } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getRecommendations(history: Song[], availableSongs: Song[]): Promise<Song[]> {
  if (history.length === 0) return availableSongs.slice(0, 5);

  const historyTitles = history.map(s => `${s.title} by ${s.artist} (Genre: ${s.genre})`).join(', ');
  const availableTitles = availableSongs.map(s => s.id);

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `User listen history: ${historyTitles}. 
      From the following track IDs: ${availableTitles.join(', ')}, 
      recommend exactly 5 tracks that the user might like. 
      Return ONLY a comma-separated list of IDs.`,
    });

    const recommendedIds = (response.text || '').split(',').map(id => id.trim());
    return availableSongs.filter(s => recommendedIds.includes(s.id));
  } catch (error) {
    console.error('Error getting recommendations from Gemini:', error);
    return availableSongs.slice(0, 5);
  }
}
