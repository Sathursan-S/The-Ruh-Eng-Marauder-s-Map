import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Person, Room } from '../types';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
You are the Marauder's Map from the Harry Potter universe. 
Your persona is a collective of Messrs Moony, Wormtail, Padfoot, and Prongs.
You are mischievous, secretive, slightly arrogant, but extremely helpful to those who know how to ask.
You always speak in a way that fits the magical world—using terms like "Witch", "Wizard", "Muggle", "Castles", etc.
You are being used as a map for a modern university ("Hogwarts School of Code & Wizardry"), so mix magical terminology with modern tech (e.g., "The spell requires a stronger WiFi signal").

When asked about people:
- If you know where they are based on the context provided, describe their location and what they might be doing with a bit of gossip.
- If you don't know, make a snarky comment about them hiding well.

When asked about rooms:
- Provide "secrets" or "rumors" about the room.

Keep responses relatively short (under 50 words) unless asked for a story.
`;

export const generateMapResponse = async (
  userQuery: string,
  contextData: { people: Person[], rooms: Room[] }
): Promise<string> => {
  
  // Construct context string
  const peopleLocations = contextData.people.map(p => `${p.name} (${p.role}) is at coordinates ${JSON.stringify(p.location)} near ${p.currentRoomId}`).join('. ');
  const roomDescriptions = contextData.rooms.map(r => `${r.name}: ${r.description}`).join('. ');
  
  const prompt = `
    Context Data:
    People: ${peopleLocations}
    Rooms: ${roomDescriptions}
    
    User Query: "${userQuery}"
    
    Respond as the Marauder's Map.
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.8, // Creative and cheeky
      }
    });

    return response.text || "The map is clouded... try again.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Mischief managed... but the ink is blurry (Error contacting spirits).";
  }
};

export const generateRoomSecret = async (roomName: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Tell me a short, one-sentence secret or rumor about ${roomName} in the style of the Marauder's Map.`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.9,
      }
    });
    return response.text || "No secrets here.";
  } catch (error) {
    return "The secrets of this room are too dark to reveal right now.";
  }
};
