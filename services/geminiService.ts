import { GoogleGenAI, Type } from "@google/genai";
import { Article } from "../types";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY; // Vite environment variable
const ai = new GoogleGenAI({ apiKey: apiKey || '' });

export const fetchNewsArticles = async (): Promise<Article[]> => {
  if (!apiKey) {
    console.warn("API Key not found, returning mock data for UI testing if necessary.");
    return [];
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "Generate 8 realistic, diverse, and interesting international news articles in the Georgian language. Topics should include technology, science, world politics, and culture. The content should be substantial (at least 3 paragraphs).",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            articles: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  summary: { type: Type.STRING },
                  content: { type: Type.STRING },
                  author: { type: Type.STRING },
                  category: { type: Type.STRING },
                  date: { type: Type.STRING },
                },
                required: ["id", "title", "summary", "content", "author", "category", "date"]
              }
            }
          }
        }
      }
    });

    if (response.text) {
      const parsed = JSON.parse(response.text);
      // Add image URLs deterministically based on ID so they don't change on re-renders unless ID changes
      return parsed.articles.map((article: any, index: number) => ({
        ...article,
        imageUrl: `https://picsum.photos/seed/${article.id}/800/600`
      }));
    }
    return [];
  } catch (error) {
    console.error("Error fetching news:", error);
    return [];
  }
};


export const summarizeArticle = async (text: string): Promise<string | null> => {
  if (!apiKey) {
    console.warn("API Key not found for summarization");
    return null;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Please summarize the following article into 3-5 concise bullet points in the Georgian language. Focus on the most important facts and takeaways.\n\nArticle Content:\n${text}`,
    });

    if (response.text) {
      return response.text;
    }
    return null;
  } catch (error) {
    console.error("Error summarizing article:", error);
    return null;
  }
};

/**
 * Generate audio from text using Gemini TTS model

 * @param text - Text to convert to speech (max 600 characters for demo)
 * @returns Audio blob URL or null if error
 */
export const generateArticleAudio = async (text: string): Promise<string | null> => {
  if (!apiKey) {
    console.warn("API Key not found for TTS");
    return null;
  }

  try {
    // Limit text length for demo (600 chars) to avoid rate limits
    const limitedText = text.length > 600 ? text.substring(0, 600) + '...' : text;

    // Use Gemini 2.5 Flash TTS model
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: limitedText,
      config: {
        responseMimeType: "audio/mpeg",
      }
    });

    // Gemini TTS response structure: response may have different formats
    // Try to extract audio data from response
    let audioData: ArrayBuffer | Uint8Array | Blob | null = null;

    // Check various possible response structures
    if ((response as any).audio) {
      audioData = (response as any).audio;
    } else if ((response as any).data && (response as any).data.audio) {
      audioData = (response as any).data.audio;
    } else if ((response as any).response && (response as any).response.audio) {
      audioData = (response as any).response.audio;
    } else if (response.text) {
      // If response is base64 encoded audio string
      try {
        const base64Data = response.text.replace(/^data:audio\/[^;]+;base64,/, '');
        const binaryString = atob(base64Data);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        audioData = bytes;
      } catch (e) {
        console.warn("Could not decode base64 audio:", e);
      }
    }

    if (!audioData) {
      console.warn("No audio data found in response. Response structure:", response);
      return null;
    }

    // Convert to Blob
    let audioBlob: Blob;
    if (audioData instanceof Blob) {
      audioBlob = audioData;
    } else if (audioData instanceof ArrayBuffer) {
      audioBlob = new Blob([audioData], { type: 'audio/mpeg' });
    } else if (audioData instanceof Uint8Array) {
      // Convert Uint8Array to ArrayBuffer for Blob
      const buffer = audioData.buffer instanceof ArrayBuffer
        ? audioData.buffer.slice(
            audioData.byteOffset,
            audioData.byteOffset + audioData.byteLength
          )
        : new ArrayBuffer(0);
      audioBlob = new Blob([buffer], { type: 'audio/mpeg' });
    } else {
      console.warn("Unknown audio data type:", typeof audioData);
      return null;
    }

    const audioUrl = URL.createObjectURL(audioBlob);
    return audioUrl;
  } catch (error) {
    console.error("Error generating audio:", error);
    return null;
  }
};
