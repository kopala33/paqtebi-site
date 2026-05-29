import {
  calculateReadingTime,
  getArticleReadingTime,
} from '../../utils/readingTime';

// Follows the placeholder pattern from security.test.ts.
// To execute: npm install vitest --save-dev, then `vitest run`.

describe('readingTime', () => {
  describe('calculateReadingTime', () => {
    it('returns 0 / "0 წუთი" for empty input', () => {
      const result = calculateReadingTime('');
      expect(result.minutes).toBe(0);
      expect(result.text).toBe('0 წუთი');
    });

    it('rounds up to 1 minute for a single short word', () => {
      const result = calculateReadingTime('hello');
      expect(result.minutes).toBe(1);
      expect(result.text).toBe('1 წუთი');
    });

    it('counts words separated by various whitespace', () => {
      const result = calculateReadingTime('one\ttwo   three\nfour');
      // 4 words / 200 wpm = 0.02, ceil = 1
      expect(result.minutes).toBe(1);
    });

    it('strips HTML tags before counting words', () => {
      const result = calculateReadingTime('<p>one two three</p>');
      // tags replaced with spaces -> 3 words
      expect(result.minutes).toBe(1);
    });

    it('computes minutes via ceiling at the wpm boundary', () => {
      // Exactly 200 words at 200 wpm -> ceil(1) = 1
      const text = Array(200).fill('word').join(' ');
      expect(calculateReadingTime(text).minutes).toBe(1);

      // 201 words at 200 wpm -> ceil(1.005) = 2
      const longer = Array(201).fill('word').join(' ');
      expect(calculateReadingTime(longer).minutes).toBe(2);
    });

    it('respects custom wordsPerMinute', () => {
      const text = Array(100).fill('word').join(' ');
      expect(calculateReadingTime(text, 50).minutes).toBe(2); // ceil(100/50)
      expect(calculateReadingTime(text, 1000).minutes).toBe(1); // ceil(0.1)
    });

    it('ignores empty words from trailing/leading whitespace', () => {
      const result = calculateReadingTime('   one   two   ');
      // 2 words / 200 wpm -> ceil = 1
      expect(result.minutes).toBe(1);
    });

    it('produces the same Georgian suffix regardless of minute count', () => {
      // Implementation uses "X წუთი" for all minute counts >= 1
      expect(calculateReadingTime('word').text).toBe('1 წუთი');
      const fiveMin = Array(900).fill('word').join(' '); // 900/200 = 4.5 → 5
      expect(calculateReadingTime(fiveMin).text).toBe('5 წუთი');
    });

    it('returns 0 minutes for HTML containing only tags', () => {
      const result = calculateReadingTime('<div><p></p></div>');
      expect(result.minutes).toBe(0);
    });
  });

  describe('getArticleReadingTime', () => {
    it('includes title words in the count', () => {
      const onlyContent = calculateReadingTime(Array(200).fill('w').join(' '));
      // adding one title word pushes count to 201 -> 2 minutes
      const withTitle = getArticleReadingTime('title', Array(200).fill('w').join(' '));
      expect(onlyContent.minutes).toBe(1);
      expect(withTitle.minutes).toBe(2);
    });

    it('handles empty title and content', () => {
      const result = getArticleReadingTime('', '');
      // " " between empty strings -> 0 words after filter
      expect(result.minutes).toBe(0);
    });
  });
});

declare const describe: any;
declare const it: any;
declare const expect: any;
