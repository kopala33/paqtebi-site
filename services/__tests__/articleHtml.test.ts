import {
  normalizeArticleHtml,
  stripHtmlToText,
  containsHtmlMarkup,
} from '../../utils/articleHtml';

// Follows the placeholder pattern from security.test.ts.
// To execute: npm install vitest --save-dev, then `vitest run`.

describe('articleHtml', () => {
  describe('normalizeArticleHtml', () => {
    it('returns empty string for empty/null input', () => {
      expect(normalizeArticleHtml('')).toBe('');
    });

    it('strips double-quoted style attributes', () => {
      expect(normalizeArticleHtml('<p style="color:red">x</p>')).toBe('<p>x</p>');
    });

    it('strips single-quoted style attributes', () => {
      expect(normalizeArticleHtml("<p style='color:red'>x</p>")).toBe('<p>x</p>');
    });

    it('strips unquoted style attributes', () => {
      expect(normalizeArticleHtml('<p style=color:red>x</p>')).toBe('<p>x</p>');
    });

    it('strips bgcolor attributes (quoted and unquoted)', () => {
      expect(normalizeArticleHtml('<td bgcolor="#fff">x</td>')).toBe('<td>x</td>');
      expect(normalizeArticleHtml('<td bgcolor=red>x</td>')).toBe('<td>x</td>');
    });

    it('removes only ql-color- and ql-bg- classes, preserves others', () => {
      const out = normalizeArticleHtml(
        '<p class="ql-color-red text-bold ql-bg-yellow">hi</p>',
      );
      expect(out).toBe('<p class="text-bold">hi</p>');
    });

    it('removes the class attribute entirely when only ql-color/ql-bg classes were present', () => {
      const out = normalizeArticleHtml('<p class="ql-color-red ql-bg-yellow">hi</p>');
      expect(out).toBe('<p>hi</p>');
    });

    it('handles single-quoted class attributes', () => {
      const out = normalizeArticleHtml("<p class='ql-color-red keep'>hi</p>");
      expect(out).toBe("<p class='keep'>hi</p>");
    });

    it('replaces <mark> with <span>, preserving attributes-less form', () => {
      expect(normalizeArticleHtml('<mark>x</mark>')).toBe('<span>x</span>');
    });

    it('replaces <mark> with attributes with attribute-less <span>', () => {
      expect(normalizeArticleHtml('<mark data-foo="bar">x</mark>')).toBe(
        '<span>x</span>',
      );
    });

    it('does not modify text without styling', () => {
      expect(normalizeArticleHtml('<p>plain</p>')).toBe('<p>plain</p>');
    });

    it('handles multiple offending attributes on the same element', () => {
      const input = '<p class="ql-color-red" style="font-size:20px" bgcolor="#000">x</p>';
      // class attribute becomes empty -> removed; style removed; bgcolor removed
      expect(normalizeArticleHtml(input)).toBe('<p>x</p>');
    });
  });

  describe('stripHtmlToText', () => {
    it('returns empty string for empty input', () => {
      expect(stripHtmlToText('')).toBe('');
    });

    it('removes tags and trims whitespace', () => {
      expect(stripHtmlToText('<p>Hello</p>')).toBe('Hello');
    });

    it('decodes common HTML entities', () => {
      expect(stripHtmlToText('<p>Hello&nbsp;World</p>')).toBe('Hello World');
      expect(stripHtmlToText('<p>A&amp;B</p>')).toBe('A&B');
      expect(stripHtmlToText('<p>&lt;tag&gt;</p>')).toBe('<tag>');
      expect(stripHtmlToText('<p>&quot;quoted&quot;</p>')).toBe('"quoted"');
      expect(stripHtmlToText('<p>it&#039;s</p>')).toBe("it's");
    });

    it('collapses runs of whitespace into single spaces', () => {
      expect(stripHtmlToText('<p>a</p>   <p>b</p>')).toBe('a b');
    });

    it('first normalizes style attributes (no leakage into output)', () => {
      const out = stripHtmlToText('<p style="color:red">hi</p>');
      expect(out).toBe('hi');
      expect(out).not.toContain('color');
    });

    it('handles nested tags', () => {
      expect(stripHtmlToText('<div><p><strong>bold</strong> text</p></div>')).toBe(
        'bold text',
      );
    });
  });

  describe('containsHtmlMarkup', () => {
    it('detects basic tags', () => {
      expect(containsHtmlMarkup('<p>hello</p>')).toBe(true);
    });

    it('detects self-closing tags', () => {
      expect(containsHtmlMarkup('<br/>')).toBe(true);
    });

    it('returns false for plain text', () => {
      expect(containsHtmlMarkup('just text, no markup')).toBe(false);
    });

    it('returns false for text containing angle brackets without a tag-name', () => {
      // pattern requires <[a-z] start, so "< 5" doesn't qualify
      expect(containsHtmlMarkup('a < b and b > c')).toBe(false);
    });

    it('detects uppercase tags (case-insensitive)', () => {
      expect(containsHtmlMarkup('<P>hi</P>')).toBe(true);
    });
  });
});

declare const describe: any;
declare const it: any;
declare const expect: any;
