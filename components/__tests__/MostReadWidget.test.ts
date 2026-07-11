import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Article } from '../types';
import { getViewsForLastDay, rankMostRead } from '../MostReadWidget';

const VIEW_STORAGE_KEY = 'paqtebi_article_views';
const DAY_IN_MS = 24 * 60 * 60 * 1000;
const NOW = 1_000_000_000_000; // fixed "now" for deterministic cutoff tests

const makeArticle = (overrides: Partial<Article> = {}): Article => ({
  id: 'a1',
  title: 'Article',
  summary: '',
  content: '',
  author: 'Author',
  category: 'News',
  date: '2025-01-01',
  imageUrl: 'https://example.com/img.jpg',
  ...overrides,
});

describe('getViewsForLastDay', () => {
  let store: Map<string, string>;

  beforeEach(() => {
    store = new Map();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
      removeItem: (key: string) => store.delete(key),
      clear: () => store.clear(),
    });
    vi.spyOn(Date, 'now').mockReturnValue(NOW);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('returns an empty object when nothing is stored', () => {
    expect(getViewsForLastDay()).toEqual({});
  });

  it('returns an empty object when the stored JSON is malformed', () => {
    store.set(VIEW_STORAGE_KEY, '{not valid json');
    expect(getViewsForLastDay()).toEqual({});
  });

  it('counts a single event within the 24h window', () => {
    store.set(VIEW_STORAGE_KEY, JSON.stringify([{ articleId: 'a1', timestamp: NOW }]));
    expect(getViewsForLastDay()).toEqual({ a1: 1 });
  });

  it('includes an event exactly at the 24h cutoff boundary', () => {
    store.set(
      VIEW_STORAGE_KEY,
      JSON.stringify([{ articleId: 'a1', timestamp: NOW - DAY_IN_MS }]),
    );
    expect(getViewsForLastDay()).toEqual({ a1: 1 });
  });

  it('excludes events older than 24h', () => {
    store.set(
      VIEW_STORAGE_KEY,
      JSON.stringify([{ articleId: 'a1', timestamp: NOW - DAY_IN_MS - 1 }]),
    );
    expect(getViewsForLastDay()).toEqual({});
  });

  it('aggregates multiple events for the same article', () => {
    store.set(
      VIEW_STORAGE_KEY,
      JSON.stringify([
        { articleId: 'a1', timestamp: NOW },
        { articleId: 'a1', timestamp: NOW - 1000 },
        { articleId: 'a1', timestamp: NOW - 2000 },
      ]),
    );
    expect(getViewsForLastDay()).toEqual({ a1: 3 });
  });

  it('tracks multiple articles independently', () => {
    store.set(
      VIEW_STORAGE_KEY,
      JSON.stringify([
        { articleId: 'a1', timestamp: NOW },
        { articleId: 'a2', timestamp: NOW },
        { articleId: 'a2', timestamp: NOW },
      ]),
    );
    expect(getViewsForLastDay()).toEqual({ a1: 1, a2: 2 });
  });

  it('ignores entries with a missing timestamp', () => {
    store.set(
      VIEW_STORAGE_KEY,
      JSON.stringify([
        { articleId: 'a1' },
        { articleId: 'a2', timestamp: NOW },
      ]),
    );
    expect(getViewsForLastDay()).toEqual({ a2: 1 });
  });
});

describe('rankMostRead', () => {
  it('returns an empty array for no articles', () => {
    expect(rankMostRead([], {})).toEqual([]);
  });

  it('excludes hero layout articles', () => {
    const articles = [
      makeArticle({ id: 'hero', layout: 'hero' }),
      makeArticle({ id: 'std', layout: 'standard' }),
    ];

    const result = rankMostRead(articles, {});

    expect(result.map((r) => r.article.id)).toEqual(['std']);
  });

  it('excludes video and live content but keeps default (article) contentType', () => {
    const articles = [
      makeArticle({ id: 'video', contentType: 'video' }),
      makeArticle({ id: 'live', contentType: 'live' }),
      makeArticle({ id: 'default', /* contentType undefined -> article */ }),
      makeArticle({ id: 'explicit', contentType: 'article' }),
    ];

    const result = rankMostRead(articles, {});

    expect(result.map((r) => r.article.id)).toEqual(['default', 'explicit']);
  });

  it('returns at most four items', () => {
    const articles = Array.from({ length: 8 }, (_, i) =>
      makeArticle({ id: `a${i}` }),
    );

    const result = rankMostRead(articles, {});

    expect(result).toHaveLength(4);
  });

  it('falls back to a deterministic descending score when no views are recorded', () => {
    const articles = ['a', 'b', 'c', 'd'].map((id) => makeArticle({ id }));

    const result = rankMostRead(articles, {});

    // No real views -> fallbacks 9,8,7,6 keep the original order.
    expect(result.map((r) => r.article.id)).toEqual(['a', 'b', 'c', 'd']);
    expect(result.map((r) => r.views)).toEqual([9, 8, 7, 6]);
  });

  it('never lets the fallback score drop below 1', () => {
    // 10 articles -> 9 - index goes negative for indices >= 9.
    const articles = Array.from({ length: 10 }, (_, i) =>
      makeArticle({ id: `a${i}` }),
    );

    const result = rankMostRead(articles, {});

    expect(result).toHaveLength(4);
    expect(result.every((r) => r.views >= 1)).toBe(true);
  });

  it('ranks articles with real views above those using the fallback', () => {
    const articles = ['a', 'b', 'c'].map((id) => makeArticle({ id }));

    // Give 'c' (last in input order, fallback would be 7) a real high view count.
    const result = rankMostRead(articles, { c: 20 });

    expect(result.map((r) => r.article.id)).toEqual(['c', 'a', 'b']);
    expect(result[0].views).toBe(20);
  });

  it('uses the recorded view count for matching articles', () => {
    const articles = ['a', 'b'].map((id) => makeArticle({ id }));

    const result = rankMostRead(articles, { a: 5, b: 2 });

    expect(result.map((r) => r.article.id)).toEqual(['a', 'b']);
    expect(result.map((r) => r.views)).toEqual([5, 2]);
  });
});
