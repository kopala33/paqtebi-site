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
