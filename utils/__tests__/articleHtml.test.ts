import {
  normalizeArticleHtml,
  stripHtmlToText,
  containsHtmlMarkup,
} from '../articleHtml';

// Follows the convention in services/__tests__/security.test.ts.

describe('normalizeArticleHtml', () => {
  it('returns empty string for empty input', () => {
    expect(normalizeArticleHtml('')).toBe('');
  });

  it('removes double-quoted inline style attributes', () => {
    const input = '<p style="color: red; font-size: 20px;">hi</p>';
    expect(normalizeArticleHtml(input)).toBe('<p>hi</p>');
  });

  it('removes single-quoted inline style attributes', () => {
    const input = "<p style='color: red'>hi</p>";
    expect(normalizeArticleHtml(input)).toBe('<p>hi</p>');
  });

  it('removes unquoted inline style attributes', () => {
    const input = '<p style=red>hi</p>';
    expect(normalizeArticleHtml(input)).toBe('<p>hi</p>');
  });

  it('strips ql-bg-* and ql-color-* classes but preserves other classes', () => {
    const input = '<span class="ql-bg-yellow ql-color-red keepme">x</span>';
    expect(normalizeArticleHtml(input)).toBe('<span class="keepme">x</span>');
  });

  it('removes the class attribute entirely when every class is filtered', () => {
    const input = '<span class="ql-bg-yellow ql-color-red">x</span>';
    expect(normalizeArticleHtml(input)).toBe('<span>x</span>');
  });

  it('preserves quoting style for class attribute', () => {
    const input = "<span class='ql-color-red keep'>x</span>";
    expect(normalizeArticleHtml(input)).toBe("<span class='keep'>x</span>");
  });

  it('removes bgcolor attributes (quoted and unquoted)', () => {
    expect(normalizeArticleHtml('<td bgcolor="red">x</td>')).toBe('<td>x</td>');
    expect(normalizeArticleHtml('<td bgcolor=red>x</td>')).toBe('<td>x</td>');
  });

  it('rewrites <mark> tags to <span>', () => {
    expect(normalizeArticleHtml('<mark>hi</mark>')).toBe('<span>hi</span>');
  });

  it('rewrites <mark> tags carrying attributes to plain <span>', () => {
    // Note: the regex normalizes the opening tag to a plain <span> and drops
    // mark-specific attributes; this is the documented behavior.
    expect(normalizeArticleHtml('<mark class="x" data-y="1">hi</mark>')).toBe('<span>hi</span>');
  });

  it('is case-insensitive for tag and attribute matches', () => {
    expect(normalizeArticleHtml('<P STYLE="x">A</P>')).toBe('<P>A</P>');
    expect(normalizeArticleHtml('<MARK>A</MARK>')).toBe('<span>A</span>');
  });
});

describe('stripHtmlToText', () => {
  it('returns empty string for empty input', () => {
    expect(stripHtmlToText('')).toBe('');
  });

  it('removes all tags and collapses whitespace', () => {
    expect(stripHtmlToText('<p>hello</p>  <p>world</p>')).toBe('hello world');
  });

  it('decodes common HTML entities', () => {
    expect(stripHtmlToText('a&nbsp;b')).toBe('a b');
    expect(stripHtmlToText('a&amp;b')).toBe('a&b');
    expect(stripHtmlToText('&lt;tag&gt;')).toBe('<tag>');
    expect(stripHtmlToText('&quot;hi&quot;')).toBe('"hi"');
    expect(stripHtmlToText('it&#039;s')).toBe("it's");
  });

  it('trims leading and trailing whitespace', () => {
    expect(stripHtmlToText('   <p>hi</p>   ')).toBe('hi');
  });

  it('strips inline styles before removing tags', () => {
    expect(stripHtmlToText('<p style="color:red">hi</p>')).toBe('hi');
  });
});

describe('containsHtmlMarkup', () => {
  it('detects HTML when present', () => {
    expect(containsHtmlMarkup('<p>x</p>')).toBe(true);
    expect(containsHtmlMarkup('text with <strong>bold</strong>')).toBe(true);
  });

  it('returns false for plain text', () => {
    expect(containsHtmlMarkup('just text')).toBe(false);
  });

  it('returns false for lone angle brackets without a tag name', () => {
    expect(containsHtmlMarkup('a < b > c')).toBe(false);
  });

  it('is case-insensitive', () => {
    expect(containsHtmlMarkup('<DIV>x</DIV>')).toBe(true);
  });
});

declare const describe: any;
declare const it: any;
declare const expect: any;
