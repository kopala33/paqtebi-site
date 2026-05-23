import React from 'react';
import { Eye, TrendingUp, PlayCircle, Clock } from 'lucide-react';
import { Article } from '../types';
import { LazyImage } from './LazyImage';
import { ArticleExcerpt } from './ArticleExcerpt';
import { PollWidget } from './PollWidget';

interface SidebarProps {
  customArticles?: Article[];
  onArticleClick?: (article: Article) => void;
}

export const Sidebar: React.FC<SidebarProps> = React.memo(({ customArticles = [], onArticleClick }) => {
  const popularPublications = [
    { id: 1, title: "როგორ შეცვალა ხელოვნურმა ინტელექტმა მედიცინა", views: "12.5K" },
    { id: 2, title: "ახალი ეკონომიკური რეფორმები: რას უნდა ველოდოთ", views: "10.2K" },
    { id: 3, title: "კლიმატის ცვლილება და საქართველოს სოფლის მეურნეობა", views: "8.9K" },
    { id: 4, title: "ტექნოლოგიური სტარტაპები საქართველოში", views: "7.1K" },
  ];

  const popularVideos = [
    { id: 1, title: "ექსკლუზიური ინტერვიუ პრემიერ-მინისტრთან", duration: "12:30" },
    { id: 2, title: "დრონის კადრები: თბილისი ღამით", duration: "04:15" },
  ];

  return (
    <div className="space-y-6">

      {/* Poll Widget */}
      <PollWidget />

      {/* Admin-Added Sidebar Articles */}
      {customArticles.length > 0 && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800">
          <div className="px-5 py-4 flex items-center gap-2 border-b border-gray-100 dark:border-gray-800">
            <TrendingUp size={16} className="text-news-accent" />
            <h3 className="section-title text-sm">რჩეული პოსტები</h3>
          </div>
          <div className="p-4 space-y-5">
            {customArticles.map((article) => (
              <article
                key={article.id}
                className="group cursor-pointer rounded-xl overflow-hidden border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950 hover:shadow-lg transition-all"
                onClick={() => onArticleClick && onArticleClick(article)}
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-gray-100 dark:bg-gray-800">
                  <LazyImage
                    src={article.imageUrl}
                    alt={article.title}
                    className="w-full h-full transform group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute bottom-3 left-3">
                    <span className="category-badge">{article.category || 'რჩეული'}</span>
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-2">
                    <Clock size={11} />
                    <span>{article.date}</span>
                  </div>
                  <h4 className="text-base font-bold text-gray-900 dark:text-white leading-snug group-hover:text-news-accent transition-colors line-clamp-2">
                    {article.title}
                  </h4>
                  {article.summary && (
                    <ArticleExcerpt summary={article.summary} className="mt-2" />
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Popular Articles */}
      {!customArticles.length && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800">
          <div className="px-5 py-4 flex items-center gap-2 border-b border-gray-100 dark:border-gray-800">
            <TrendingUp size={16} className="text-news-accent" />
            <h3 className="section-title text-sm">პოპულარული</h3>
          </div>
          <ul className="divide-y divide-gray-50 dark:divide-gray-800">
            {popularPublications.map((item, index) => (
              <li key={item.id} className="group cursor-pointer p-4 hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors">
                <div className="flex gap-3 items-start">
                  <span className="text-2xl font-black leading-none mt-0.5 flex-shrink-0" style={{ color: index === 0 ? '#dc2626' : '#e5e7eb' }}>
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-100 leading-snug mb-1 group-hover:text-news-accent transition-colors line-clamp-2">
                      {item.title}
                    </h4>
                    <div className="flex items-center gap-1 text-xs text-gray-400">
                      <Eye size={11} />
                      <span>{item.views} ნახვა</span>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Video Section */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800">
        <div className="px-5 py-4 flex items-center gap-2 border-b border-gray-100 dark:border-gray-800">
          <PlayCircle size={16} className="text-news-accent" />
          <h3 className="section-title text-sm">ვიდეო</h3>
        </div>
        <div className="p-4 space-y-4">
          {popularVideos.map((video) => (
            <div key={video.id} className="group cursor-pointer">
              <div className="relative aspect-video bg-gray-100 dark:bg-gray-800 rounded-xl overflow-hidden mb-2">
                <LazyImage
                  src={`https://picsum.photos/seed/video${video.id}/400/250`}
                  alt="Video thumbnail"
                  className="w-full h-full transform group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/30 transition-colors">
                  <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center pl-1 shadow-lg group-hover:scale-110 transition-transform">
                    <PlayCircle size={20} className="text-news-accent" />
                  </div>
                </div>
                <div className="absolute bottom-2 right-2 bg-black/75 text-white text-[10px] px-2 py-0.5 rounded-md font-mono">
                  {video.duration}
                </div>
              </div>
              <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-200 group-hover:text-news-accent transition-colors leading-snug">
                {video.title}
              </h4>
            </div>
          ))}
        </div>
      </div>

      {/* Ad placeholder */}
      <div className="rounded-2xl p-5 text-center bg-gray-50 dark:bg-gray-900 border border-dashed border-gray-200 dark:border-gray-800">
        <span className="text-xs text-gray-400 uppercase tracking-widest block mb-3">რეკლამა</span>
        <div className="h-28 rounded-xl flex items-center justify-center text-gray-300 dark:text-gray-600 font-bold text-sm bg-white dark:bg-gray-950 border border-dashed border-gray-200 dark:border-gray-800">
          300 × 250
        </div>
      </div>
    </div>
  );
});
