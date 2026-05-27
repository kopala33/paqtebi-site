import { describe, it, expect } from 'vitest';
import { calculateReadingTime, getArticleReadingTime } from '../readingTime';

describe('readingTime', () => {
  describe('calculateReadingTime', () => {
    it('returns zero for empty text', () => {
      expect(calculateReadingTime('')).toEqual({ minutes: 0, text: '0 წუთი' });
    });

    it('rounds up to 1 minute for short text', () => {
      expect(calculateReadingTime('hello world')).toEqual({ minutes: 1, text: '1 წუთი' });
    });

    it('reports minutes derived from word count and wpm', () => {
      const words = Array.from({ length: 400 }, () => 'word').join(' ');
      // 400 words / 200 wpm = 2 minutes
      expect(calculateReadingTime(words, 200)).toEqual({ minutes: 2, text: '2 წუთი' });
    });

    it('rounds fractional minutes up (ceil)', () => {
      // 201 words / 200 wpm = 1.005 -> ceil to 2
      const words = Array.from({ length: 201 }, () => 'word').join(' ');
      expect(calculateReadingTime(words, 200).minutes).toBe(2);
    });

    it('respects a custom words-per-minute value', () => {
      const words = Array.from({ length: 100 }, () => 'word').join(' ');
      // 100 / 50 = 2 minutes
      expect(calculateReadingTime(words, 50).minutes).toBe(2);
    });

    it('strips HTML tags before counting words', () => {
      const html = '<p>hello <strong>world</strong></p>';
      // 2 actual words regardless of tags
      const r = calculateReadingTime(html, 200);
      expect(r.minutes).toBe(1);
    });

    it('collapses whitespace when counting', () => {
      const text = '   hello \n\n  world   ';
      expect(calculateReadingTime(text).minutes).toBe(1);
    });

    it('treats text with only HTML tags as having zero words but still rounds to 0/1 sensibly', () => {
      const html = '<br/><p></p>';
      // After tag-strip the text becomes whitespace; split yields one empty token filtered out -> 0 words
      // 0 / 200 = 0 -> ceil = 0
      expect(calculateReadingTime(html).minutes).toBe(0);
    });
  });

  describe('getArticleReadingTime', () => {
    it('combines title and content when calculating', () => {
      const title = Array.from({ length: 100 }, () => 'word').join(' ');
      const content = Array.from({ length: 100 }, () => 'word').join(' ');
      // 200 combined / 200 wpm = 1 minute
      expect(getArticleReadingTime(title, content).minutes).toBe(1);
    });

    it('handles empty title with non-empty content', () => {
      const content = Array.from({ length: 400 }, () => 'word').join(' ');
      expect(getArticleReadingTime('', content).minutes).toBe(2);
    });
  });
});
