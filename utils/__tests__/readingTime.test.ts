import { calculateReadingTime, getArticleReadingTime } from '../readingTime';

// Follows the convention in services/__tests__/security.test.ts.

describe('calculateReadingTime', () => {
  it('returns 0 minutes for empty input', () => {
    expect(calculateReadingTime('')).toEqual({ minutes: 0, text: '0 წუთი' });
  });

  it('returns 0 minutes for whitespace-only input', () => {
    const result = calculateReadingTime('   \n\t  ');
    expect(result.minutes).toBe(0);
  });

  it('rounds up partial minutes (ceiling)', () => {
    // 1 word at 200wpm is 1/200 of a minute -> ceil -> 1
    expect(calculateReadingTime('word').minutes).toBe(1);
  });

  it('uses the provided wpm override', () => {
    const text = Array(100).fill('word').join(' ');
    // 100 words at 100 wpm = 1.0 -> ceil 1
    expect(calculateReadingTime(text, 100).minutes).toBe(1);
    // 100 words at 50 wpm = 2.0 -> ceil 2
    expect(calculateReadingTime(text, 50).minutes).toBe(2);
  });

  it('strips HTML tags before counting words', () => {
    const html = '<p>one</p><p>two</p><p>three</p>';
    expect(calculateReadingTime(html, 200).minutes).toBe(1);
  });

  it('counts words separated by varied whitespace correctly', () => {
    const text = 'one   two\tthree\nfour';
    // 4 words / 200wpm -> ceil -> 1
    expect(calculateReadingTime(text, 200).minutes).toBe(1);
  });

  it('handles large content correctly', () => {
    const text = Array(601).fill('word').join(' ');
    // 601 / 200 = 3.005 -> ceil -> 4
    expect(calculateReadingTime(text, 200).minutes).toBe(4);
  });

  it('formats single-minute output as "1 წუთი"', () => {
    expect(calculateReadingTime('word').text).toBe('1 წუთი');
  });

  it('formats multi-minute output with minute count and Georgian unit', () => {
    const text = Array(601).fill('word').join(' '); // 4 minutes
    expect(calculateReadingTime(text, 200).text).toBe('4 წუთი');
  });

  it('does not treat HTML attributes as words', () => {
    const html = '<a href="https://example.com" class="x">hello</a>';
    expect(calculateReadingTime(html, 200).minutes).toBe(1);
  });
});

describe('getArticleReadingTime', () => {
  it('combines title and content when counting', () => {
    const title = Array(100).fill('t').join(' '); // 100 words
    const content = Array(100).fill('c').join(' '); // 100 words
    // 200 words combined / 200 wpm -> 1
    expect(getArticleReadingTime(title, content).minutes).toBe(1);
  });

  it('handles empty title and content as 0 minutes', () => {
    // The combined string is " " which evaluates as truthy and yields 0 words.
    expect(getArticleReadingTime('', '').minutes).toBe(0);
  });
});

declare const describe: any;
declare const it: any;
declare const expect: any;
