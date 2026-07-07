import { vi, describe, it, expect, beforeEach } from 'vitest';
import { Article } from '../../types';

const { mockFetchArticles } = vi.hoisted(() => ({
  mockFetchArticles: vi.fn(),
}));

vi.mock('../../services/remoteApiService', () => ({
  default: {
    fetchArticles: mockFetchArticles,
    insertArticle: vi.fn(),
    updateArticle: vi.fn(),
    deleteArticle: vi.fn(),
  },
}));

import apiService from '../apiService';

const makeArticle = (overrides: Partial<Article> = {}): Article => ({
  id: '1',
  title: 'Test Article',
  summary: 'Summary',
  content: 'Content',
  author: 'Author',
  category: 'News',
  date: '2025-01-01',
  imageUrl: 'https://example.com/image.jpg',
  ...overrides,
});

describe('ApiService – hero image sanitization', () => {
  beforeEach(() => {
    mockFetchArticles.mockReset();
    apiService._clearCacheForTests();
  });

  it('should strip picsum.photos imageUrl from hero articles', async () => {
    const heroWithPicsum = makeArticle({
      layout: 'hero',
      imageUrl: 'https://picsum.photos/seed/123/800/600',
    });
    mockFetchArticles.mockResolvedValue([heroWithPicsum]);

    const result = await apiService.fetchArticles('all');

    expect(result).toHaveLength(1);
    expect(result[0].imageUrl).toBe('');
    expect(result[0].layout).toBe('hero');
  });

  it('should preserve non-picsum imageUrl on hero articles', async () => {
    const heroWithValidImage = makeArticle({
      layout: 'hero',
      imageUrl: 'https://images.unsplash.com/photo-test?q=80&w=800',
    });
    mockFetchArticles.mockResolvedValue([heroWithValidImage]);

    const result = await apiService.fetchArticles('all');

    expect(result[0].imageUrl).toBe('https://images.unsplash.com/photo-test?q=80&w=800');
  });

  it('should not alter non-hero articles even with picsum.photos imageUrl', async () => {
    const standardWithPicsum = makeArticle({
      layout: 'standard',
      imageUrl: 'https://picsum.photos/seed/456/800/600',
    });
    mockFetchArticles.mockResolvedValue([standardWithPicsum]);

    const result = await apiService.fetchArticles('all');

    expect(result[0].imageUrl).toBe('https://picsum.photos/seed/456/800/600');
  });

  it('should handle hero article with undefined imageUrl gracefully', async () => {
    const heroNoImage = makeArticle({
      layout: 'hero',
      imageUrl: undefined as any,
    });
    mockFetchArticles.mockResolvedValue([heroNoImage]);

    const result = await apiService.fetchArticles('all');

    expect(result[0].imageUrl).toBeUndefined();
  });

  it('should handle mix of hero and non-hero articles correctly', async () => {
    const articles = [
      makeArticle({ id: '1', layout: 'hero', imageUrl: 'https://picsum.photos/seed/a/800/600' }),
      makeArticle({ id: '2', layout: 'standard', imageUrl: 'https://picsum.photos/seed/b/800/600' }),
      makeArticle({ id: '3', layout: 'hero', imageUrl: 'https://cdn.example.com/img.jpg' }),
      makeArticle({ id: '4', layout: 'sidebar', imageUrl: 'https://picsum.photos/seed/c/800/600' }),
    ];
    mockFetchArticles.mockResolvedValue(articles);

    const result = await apiService.fetchArticles('all');

    expect(result[0].imageUrl).toBe('');
    expect(result[1].imageUrl).toBe('https://picsum.photos/seed/b/800/600');
    expect(result[2].imageUrl).toBe('https://cdn.example.com/img.jpg');
    expect(result[3].imageUrl).toBe('https://picsum.photos/seed/c/800/600');
  });

  it('should strip picsum.photos when imageUrl contains it as substring', async () => {
    const heroWithPicsumSubstr = makeArticle({
      layout: 'hero',
      imageUrl: 'https://cdn.example.com/picsum.photos/redirect?url=img',
    });
    mockFetchArticles.mockResolvedValue([heroWithPicsumSubstr]);

    const result = await apiService.fetchArticles('all');

    expect(result[0].imageUrl).toBe('');
  });

  it('should return cached sanitized data on second call within TTL', async () => {
    const heroWithPicsum = makeArticle({
      layout: 'hero',
      imageUrl: 'https://picsum.photos/seed/cache/800/600',
    });
    mockFetchArticles.mockResolvedValue([heroWithPicsum]);

    const first = await apiService.fetchArticles('all');
    expect(first[0].imageUrl).toBe('');

    mockFetchArticles.mockResolvedValue([makeArticle({ layout: 'hero', imageUrl: 'https://picsum.photos/seed/new/800/600' })]);
    const second = await apiService.fetchArticles('all');

    expect(second[0].imageUrl).toBe('');
    expect(mockFetchArticles).toHaveBeenCalledTimes(1);
  });
});
