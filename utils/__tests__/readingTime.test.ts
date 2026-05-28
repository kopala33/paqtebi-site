import { describe, it, expect } from 'vitest';
import { calculateReadingTime, getArticleReadingTime } from '../readingTime';

describe('calculateReadingTime', () => {
  it('returns 0 minutes and "0 წუთი" for empty content', () => {
    expect(calculateReadingTime('')).toEqual({ minutes: 0, text: '0 წუთი' });
  });

  it('rounds short content up to 1 minute', () => {
    expect(calculateReadingTime('hello world')).toEqual({ minutes: 1, text: '1 წუთი' });
  });

  it('computes ceil(words / wpm) at the default 200 wpm', () => {
    const text = Array.from({ length: 401 }, (_, i) => `w${i}`).join(' ');
    // 401 / 200 = 2.005 -> ceil = 3
    expect(calculateReadingTime(text).minutes).toBe(3);
  });

  it('hits exactly 1 minute at the wpm boundary (no rounding up)', () => {
    const text = Array.from({ length: 200 }, () => 'w').join(' ');
    expect(calculateReadingTime(text).minutes).toBe(1);
  });

  it('respects a custom wordsPerMinute', () => {
    const text = Array.from({ length: 100 }, () => 'w').join(' ');
    expect(calculateReadingTime(text, 50).minutes).toBe(2);
  });

  it('strips HTML tags before counting words', () => {
    // 6 words after tag removal
    const html = '<p>one two</p><p>three <b>four</b> five six</p>';
    expect(calculateReadingTime(html).minutes).toBe(1);
  });

  it('collapses runs of whitespace so empty tokens are not counted', () => {
    expect(calculateReadingTime('one   two\n\nthree').minutes).toBe(1);
  });

  it('formats minutes >= 2 with the numeric prefix', () => {
    const text = Array.from({ length: 401 }, () => 'w').join(' ');
    expect(calculateReadingTime(text).text).toBe('3 წუთი');
  });
});

describe('getArticleReadingTime', () => {
  it('combines title and content word counts', () => {
    const title = Array.from({ length: 100 }, () => 't').join(' ');
    const content = Array.from({ length: 101 }, () => 'c').join(' ');
    // Combined 201 words at default 200wpm => ceil(201/200) = 2
    expect(getArticleReadingTime(title, content).minutes).toBe(2);
  });

  it('handles empty title with content', () => {
    expect(getArticleReadingTime('', 'one two three').minutes).toBe(1);
  });

  it('handles empty content with title', () => {
    expect(getArticleReadingTime('hello world', '').minutes).toBe(1);
  });
});
