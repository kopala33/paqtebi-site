import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  getLocalArticles,
  saveLocalArticle,
  deleteLocalArticle,
  getBreakingNewsData,
  addBreakingNewsItem,
  deleteBreakingNewsItem,
  getPolls,
  getActivePoll,
  savePoll,
  deletePoll,
  setActivePoll,
  updatePollVotes,
  getAdPlacement,
  saveAdPlacement,
  clearAdPlacement,
} from '../storageService';
import { Article, BreakingNewsItem, Poll } from '../../types';

const FIXED_NOW = new Date('2026-01-15T12:00:00.000Z').getTime();

const makeArticle = (overrides: Partial<Article> = {}): Article => ({
  id: 'a1',
  title: 'Article',
  summary: '',
  content: '',
  author: 'Author',
  category: 'News',
  date: '2026-01-01',
  imageUrl: 'https://example.com/img.jpg',
  ...overrides,
});

const makePoll = (overrides: Partial<Poll> = {}): Poll => ({
  id: 'p1',
  question: 'Best framework?',
  options: [
    { id: 'o1', text: 'React', votes: 0 },
    { id: 'o2', text: 'Vue', votes: 0 },
  ],
  totalVotes: 0,
  active: false,
  ...overrides,
});

const storageKeys = [
  'paqtebi_articles',
  'paqtebi_breaking_news',
  'paqtebi_polls',
  'paqtebi_active_poll',
  'paqtebi_ad_placement',
];

describe('storageService', () => {
  let store: Map<string, string>;

  beforeEach(() => {
    store = new Map();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
      removeItem: (key: string) => void store.delete(key),
      clear: () => store.clear(),
    });
    vi.useFakeTimers();
    vi.setSystemTime(FIXED_NOW);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  describe('articles', () => {
    it('getLocalArticles returns empty array when nothing is stored', () => {
      expect(getLocalArticles()).toEqual([]);
    });

    it('saveLocalArticle defaults a missing layout to "standard"', () => {
      const article = makeArticle();
      delete (article as Partial<Article>).layout;
      saveLocalArticle(article);

      const stored = getLocalArticles();
      expect(stored).toHaveLength(1);
      expect(stored[0].layout).toBe('standard');
    });

    it('saveLocalArticle prepends a new article to the front of the list', () => {
      saveLocalArticle(makeArticle({ id: 'a1', title: 'First' }));
      saveLocalArticle(makeArticle({ id: 'a2', title: 'Second' }));

      const stored = getLocalArticles();
      expect(stored.map((a) => a.id)).toEqual(['a2', 'a1']);
    });

    it('saveLocalArticle updates an existing article in place by id', () => {
      saveLocalArticle(makeArticle({ id: 'a1', title: 'Old' }));
      saveLocalArticle(makeArticle({ id: 'a2', title: 'Other' }));
      saveLocalArticle(makeArticle({ id: 'a1', title: 'New' }));

      const stored = getLocalArticles();
      // Update preserves position: a2 was prepended, a1 stays where it was.
      expect(stored.map((a) => a.id)).toEqual(['a2', 'a1']);
      expect(stored.find((a) => a.id === 'a1')?.title).toBe('New');
    });

    it('deleteLocalArticle removes only the matching id', () => {
      saveLocalArticle(makeArticle({ id: 'a1' }));
      saveLocalArticle(makeArticle({ id: 'a2' }));

      deleteLocalArticle('a1');

      expect(getLocalArticles().map((a) => a.id)).toEqual(['a2']);
    });
  });

  describe('breaking news', () => {
    it('getBreakingNewsData seeds and persists defaults when empty', () => {
      const result = getBreakingNewsData();

      expect(result).toHaveLength(3);
      expect(result.every((i) => i.active === true)).toBe(true);
      // Defaults are persisted for subsequent reads.
      expect(store.get('paqtebi_breaking_news')).toBeTruthy();
    });

    it('getBreakingNewsData returns stored items when present', () => {
      const items: BreakingNewsItem[] = [
        { id: 'x', text: 'stored', active: false },
      ];
      store.set('paqtebi_breaking_news', JSON.stringify(items));

      expect(getBreakingNewsData()).toEqual(items);
    });

    it('addBreakingNewsItem prepends a new active item with a Date.now id', () => {
      const result = getBreakingNewsData();
      const initialCount = result.length;

      addBreakingNewsItem('Breaking!');

      const after = getBreakingNewsData();
      expect(after).toHaveLength(initialCount + 1);
      expect(after[0].text).toBe('Breaking!');
      expect(after[0].active).toBe(true);
      expect(after[0].id).toBe(String(FIXED_NOW));
    });

    it('deleteBreakingNewsItem removes only the matching id', () => {
      addBreakingNewsItem('Keep');
      addBreakingNewsItem('Remove');
      const before = getBreakingNewsData();
      const toRemove = before[0];

      deleteBreakingNewsItem(toRemove.id);

      const after = getBreakingNewsData();
      expect(after.find((i) => i.id === toRemove.id)).toBeUndefined();
    });
  });

  describe('polls', () => {
    it('getPolls returns empty array when nothing is stored', () => {
      expect(getPolls()).toEqual([]);
    });

    it('getActivePoll returns null when no active poll id is set', () => {
      expect(getActivePoll()).toBeNull();
    });

    it('savePoll adds a new poll and, when active, records the active id', () => {
      savePoll(makePoll({ id: 'p1', active: true }));

      expect(getPolls().map((p) => p.id)).toEqual(['p1']);
      expect(getActivePoll()?.id).toBe('p1');
    });

    it('savePoll deactivates other polls when saving an active poll', () => {
      savePoll(makePoll({ id: 'p1', active: true }));
      savePoll(makePoll({ id: 'p2', active: true }));

      const polls = getPolls();
      expect(polls.find((p) => p.id === 'p1')?.active).toBe(false);
      expect(polls.find((p) => p.id === 'p2')?.active).toBe(true);
      expect(getActivePoll()?.id).toBe('p2');
    });

    it('savePoll updates an existing poll in place by id', () => {
      savePoll(makePoll({ id: 'p1', question: 'Old question' }));
      savePoll(makePoll({ id: 'p1', question: 'New question' }));

      const polls = getPolls();
      expect(polls).toHaveLength(1);
      expect(polls[0].question).toBe('New question');
    });

    it('deletePoll removes the poll and clears the active ref if it was active', () => {
      savePoll(makePoll({ id: 'p1', active: true }));
      expect(getActivePoll()?.id).toBe('p1');

      deletePoll('p1');

      expect(getPolls()).toEqual([]);
      expect(getActivePoll()).toBeNull();
    });

    it('deletePoll leaves the active ref untouched when a non-active poll is deleted', () => {
      savePoll(makePoll({ id: 'p1', active: true }));
      savePoll(makePoll({ id: 'p2', active: false }));

      deletePoll('p2');

      expect(getActivePoll()?.id).toBe('p1');
    });

    it('setActivePoll marks only the matching poll as active', () => {
      savePoll(makePoll({ id: 'p1', active: true }));
      savePoll(makePoll({ id: 'p2', active: false }));

      setActivePoll('p2');

      const polls = getPolls();
      expect(polls.find((p) => p.id === 'p1')?.active).toBe(false);
      expect(polls.find((p) => p.id === 'p2')?.active).toBe(true);
      expect(getActivePoll()?.id).toBe('p2');
    });

    it('updatePollVotes increments the option and total vote counts', () => {
      savePoll(makePoll({ id: 'p1', active: true }));

      updatePollVotes('p1', 'o1');
      updatePollVotes('p1', 'o1');

      const poll = getPolls().find((p) => p.id === 'p1');
      expect(poll?.options.find((o) => o.id === 'o1')?.votes).toBe(2);
      expect(poll?.totalVotes).toBe(2);
    });

    it('updatePollVotes is a no-op for an unknown poll', () => {
      savePoll(makePoll({ id: 'p1', active: true }));

      updatePollVotes('does-not-exist', 'o1');

      const poll = getPolls().find((p) => p.id === 'p1');
      expect(poll?.totalVotes).toBe(0);
    });

    it('updatePollVotes is a no-op for an unknown option', () => {
      savePoll(makePoll({ id: 'p1', active: true }));

      updatePollVotes('p1', 'does-not-exist');

      const poll = getPolls().find((p) => p.id === 'p1');
      expect(poll?.totalVotes).toBe(0);
      expect(poll?.options.every((o) => o.votes === 0)).toBe(true);
    });
  });

  describe('ad placement', () => {
    it('getAdPlacement returns a default empty placement when nothing is stored', () => {
      expect(getAdPlacement()).toEqual({
        title: '',
        imageUrl: '',
        targetUrl: '',
        active: false,
      });
    });

    it('saveAdPlacement stores the ad with an updatedAt timestamp', () => {
      saveAdPlacement({
        title: 'Ad',
        imageUrl: 'https://example.com/ad.jpg',
        targetUrl: 'https://example.com',
        active: true,
      });

      const stored = JSON.parse(store.get('paqtebi_ad_placement')!);
      expect(stored.title).toBe('Ad');
      expect(stored.active).toBe(true);
      expect(stored.updatedAt).toBe(new Date(FIXED_NOW).toISOString());
    });

    it('clearAdPlacement removes the stored ad', () => {
      saveAdPlacement({
        title: 'Ad',
        imageUrl: 'https://example.com/ad.jpg',
        targetUrl: 'https://example.com',
        active: true,
      });

      clearAdPlacement();

      expect(store.has('paqtebi_ad_placement')).toBe(false);
      expect(getAdPlacement().active).toBe(false);
    });
  });

  it('storage keys are isolated per test (no cross-test leakage)', () => {
    // Sanity: a fresh store means previously saved data is gone.
    for (const key of storageKeys) {
      expect(store.has(key)).toBe(false);
    }
    expect(getLocalArticles()).toEqual([]);
  });
});
