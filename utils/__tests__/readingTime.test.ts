import { describe, it, expect } from 'vitest';
import {
  calculateReadingTime,
  getArticleReadingTime,
} from '../readingTime';

describe('calculateReadingTime', () => {
  it('returns 0 minutes for empty input', () => {
    expect(calculateReadingTime('')).toEqual({ minutes: 0, text: '0 წუთი' });
  });

  it('returns 0 minutes for null/undefined input', () => {
    expect(calculateReadingTime(null as unknown as string)).toEqual({
      minutes: 0,
      text: '0 წუთი',
    });
    expect(calculateReadingTime(undefined as unknown as string)).toEqual({
      minutes: 0,
      text: '0 წუთი',
    });
  });

  it('rounds up sub-minute content to 1 minute', () => {
    const r = calculateReadingTime('one two three four');
    expect(r.minutes).toBe(1);
    expect(r.text).toBe('1 წუთი');
  });

  it('counts words separated by any whitespace', () => {
    // 5 words, default 200 wpm -> 1 minute (ceil)
    expect(calculateReadingTime('a\nb\tc d  e').minutes).toBe(1);
  });

  it('honors a custom words-per-minute argument', () => {
    // 10 words at 5 wpm => 2 minutes
    const text = 'one two three four five six seven eight nine ten';
    expect(calculateReadingTime(text, 5).minutes).toBe(2);
  });

  it('strips HTML tags before counting words', () => {
    // Three real words after stripping tags
    const r = calculateReadingTime('<p>one <strong>two</strong> three</p>');
    expect(r.minutes).toBe(1);
  });

  it('does not include tag names as words', () => {
    // Whitespace-only after tag stripping -> 0 words -> 0 minutes
    const r = calculateReadingTime('<div></div>');
    expect(r.minutes).toBe(0);
  });

  it('ceils 401 words at 200 wpm to 3 minutes', () => {
    const text = Array(401).fill('word').join(' ');
    const r = calculateReadingTime(text);
    expect(r.minutes).toBe(3);
    expect(r.text).toBe('3 წუთი');
  });

  it('formats >4 minute reads using the same "N წუთი" suffix', () => {
    // 1000 words at 200 wpm -> 5 minutes
    const text = Array(1000).fill('word').join(' ');
    const r = calculateReadingTime(text);
    expect(r.minutes).toBe(5);
    expect(r.text).toBe('5 წუთი');
  });
});

describe('getArticleReadingTime', () => {
  it('combines title and content when counting', () => {
    // "Title" + "one two three four" = 5 words -> 1 minute at default wpm
    expect(getArticleReadingTime('Title', 'one two three four').minutes).toBe(1);
  });

  it('handles missing title gracefully', () => {
    expect(getArticleReadingTime('', 'one two three').minutes).toBe(1);
  });

  it('returns 0-minute reading time for empty title and content', () => {
    // "  " (space-joined empty strings) -> 0 words -> 0 minutes
    expect(getArticleReadingTime('', '')).toEqual({ minutes: 0, text: '0 წუთი' });
  });
});
