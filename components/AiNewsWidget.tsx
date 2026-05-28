import React, { useEffect, useState } from 'react';
import { Article } from '../types';
import { fetchAiFocusedNews } from '../services/geminiService';
import { Bot, Sparkles, ChevronRight, Clock } from 'lucide-react';
import { LazyImage } from './LazyImage';

interface AiNewsWidgetProps {
  onArticleClick?: (article: Article) => void;
}

export const AiNewsWidget: React.FC<AiNewsWidgetProps> = ({ onArticleClick }) => {
  const [aiArticles, setAiArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    // Cache in localStorage to ensure only 3 articles are generated per day
    const cacheKey = 'paqtebi_ai_news_daily_cache';
    const cached = localStorage.getItem(cacheKey);
    
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        // Check if the cache is from today (same date string)
        const today = new Date().toDateString();
        if (parsed.date === today) { 
          setAiArticles(parsed.data);
          setLoading(false);
          return;
        }
      } catch (e) {}
    }

    const loadNews = async () => {
      setLoading(true);
      const news = await fetchAiFocusedNews();
      if (mounted) {
        setAiArticles(news);
        setLoading(false);
        if (news.length > 0 && news[0].id !== "ai-mock-1") {
          // Store with today's date string
          localStorage.setItem(cacheKey, JSON.stringify({ 
            data: news, 
            date: new Date().toDateString() 
          }));
        }
      }
    };
    
    loadNews();

    return () => { mounted = false; };
  }, []);

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/20 dark:to-purple-950/20 rounded-2xl overflow-hidden border border-indigo-100 dark:border-indigo-900/30 p-5">
        <div className="flex items-center gap-2 mb-4 animate-pulse">
          <Bot size={18} className="text-indigo-400" />
          <div className="h-4 bg-indigo-200 dark:bg-indigo-800/50 rounded w-32"></div>
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-3 animate-pulse">
              <div className="w-16 h-16 bg-indigo-200 dark:bg-indigo-800/50 rounded-lg flex-shrink-0"></div>
              <div className="flex-1 space-y-2">
                <div className="h-3 bg-indigo-200 dark:bg-indigo-800/50 rounded w-full"></div>
                <div className="h-3 bg-indigo-200 dark:bg-indigo-800/50 rounded w-3/4"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (aiArticles.length === 0) return null;

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-fuchsia-50 dark:from-indigo-950/30 dark:to-fuchsia-950/20 rounded-2xl overflow-hidden border border-indigo-100 dark:border-indigo-900/40 relative">
      <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
        <Sparkles size={64} className="text-indigo-500" />
      </div>
      
      <div className="px-5 py-4 flex items-center justify-between border-b border-indigo-100/50 dark:border-indigo-900/30 relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-indigo-600 text-white flex items-center justify-center shadow-md">
            <Bot size={14} />
          </div>
          <h3 className="font-extrabold text-sm text-indigo-950 dark:text-indigo-100 tracking-tight">AI-ს ახალი ამბები</h3>
        </div>
        <div className="flex h-2 w-2 rounded-full bg-indigo-500 animate-pulse"></div>
      </div>
      
      <div className="p-4 space-y-4 relative z-10">
        {aiArticles.map((article, index) => (
          <article 
            key={article.id || index}
            className="group cursor-pointer flex gap-3 p-2 -mx-2 rounded-xl hover:bg-white/60 dark:hover:bg-gray-900/60 transition-all duration-300"
            onClick={() => onArticleClick && onArticleClick({ ...article, layout: 'standard', contentType: 'article' })}
          >
            <div className="w-16 h-16 rounded-lg overflow-hidden bg-indigo-100 dark:bg-indigo-900/50 flex-shrink-0 shadow-sm relative">
              <LazyImage 
                src={article.imageUrl} 
                alt={article.title} 
                className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
              />
            </div>
            <div className="flex-1 min-w-0 flex flex-col justify-center">
              <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200 leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2">
                {article.title}
              </h4>
              <div className="flex items-center gap-1 text-[10px] text-indigo-600/70 dark:text-indigo-400/70 font-semibold mt-1">
                <Clock size={10} />
                <span>{article.date || 'ახლახან'}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
      
      <div className="px-5 py-3 bg-indigo-100/30 dark:bg-indigo-950/40 border-t border-indigo-100/50 dark:border-indigo-900/30 flex justify-center">
        <button className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 uppercase tracking-wider hover:text-indigo-800 dark:hover:text-indigo-300 transition-colors">
          გენერირებულია AI-ს მიერ <Sparkles size={11} />
        </button>
      </div>
    </div>
  );
};
