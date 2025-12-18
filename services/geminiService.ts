
import { GoogleGenAI, Type } from "@google/genai";
import { Category, Video, UserPreferences, UserSettings } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Highly optimized search for fast response times.
 * Now incorporates parental blacklists, watch history, and user profile for a personalized experience.
 * Heavily optimized to avoid "Video Unavailable" results by targeting verified embed-friendly sources.
 */
export async function searchSafeVideos(
  query: string, 
  settings: UserSettings,
  isRecommendation: boolean = false
): Promise<Video[]> {
  const { preferences: prefs, blockedVideos, blockedKeywords, watchHistory, userProfile } = settings;
  
  try {
    const userName = userProfile?.name?.split(' ')[0] || 'Parent';
    const contextPrompt = isRecommendation 
      ? `PERSONALIZED RECOMMENDATION MODE for ${userName}. They have recently watched: ${watchHistory.slice(-5).join(', ')}. Find content similar in educational value but different enough to be fresh.`
      : `USER SEARCH QUERY: "${query}" (Requested by ${userName})`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `ACT AS A CHILD-SAFETY CONTENT CURATOR.
      TASK: FIND 6 HIGH-QUALITY, PUBLIC, EMBEDDABLE YOUTUBE VIDEOS for kids.
      
      ${contextPrompt}
      USER LANGUAGE: ${prefs.language}
      
      STRICT ANTI-UNAVAILABLE RULES:
      1. ONLY USE VIDEOS FROM THESE VERIFIED EMBED-FRIENDLY CHANNELS:
         - SciShow Kids, National Geographic Kids, PBS Kids, Sesame Street, Peekaboo Kidz, Dr. Binocs, Ted-Ed Kids, Mystery Doug, Crash Course Kids, StorylineOnline, Pinkfong, Cocomelon.
      2. SYNDICATION CHECK: Avoid videos from "Disney Junior" or "Nick Jr" unless you are 100% sure they are embeddable globally (often they are not). Prefer the channels listed above.
      3. AVOID: Music videos with commercial rights (VEVO), full movies, or restricted trailers.
      4. MUST be officially from the channel, not fan-reuploads.
      5. Ensure "allow embedding" is typically true for these channels.

      STRICT EXCLUSIONS (Parental Blacklist):
      - DO NOT return these Video IDs: ${blockedVideos.join(', ') || 'None'}
      - DO NOT return content related to these keywords: ${blockedKeywords.join(', ') || 'None'}
      
      Output JSON only.`,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        thinkingConfig: { thinkingBudget: 0 },
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING, description: "Exactly 11-char YouTube ID" },
              title: { type: Type.STRING },
              channelTitle: { type: Type.STRING },
              thumbnail: { type: Type.STRING, description: "https://i.ytimg.com/vi/[ID]/hqdefault.jpg" },
              description: { type: Type.STRING },
              category: { type: Type.STRING, enum: Object.values(Category) },
              duration: { type: Type.STRING },
              isCalm: { type: Type.BOOLEAN },
              educationalScore: { type: Type.INTEGER }
            },
            required: ["id", "title", "channelTitle", "thumbnail", "description", "category", "duration", "isCalm", "educationalScore"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    
    const results = JSON.parse(text);
    return Array.isArray(results) ? results.filter(v => v.id && v.id.length === 11) : [];
  } catch (error) {
    console.error("SafeTube AI Error:", error);
    return [];
  }
}
