import { describe, it, expect } from 'vitest';
import { normalizeArticleHtml, stripHtmlToText, containsHtmlMarkup } from '../articleHtml';

describe('normalizeArticleHtml', () => {
  it('returns empty string for falsy input', () => {
    expect(normalizeArticleHtml('')).toBe('');
  });

  it('removes inline style attributes (double-quoted)', () => {
    const html = '<p style="color: red;">hi</p>';
    expect(normalizeArticleHtml(html)).toBe('<p>hi</p>');
  });

  it('removes inline style attributes (single-quoted)', () => {
    const html = "<p style='color: red;'>hi</p>";
    expect(normalizeArticleHtml(html)).toBe('<p>hi</p>');
  });

  it('removes unquoted style attributes', () => {
    const html = '<p style=color:red>hi</p>';
    expect(normalizeArticleHtml(html)).toBe('<p>hi</p>');
  });

  it('strips Quill background/color helper classes but keeps other classes', () => {
    const html = '<span class="ql-bg-red ql-color-blue highlight">x</span>';
    expect(normalizeArticleHtml(html)).toBe('<span class="highlight">x</span>');
  });

  it('removes the class attribute entirely when all classes are stripped', () => {
    const html = '<span class="ql-bg-red ql-color-blue">x</span>';
    expect(normalizeArticleHtml(html)).toBe('<span>x</span>');
  });

  it('removes bgcolor attributes', () => {
    expect(normalizeArticleHtml('<td bgcolor="#fff">a</td>')).toBe('<td>a</td>');
    expect(normalizeArticleHtml('<td bgcolor=#fff>a</td>')).toBe('<td>a</td>');
  });

  it('converts <mark> tags to <span>', () => {
    expect(normalizeArticleHtml('<mark>x</mark>')).toBe('<span>x</span>');
    expect(normalizeArticleHtml('<mark class="ql-bg-red">x</mark>')).toBe('<span>x</span>');
  });

  it('does not strip non-ql classes that contain "ql" substring elsewhere', () => {
    // Only ql-bg- and ql-color- prefixes should be removed
    const html = '<span class="ql-align-center">x</span>';
    expect(normalizeArticleHtml(html)).toBe('<span class="ql-align-center">x</span>');
  });

  it('preserves text content', () => {
    const html = '<p style="x">გამარჯობა</p>';
    expect(normalizeArticleHtml(html)).toBe('<p>გამარჯობა</p>');
  });
});

describe('stripHtmlToText', () => {
  it('returns empty string for falsy input', () => {
    expect(stripHtmlToText('')).toBe('');
  });

  it('removes HTML tags', () => {
    expect(stripHtmlToText('<p>hello <strong>world</strong></p>')).toBe('hello world');
  });

  it('decodes common HTML entities', () => {
    expect(stripHtmlToText('Tom &amp; Jerry &lt;3 &quot;quoted&quot; &#039;single&#039;')).toBe(
      'Tom & Jerry <3 "quoted" \'single\''
    );
  });

  it('replaces &nbsp; with a space', () => {
    expect(stripHtmlToText('hello&nbsp;world')).toBe('hello world');
  });

  it('collapses repeated whitespace and trims', () => {
    expect(stripHtmlToText('  <p>hello   world</p>   ')).toBe('hello world');
  });

  it('also strips inline styles via normalize step', () => {
    expect(stripHtmlToText('<p style="x">hi</p>')).toBe('hi');
  });
});

describe('containsHtmlMarkup', () => {
  it('returns true for strings containing HTML tags', () => {
    expect(containsHtmlMarkup('<p>hello</p>')).toBe(true);
    expect(containsHtmlMarkup('text <br/> more')).toBe(true);
  });

  it('returns false for plain text', () => {
    expect(containsHtmlMarkup('hello world')).toBe(false);
  });

  it('returns false for lone angle brackets without alphabetic tag name', () => {
    expect(containsHtmlMarkup('2 < 3 and 5 > 4')).toBe(false);
  });

  it('is case-insensitive on tag detection', () => {
    expect(containsHtmlMarkup('<P>hi</P>')).toBe(true);
  });
});
