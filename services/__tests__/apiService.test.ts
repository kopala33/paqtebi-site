import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Article } from '../../types';

// Hoist the mock so it is wired up before apiService imports remoteApiService.
const { mockFetchArticles } = vi.hoisted(() => ({
  mockFetchArticles: vi.fn(),
}));

vi.mock('../remoteApiService', () => ({
  default: {
    fetchArticles: mockFetchArticles,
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

  it('strips picsum.photos imageUrl from hero articles', async () => {
    mockFetchArticles.mockResolvedValue([
      makeArticle({ layout: 'hero', imageUrl: 'https://picsum.photos/seed/123/800/600' }),
    ]);

    const result = await apiService.fetchArticles('all');

    expect(result).toHaveLength(1);
    expect(result[0].imageUrl).toBe('');
    expect(result[0].layout).toBe('hero');
  });

  it('preserves real (non-picsum) imageUrl on hero articles', async () => {
    const url = 'https://images.unsplash.com/photo-test?q=80&w=800';
    mockFetchArticles.mockResolvedValue([makeArticle({ layout: 'hero', imageUrl: url })]);

    const result = await apiService.fetchArticles('all');

    expect(result[0].imageUrl).toBe(url);
  });

  it('does not alter non-hero articles even when they use picsum.photos', async () => {
    const url = 'https://picsum.photos/seed/456/800/600';
    mockFetchArticles.mockResolvedValue([makeArticle({ layout: 'standard', imageUrl: url })]);

    const result = await apiService.fetchArticles('all');

    expect(result[0].imageUrl).toBe(url);
  });

  it('handles hero articles with undefined imageUrl without crashing', async () => {
    mockFetchArticles.mockResolvedValue([
      makeArticle({ layout: 'hero', imageUrl: undefined as unknown as string }),
    ]);

    const result = await apiService.fetchArticles('all');

    expect(result[0].imageUrl).toBeUndefined();
  });

  it('strips imageUrl when picsum.photos appears anywhere in the URL', async () => {
    mockFetchArticles.mockResolvedValue([
      makeArticle({
        layout: 'hero',
        imageUrl: 'https://cdn.example.com/picsum.photos/redirect?url=img',
      }),
    ]);

    const result = await apiService.fetchArticles('all');

    expect(result[0].imageUrl).toBe('');
  });

  it('sanitizes a mixed batch of articles correctly', async () => {
    mockFetchArticles.mockResolvedValue([
      makeArticle({ id: '1', layout: 'hero', imageUrl: 'https://picsum.photos/seed/a/800/600' }),
      makeArticle({ id: '2', layout: 'standard', imageUrl: 'https://picsum.photos/seed/b/800/600' }),
      makeArticle({ id: '3', layout: 'hero', imageUrl: 'https://cdn.example.com/img.jpg' }),
      makeArticle({ id: '4', layout: 'sidebar', imageUrl: 'https://picsum.photos/seed/c/800/600' }),
    ]);

    const result = await apiService.fetchArticles('all');

    expect(result.map((a) => a.imageUrl)).toEqual([
      '',
      'https://picsum.photos/seed/b/800/600',
      'https://cdn.example.com/img.jpg',
      'https://picsum.photos/seed/c/800/600',
    ]);
  });

  it('does not mutate the original data returned by the remote service', async () => {
    const original = makeArticle({ layout: 'hero', imageUrl: 'https://picsum.photos/seed/x/800/600' });
    mockFetchArticles.mockResolvedValue([original]);

    await apiService.fetchArticles('all');

    // The remote payload must remain untouched (sanitization creates a new object).
    expect(original.imageUrl).toBe('https://picsum.photos/seed/x/800/600');
  });
});

describe('ApiService – caching and request deduplication', () => {
  beforeEach(() => {
    mockFetchArticles.mockReset();
    apiService._clearCacheForTests();
  });

  it('de-duplicates concurrent requests for the same contentType', async () => {
    mockFetchArticles.mockResolvedValue([
      makeArticle({ layout: 'hero', imageUrl: 'https://picsum.photos/seed/dup/800/600' }),
    ]);

    const [a, b] = await Promise.all([
      apiService.fetchArticles('all'),
      apiService.fetchArticles('all'),
    ]);

    expect(mockFetchArticles).toHaveBeenCalledTimes(1);
    expect(a[0].imageUrl).toBe('');
    expect(b[0].imageUrl).toBe('');
  });

  it('serves sanitized data from cache without re-fetching within TTL', async () => {
    mockFetchArticles.mockResolvedValue([
      makeArticle({ layout: 'hero', imageUrl: 'https://picsum.photos/seed/cache/800/600' }),
    ]);

    const first = await apiService.fetchArticles('all');
    expect(first[0].imageUrl).toBe('');

    // A second remote payload would not be sanitized/returned because cache hits.
    mockFetchArticles.mockResolvedValue([
      makeArticle({ layout: 'hero', imageUrl: 'https://picsum.photos/seed/new/800/600' }),
    ]);

    const second = await apiService.fetchArticles('all');

    expect(mockFetchArticles).toHaveBeenCalledTimes(1);
    expect(second[0].imageUrl).toBe('');
  });

  it('clears the in-flight request after failure so a retry can fetch again', async () => {
    mockFetchArticles.mockRejectedValueOnce(new Error('network down'));

    await expect(apiService.fetchArticles('all')).rejects.toThrow('network down');

    mockFetchArticles.mockResolvedValue([
      makeArticle({ layout: 'hero', imageUrl: 'https://picsum.photos/seed/retry/800/600' }),
    ]);

    const result = await apiService.fetchArticles('all');

    expect(mockFetchArticles).toHaveBeenCalledTimes(2);
    expect(result[0].imageUrl).toBe('');
  });
});
