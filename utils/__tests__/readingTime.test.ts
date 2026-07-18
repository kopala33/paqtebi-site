import { describe, it, expect } from 'vitest';
import { calculateReadingTime, getArticleReadingTime } from '../../utils/readingTime';

describe('readingTime', () => {
  describe('calculateReadingTime', () => {
    it('returns 0 minutes for falsy input', () => {
      expect(calculateReadingTime('')).toEqual({ minutes: 0, text: '0 წუთი' });
      expect(calculateReadingTime(undefined as unknown as string)).toEqual({
        minutes: 0,
        text: '0 წუთი',
      });
    });

    it('counts words and rounds up to the nearest minute', () => {
      // 200 wpm default -> 250 words = 1.25 min -> ceil -> 2
      const words = Array.from({ length: 250 }, (_, i) => `word${i}`).join(' ');
      const result = calculateReadingTime(words);
      expect(result.minutes).toBe(2);
    });

    it('returns exactly 1 minute for a single word', () => {
      expect(calculateReadingTime('hello').minutes).toBe(1);
    });

    it('strips HTML tags before counting words', () => {
      const html = '<p>one</p><p>two three</p>';
      expect(calculateReadingTime(html).minutes).toBe(1);
    });

    it('respects a custom wordsPerMinute value', () => {
      const words = Array.from({ length: 300 }, (_, i) => `w${i}`).join(' ');
      // 300 words / 100 wpm = 3 minutes
      expect(calculateReadingTime(words, 100).minutes).toBe(3);
    });

    it('treats whitespace-only text as 0 minutes', () => {
      expect(calculateReadingTime('     ').minutes).toBe(0);
    });

    it('produces a Georgian time label', () => {
      expect(calculateReadingTime('hello').text).toBe('1 წუთი');
      const words = Array.from({ length: 250 }, (_, i) => `w${i}`).join(' ');
      expect(calculateReadingTime(words).text).toBe('2 წუთი');
    });
  });

  describe('getArticleReadingTime', () => {
    it('combines title and content for the word count', () => {
      const title = 'Title Word';
      const content = Array.from({ length: 199 }, (_, i) => `c${i}`).join(' ');
      // 2 (title) + 199 (content) = 201 words -> ceil(201/200) = 2
      expect(getArticleReadingTime(title, content).minutes).toBe(2);
    });

    it('returns 0 minutes when both title and content are empty', () => {
      expect(getArticleReadingTime('', '').minutes).toBe(0);
    });
  });
});
