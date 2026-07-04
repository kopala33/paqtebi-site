import { calculateReadingTime, getArticleReadingTime } from '../readingTime';

describe('readingTime', () => {
  describe('calculateReadingTime', () => {
    it('should return 0 minutes for empty string', () => {
      const result = calculateReadingTime('');
      expect(result.minutes).toBe(0);
      expect(result.text).toBe('0 წუთი');
    });

    it('should return 1 minute for short text under 200 words', () => {
      const result = calculateReadingTime('Hello world');
      expect(result.minutes).toBe(1);
      expect(result.text).toBe('1 წუთი');
    });

    it('should calculate minutes based on default 200 wpm', () => {
      // 400 words should be 2 minutes at 200 wpm
      const words = Array(400).fill('word').join(' ');
      const result = calculateReadingTime(words);
      expect(result.minutes).toBe(2);
    });

    it('should use Math.ceil to round up', () => {
      // 201 words = 1.005 min → ceil = 2
      const words = Array(201).fill('word').join(' ');
      const result = calculateReadingTime(words);
      expect(result.minutes).toBe(2);
    });

    it('should strip HTML tags before counting words', () => {
      const html = '<p>This <strong>has</strong> four words</p>';
      const result = calculateReadingTime(html);
      expect(result.minutes).toBe(1);
    });

    it('should respect custom wordsPerMinute', () => {
      // 300 words at 100 wpm = 3 minutes
      const words = Array(300).fill('word').join(' ');
      const result = calculateReadingTime(words, 100);
      expect(result.minutes).toBe(3);
    });

    it('should handle Georgian text correctly', () => {
      const text = 'გამარჯობა მსოფლიო ეს არის ტესტი';
      const result = calculateReadingTime(text);
      expect(result.minutes).toBe(1);
      expect(result.text).toContain('წუთი');
    });

    it('should format 1 minute with singular Georgian form', () => {
      const result = calculateReadingTime('short');
      expect(result.text).toBe('1 წუთი');
    });

    it('should format multiple minutes correctly', () => {
      const words = Array(400).fill('word').join(' ');
      const result = calculateReadingTime(words);
      expect(result.text).toBe('2 წუთი');
    });

    it('should handle text with multiple spaces between words', () => {
      const text = 'word   word   word';
      const result = calculateReadingTime(text);
      expect(result.minutes).toBe(1);
    });
  });

  describe('getArticleReadingTime', () => {
    it('should combine title and content for calculation', () => {
      const title = 'Title Word';
      const content = Array(198).fill('word').join(' ');
      // title contributes 2 words + content 198 = 200 words = 1 min at 200 wpm
      const result = getArticleReadingTime(title, content);
      expect(result.minutes).toBe(1);
    });

    it('should handle empty title and content', () => {
      const result = getArticleReadingTime('', '');
      expect(result.minutes).toBe(0);
    });

    it('should handle long article with HTML content', () => {
      const title = 'Article Title';
      const content = `<p>${Array(300).fill('content').join(' ')}</p>`;
      const result = getArticleReadingTime(title, content);
      expect(result.minutes).toBeGreaterThan(1);
    });
  });
});
