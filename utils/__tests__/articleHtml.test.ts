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

  it('strips inline style attributes with double quotes', () => {
    expect(normalizeArticleHtml('<p style="color:red">hi</p>')).toBe('<p>hi</p>');
  });

  it('strips inline style attributes with single quotes', () => {
    expect(normalizeArticleHtml("<p style='color:red'>hi</p>")).toBe('<p>hi</p>');
  });

  it('strips unquoted style attributes', () => {
    expect(normalizeArticleHtml('<p style=red>hi</p>')).toBe('<p>hi</p>');
  });

  it('strips bgcolor attributes (quoted and unquoted)', () => {
    expect(normalizeArticleHtml('<td bgcolor="#fff">x</td>')).toBe('<td>x</td>');
    expect(normalizeArticleHtml('<td bgcolor=red>x</td>')).toBe('<td>x</td>');
  });

  it('removes ql-bg-* and ql-color-* class tokens but keeps other classes', () => {
    const input = '<span class="ql-bg-red ql-color-blue keep me">x</span>';
    expect(normalizeArticleHtml(input)).toBe('<span class="keep me">x</span>');
  });

  it('drops the class attribute entirely when every token was filtered out', () => {
    const input = '<span class="ql-bg-red ql-color-blue">x</span>';
    expect(normalizeArticleHtml(input)).toBe('<span>x</span>');
  });

  it('preserves single-quoted class attribute style', () => {
    const input = "<span class='ql-bg-red keep'>x</span>";
    expect(normalizeArticleHtml(input)).toBe("<span class='keep'>x</span>");
  });

  it('replaces <mark> with <span> while preserving content', () => {
    expect(normalizeArticleHtml('<mark>x</mark>')).toBe('<span>x</span>');
    expect(normalizeArticleHtml('<mark class="x">x</mark>')).toBe('<span>x</span>');
  });

  it('does not strip attributes that merely contain "style" in their name', () => {
    // The regex requires a leading whitespace before `style=`, so this should be preserved.
    expect(normalizeArticleHtml('<p data-mystyle="x">y</p>')).toBe('<p data-mystyle="x">y</p>');
  });
});

describe('stripHtmlToText', () => {
  it('returns empty string for empty input', () => {
    expect(stripHtmlToText('')).toBe('');
  });

  it('strips all tags and collapses whitespace', () => {
    expect(stripHtmlToText('<p>Hello   <b>world</b>!</p>')).toBe('Hello world !');
  });

  it('decodes the entities the sanitizer emits', () => {
    expect(stripHtmlToText('Tom &amp; Jerry')).toBe('Tom & Jerry');
    expect(stripHtmlToText('&lt;tag&gt;')).toBe('<tag>');
    expect(stripHtmlToText('&quot;hi&quot;')).toBe('"hi"');
    expect(stripHtmlToText('it&#039;s')).toBe("it's");
    expect(stripHtmlToText('a&nbsp;b')).toBe('a b');
  });

  it('preserves Georgian text', () => {
    expect(stripHtmlToText('<p>გამარჯობა <b>მსოფლიო</b></p>')).toBe('გამარჯობა მსოფლიო');
  });

  it('trims leading and trailing whitespace', () => {
    expect(stripHtmlToText('   <p>x</p>   ')).toBe('x');
  });
});

describe('containsHtmlMarkup', () => {
  it('detects a basic tag', () => {
    expect(containsHtmlMarkup('<p>x</p>')).toBe(true);
  });

  it('detects self-closing tags', () => {
    expect(containsHtmlMarkup('hello <br/> world')).toBe(true);
  });

  it('returns false for plain text', () => {
    expect(containsHtmlMarkup('just text, no markup')).toBe(false);
  });

  it('returns false for stray angle brackets that do not form a tag', () => {
    expect(containsHtmlMarkup('2 < 3 and 4 > 1')).toBe(false);
  });

  it('returns false for empty string', () => {
    expect(containsHtmlMarkup('')).toBe(false);
  });
});
