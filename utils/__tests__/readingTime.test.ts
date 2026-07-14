import { calculateReadingTime, getArticleReadingTime } from '../readingTime';
import { describe, it, expect } from 'vitest';

describe('readingTime', () => {
  describe('calculateReadingTime', () => {
    it('should return 0 minutes for empty string', () => {
      const result = calculateReadingTime('');
      expect(result.minutes).toBe(0);
      expect(result.text).toBe('0 წუთი');
    });

    it('should return 1 minute for short text', () => {
      const result = calculateReadingTime('Short text here');
      expect(result.minutes).toBe(1);
    });

    it('should strip HTML tags before counting words', () => {
      const html = '<p>This is <b>a test</b> with <a href="#">a link</a></p>';
      const result = calculateReadingTime(html);
      expect(result.minutes).toBeGreaterThanOrEqual(1);
    });

    it('should calculate based on default 200 wpm', () => {
      const words = 'word '.repeat(200).trim();
      const result = calculateReadingTime(words);
      expect(result.minutes).toBe(1);
    });

    it('should calculate based on custom wpm', () => {
      const words = 'word '.repeat(100).trim();
      const result = calculateReadingTime(words, 100);
      expect(result.minutes).toBe(1);
    });

    it('should round up to the next minute', () => {
      const words = 'word '.repeat(201).trim();
      const result = calculateReadingTime(words);
      expect(result.minutes).toBe(2);
    });

    it('should return Georgian text for the time display', () => {
      const result = calculateReadingTime('Some text content');
      expect(result.text).toContain('წუთი');
    });

    it('should handle Georgian Unicode text', () => {
      const result = calculateReadingTime('გამარჯობა მსოფლიო ეს არის ტესტი');
      expect(result.minutes).toBeGreaterThanOrEqual(1);
    });

    it('should handle text with multiple spaces', () => {
      const result = calculateReadingTime('hello   world   test');
      expect(result.minutes).toBeGreaterThanOrEqual(1);
    });
  });

  describe('getArticleReadingTime', () => {
    it('should combine title and content for calculation', () => {
      const result = getArticleReadingTime('My Article Title', 'This is the content.');
      expect(result.minutes).toBeGreaterThanOrEqual(1);
    });

    it('should return 0 for empty title and content', () => {
      const result = getArticleReadingTime('', '');
      expect(result.minutes).toBe(0);
    });

    it('should count title words toward reading time', () => {
      const longTitle = 'word '.repeat(200).trim();
      const result = getArticleReadingTime(longTitle, '');
      expect(result.minutes).toBe(1);
    });
  });
});
