import { describe, it, expect } from 'vitest';
import { calculateReadingTime, getArticleReadingTime } from '../../utils/readingTime';

describe('readingTime', () => {
  describe('calculateReadingTime', () => {
    it('should return 0 minutes for empty string', () => {
      const result = calculateReadingTime('');
      expect(result.minutes).toBe(0);
      expect(result.text).toBe('0 წუთი');
    });

    it('should return 1 minute for short text', () => {
      const result = calculateReadingTime('გამარჯობა მსოფლიო');
      expect(result.minutes).toBe(1);
    });

    it('should calculate correctly for known word count', () => {
      const words = Array(201).fill('word').join(' ');
      const result = calculateReadingTime(words);
      expect(result.minutes).toBe(2);
    });

    it('should strip HTML tags before counting', () => {
      const html = '<p>Hello</p><div>World</div><b>Test</b>';
      const result = calculateReadingTime(html, 3);
      expect(result.minutes).toBe(1);
    });

    it('should handle text with multiple spaces', () => {
      const result = calculateReadingTime('hello   world   test');
      expect(result.minutes).toBe(1);
    });

    it('should respect custom wordsPerMinute', () => {
      const words200 = Array(200).fill('word').join(' ');
      const words400 = Array(400).fill('word').join(' ');
      expect(calculateReadingTime(words200, 200).minutes).toBe(1);
      expect(calculateReadingTime(words400, 200).minutes).toBe(2);
      expect(calculateReadingTime(words400, 400).minutes).toBe(1);
    });

    it('should round up to at least 1 minute for any non-empty text', () => {
      const result = calculateReadingTime('one');
      expect(result.minutes).toBe(1);
    });

    it('should handle Georgian text correctly', () => {
      const result = calculateReadingTime('საქართველო არის მშვენიერი ქვეყანა');
      expect(result.minutes).toBe(1);
      expect(result.text).toContain('წუთი');
    });

    it('should handle text that is only HTML tags with no content', () => {
      const result = calculateReadingTime('<div></div><p></p>');
      expect(result.minutes).toBe(0);
    });
  });

  describe('getArticleReadingTime', () => {
    it('should combine title and content for calculation', () => {
      const title = 'Title';
      const content = Array(199).fill('word').join(' ');
      const result = getArticleReadingTime(title, content);
      expect(result.minutes).toBe(1);
    });

    it('should handle empty title and content', () => {
      const result = getArticleReadingTime('', '');
      expect(result.minutes).toBe(0);
    });

    it('should count words from both title and content', () => {
      const title = Array(100).fill('titleword').join(' ');
      const content = Array(100).fill('contentword').join(' ');
      const result = getArticleReadingTime(title, content);
      expect(result.minutes).toBe(1);
    });
  });
});
