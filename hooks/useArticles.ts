import { useState, useEffect, useCallback } from "react";
import { Article } from "../types";
import apiService from "../services/apiService";
import { fetchNewsArticles } from "../services/geminiService";

let cachedGeminiArticles: Article[] | null = null;
let cachedGeminiAt = 0;
let pendingGeminiRequest: Promise<Article[]> | null = null;
const GEMINI_CACHE_TTL = 5 * 60_000;

const fetchCachedGeminiArticles = async () => {
  if (cachedGeminiArticles && Date.now() - cachedGeminiAt < GEMINI_CACHE_TTL) {
    return cachedGeminiArticles;
  }

  if (!pendingGeminiRequest) {
    pendingGeminiRequest = fetchNewsArticles()
      .then((articles) => {
        cachedGeminiArticles = articles;
        cachedGeminiAt = Date.now();
        pendingGeminiRequest = null;
        return articles;
      })
      .catch((error) => {
        pendingGeminiRequest = null;
        throw error;
      });
  }

  return pendingGeminiRequest;
};

export const useArticles = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadAllNews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const localNews = await apiService.fetchArticles("all");
      
      // 2. Gemini Articles (Fetch only if needed or merge strategy)
      // Note: In a real app, we might want to cache this or not fetch every time home loads
      const geminiNews = await fetchCachedGeminiArticles();
      const geminiWithLayout = geminiNews.map((a) => ({
        ...a,
        layout: "standard" as const,
      }));
      
      // 3. Merge
      setArticles([...localNews, ...geminiWithLayout]);
    } catch (err) {
      setError("ვერ მოხერხდა ახალი ამბების ჩატვირთვა.");
      // Fallback to local only
      setArticles(await apiService.fetchArticles());
    } finally {
      setLoading(false);
    }
  }, []);

  const loadArticleNews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const localNews = await apiService.fetchArticles("article");
      const geminiNews = await fetchCachedGeminiArticles();
      const geminiWithLayout = geminiNews.map((a) => ({
        ...a,
        contentType: "article" as const,
        layout: "standard" as const,
      }));

      setArticles([...localNews, ...geminiWithLayout]);
    } catch (err) {
      setError("ვერ მოხერხდა ახალი ამბების ჩატვირთვა.");
      setArticles(await apiService.fetchArticles("article"));
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshLocalOnly = async () => {
    setArticles(await apiService.fetchArticles());
  };

  const addArticle = async (article: Article) => {
    try {
      const savedArticle = await apiService.insertArticle(article);
      if (!savedArticle) {
        throw new Error("Article was not saved");
      }
      // If we are in admin view, we usually want to see local changes immediately.
      // If we are in main view, we might want to reload everything.
      // For simplicity, we refresh from local storage.
      await refreshLocalOnly();
    } catch (error) {
      console.error("Error adding article:", error);
      throw error;
    }
  };

  const removeArticle = async (id: string) => {
    await apiService.deleteArticle(id);
    await refreshLocalOnly();
  };

  // Initial Load
  useEffect(() => {
    // Note: We don't auto-load here because we might want to trigger it manually in App.tsx
    // to avoid double fetching if the component mounts twice.
    // But for a clean hook usage, usually we do:
    // loadAllNews();
  }, []);

  return {
    articles,
    loading,
    error,
    loadAllNews,
    loadArticleNews,
    refreshLocalOnly,
    addArticle,
    removeArticle,
  };
};
