import { describe, it, expect } from 'vitest';
import {
  normalizeArticleHtml,
  stripHtmlToText,
  containsHtmlMarkup,
} from '../articleHtml';

describe('normalizeArticleHtml', () => {
  it('returns empty string for empty input', () => {
    expect(normalizeArticleHtml('')).toBe('');
  });

  it('removes double-quoted style attributes', () => {
    expect(normalizeArticleHtml('<p style="color:red">x</p>')).toBe('<p>x</p>');
  });

  it('removes single-quoted style attributes', () => {
    expect(normalizeArticleHtml("<p style='color:red'>x</p>")).toBe('<p>x</p>');
  });

  it('removes unquoted style attributes', () => {
    expect(normalizeArticleHtml('<p style=red>x</p>')).toBe('<p>x</p>');
  });

  it('removes bgcolor attributes (quoted and unquoted)', () => {
    expect(normalizeArticleHtml('<td bgcolor="#fff">x</td>')).toBe('<td>x</td>');
    expect(normalizeArticleHtml('<td bgcolor=#fff>x</td>')).toBe('<td>x</td>');
  });

  it('drops Quill ql-bg-* and ql-color-* class tokens but keeps siblings', () => {
    expect(
      normalizeArticleHtml('<span class="ql-bg-red intro ql-color-blue">x</span>'),
    ).toBe('<span class="intro">x</span>');
  });

  it('removes the class attribute entirely when no tokens remain', () => {
    expect(normalizeArticleHtml('<span class="ql-bg-red ql-color-blue">x</span>')).toBe(
      '<span>x</span>',
    );
  });

  it('preserves non-Quill class names unchanged', () => {
    expect(normalizeArticleHtml('<p class="lead intro">x</p>')).toBe(
      '<p class="lead intro">x</p>',
    );
  });

  it('rewrites <mark> tags (with and without attributes) to <span>', () => {
    expect(normalizeArticleHtml('<mark>x</mark>')).toBe('<span>x</span>');
    expect(normalizeArticleHtml('<mark data-x="1">x</mark>')).toBe('<span>x</span>');
  });

  it('handles multiple styled elements in a single pass', () => {
    const input =
      '<p style="color:red" class="ql-bg-yellow">a</p><span bgcolor="#abc">b</span>';
    expect(normalizeArticleHtml(input)).toBe('<p>a</p><span>b</span>');
  });
});

describe('stripHtmlToText', () => {
  it('returns empty string for empty input', () => {
    expect(stripHtmlToText('')).toBe('');
  });

  it('removes tags and collapses whitespace', () => {
    expect(stripHtmlToText('<p>hello   <strong>world</strong></p>')).toBe(
      'hello world',
    );
  });

  it('decodes common named entities', () => {
    expect(stripHtmlToText('Tom &amp; Jerry')).toBe('Tom & Jerry');
    expect(stripHtmlToText('1 &lt; 2 &gt; 0')).toBe('1 < 2 > 0');
    expect(stripHtmlToText('&quot;hi&quot;')).toBe('"hi"');
    expect(stripHtmlToText("it&#039;s")).toBe("it's");
    expect(stripHtmlToText('a&nbsp;b')).toBe('a b');
  });

  it('trims leading and trailing whitespace', () => {
    expect(stripHtmlToText('  <p>  hi  </p>  ')).toBe('hi');
  });

  it('strips styling attributes via normalization before flattening', () => {
    expect(stripHtmlToText('<p style="color:red">hello</p>')).toBe('hello');
  });
});

describe('containsHtmlMarkup', () => {
  it('returns true for strings with HTML tags', () => {
    expect(containsHtmlMarkup('<p>hi</p>')).toBe(true);
    expect(containsHtmlMarkup('text <br/> more')).toBe(true);
  });

  it('returns false for plain text', () => {
    expect(containsHtmlMarkup('just text, no tags')).toBe(false);
  });

  it('returns false for an empty string', () => {
    expect(containsHtmlMarkup('')).toBe(false);
  });

  it('returns false for tag-like markers without an alphabetic tag name', () => {
    // e.g., math expressions or comparison operators
    expect(containsHtmlMarkup('1 < 2 > 0')).toBe(false);
    expect(containsHtmlMarkup('<123>')).toBe(false);
  });
});
