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
import { Article, Poll, AdPlacement } from '../../types';
import { beforeEach, describe, it, expect } from 'vitest';

describe('storageService', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('Articles', () => {
    const makeArticle = (id: string, overrides?: Partial<Article>): Article => ({
      id,
      title: `Article ${id}`,
      summary: 'Summary',
      content: 'Content',
      author: 'Author',
      category: 'საქართველო',
      date: '2024-01-01',
      imageUrl: '',
      ...overrides,
    });

    it('should return empty array when no articles stored', () => {
      expect(getLocalArticles()).toEqual([]);
    });

    it('should save and retrieve an article', () => {
      const article = makeArticle('1');
      saveLocalArticle(article);
      const articles = getLocalArticles();
      expect(articles).toHaveLength(1);
      expect(articles[0].id).toBe('1');
    });

    it('should add new article at the beginning', () => {
      saveLocalArticle(makeArticle('1'));
      saveLocalArticle(makeArticle('2'));
      const articles = getLocalArticles();
      expect(articles[0].id).toBe('2');
    });

    it('should update existing article by id', () => {
      saveLocalArticle(makeArticle('1', { title: 'Original' }));
      saveLocalArticle(makeArticle('1', { title: 'Updated' }));
      const articles = getLocalArticles();
      expect(articles).toHaveLength(1);
      expect(articles[0].title).toBe('Updated');
    });

    it('should default layout to standard when missing', () => {
      const article = makeArticle('1');
      delete (article as any).layout;
      saveLocalArticle(article);
      expect(getLocalArticles()[0].layout).toBe('standard');
    });

    it('should delete an article by id', () => {
      saveLocalArticle(makeArticle('1'));
      saveLocalArticle(makeArticle('2'));
      deleteLocalArticle('1');
      const articles = getLocalArticles();
      expect(articles).toHaveLength(1);
      expect(articles[0].id).toBe('2');
    });

    it('should handle deleting non-existent article gracefully', () => {
      saveLocalArticle(makeArticle('1'));
      deleteLocalArticle('999');
      expect(getLocalArticles()).toHaveLength(1);
    });
  });

  describe('Breaking News', () => {
    it('should return default breaking news when none stored', () => {
      const items = getBreakingNewsData();
      expect(items.length).toBeGreaterThan(0);
      expect(items.every(i => i.active)).toBe(true);
    });

    it('should add a breaking news item', () => {
      addBreakingNewsItem('Test breaking news');
      const items = getBreakingNewsData();
      const found = items.find(i => i.text === 'Test breaking news');
      expect(found).toBeDefined();
      expect(found?.active).toBe(true);
    });

    it('should add new item at the beginning', () => {
      addBreakingNewsItem('First');
      addBreakingNewsItem('Second');
      const items = getBreakingNewsData();
      expect(items[0].text).toBe('Second');
    });

    it('should delete a breaking news item', () => {
      addBreakingNewsItem('To delete');
      const items = getBreakingNewsData();
      const id = items.find(i => i.text === 'To delete')?.id;
      deleteBreakingNewsItem(id!);
      expect(getBreakingNewsData().find(i => i.text === 'To delete')).toBeUndefined();
    });
  });

  describe('Polls', () => {
    const makePoll = (id: string, active = false): Poll => ({
      id,
      question: `Question ${id}?`,
      options: [
        { id: 'opt1', text: 'Option 1', votes: 0 },
        { id: 'opt2', text: 'Option 2', votes: 0 },
      ],
      totalVotes: 0,
      active,
    });

    it('should return empty array when no polls stored', () => {
      expect(getPolls()).toEqual([]);
    });

    it('should save and retrieve a poll', () => {
      savePoll(makePoll('1'));
      expect(getPolls()).toHaveLength(1);
    });

    it('should update existing poll by id', () => {
      savePoll(makePoll('1'));
      savePoll({ ...makePoll('1'), question: 'Updated?' });
      expect(getPolls()).toHaveLength(1);
      expect(getPolls()[0].question).toBe('Updated?');
    });

    it('should set active poll and deactivate others', () => {
      savePoll(makePoll('1', true));
      savePoll(makePoll('2', true));
      const polls = getPolls();
      const activeCount = polls.filter(p => p.active).length;
      expect(activeCount).toBe(1);
    });

    it('should return active poll', () => {
      savePoll(makePoll('1', true));
      const active = getActivePoll();
      expect(active).not.toBeNull();
      expect(active?.id).toBe('1');
    });

    it('should return null when no active poll', () => {
      savePoll(makePoll('1', false));
      expect(getActivePoll()).toBeNull();
    });

    it('should delete a poll', () => {
      savePoll(makePoll('1'));
      deletePoll('1');
      expect(getPolls()).toHaveLength(0);
    });

    it('should clear active poll reference when active poll is deleted', () => {
      savePoll(makePoll('1', true));
      deletePoll('1');
      expect(getActivePoll()).toBeNull();
    });

    it('should set a poll as active via setActivePoll', () => {
      savePoll(makePoll('1', false));
      savePoll(makePoll('2', false));
      setActivePoll('1');
      expect(getActivePoll()?.id).toBe('1');
      const polls = getPolls();
      expect(polls.find(p => p.id === '1')?.active).toBe(true);
      expect(polls.find(p => p.id === '2')?.active).toBe(false);
    });

    it('should increment votes on updatePollVotes', () => {
      savePoll(makePoll('1'));
      updatePollVotes('1', 'opt1');
      const poll = getPolls().find(p => p.id === '1');
      expect(poll?.options.find(o => o.id === 'opt1')?.votes).toBe(1);
      expect(poll?.totalVotes).toBe(1);
    });

    it('should not crash when voting on non-existent poll', () => {
      updatePollVotes('999', 'opt1');
      expect(getPolls()).toEqual([]);
    });

    it('should not crash when voting for non-existent option', () => {
      savePoll(makePoll('1'));
      updatePollVotes('1', 'nonexistent');
      const poll = getPolls().find(p => p.id === '1');
      expect(poll?.totalVotes).toBe(0);
    });
  });

  describe('Ad Placement', () => {
    it('should return default ad placement when none stored', () => {
      const ad = getAdPlacement();
      expect(ad.title).toBe('');
      expect(ad.active).toBe(false);
    });

    it('should save and retrieve ad placement', () => {
      const ad: AdPlacement = {
        title: 'Test Ad',
        imageUrl: 'https://example.com/ad.jpg',
        targetUrl: 'https://example.com',
        active: true,
      };
      saveAdPlacement(ad);
      const retrieved = getAdPlacement();
      expect(retrieved.title).toBe('Test Ad');
      expect(retrieved.active).toBe(true);
    });

    it('should add updatedAt timestamp on save', () => {
      saveAdPlacement({
        title: 'Ad',
        imageUrl: '',
        targetUrl: '',
        active: true,
      });
      const retrieved = getAdPlacement();
      expect(retrieved.updatedAt).toBeTruthy();
    });

    it('should clear ad placement', () => {
      saveAdPlacement({
        title: 'Ad',
        imageUrl: 'https://example.com/ad.jpg',
        targetUrl: 'https://example.com',
        active: true,
      });
      clearAdPlacement();
      const ad = getAdPlacement();
      expect(ad.title).toBe('');
      expect(ad.active).toBe(false);
    });
  });
});
