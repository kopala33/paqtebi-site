import { describe, it, expect } from 'vitest';
import {
  normalizeArticleHtml,
  stripHtmlToText,
  containsHtmlMarkup,
} from '../../utils/articleHtml';

describe('articleHtml', () => {
  describe('normalizeArticleHtml', () => {
    it('returns empty string for falsy input', () => {
      expect(normalizeArticleHtml('')).toBe('');
      expect(normalizeArticleHtml(undefined as unknown as string)).toBe('');
    });

    it('removes inline style attributes with double quotes', () => {
      expect(normalizeArticleHtml('<p style="color: red;">Hello</p>')).toBe(
        '<p>Hello</p>',
      );
    });

    it('removes inline style attributes with single quotes', () => {
      expect(normalizeArticleHtml("<p style='color: red;'>Hello</p>")).toBe(
        '<p>Hello</p>',
      );
    });

    it('removes inline style attributes without quotes', () => {
      expect(normalizeArticleHtml('<p style=color:red>Hello</p>')).toBe(
        '<p>Hello</p>',
      );
    });

    it('strips ql-color and ql-bg classes but preserves others', () => {
      const result = normalizeArticleHtml(
        '<span class="ql-color-red my-custom other">text</span>',
      );
      expect(result).toContain('my-custom');
      expect(result).toContain('other');
      expect(result).not.toContain('ql-color-red');
    });

    it('removes the class attribute entirely when only ql- classes remain', () => {
      const result = normalizeArticleHtml(
        '<span class="ql-color-red ql-bg-blue">text</span>',
      );
      expect(result).not.toContain('class');
      expect(result).toContain('text');
    });

    it('removes bgcolor attributes with double quotes', () => {
      const result = normalizeArticleHtml('<td bgcolor="#ffffff">cell</td>');
      expect(result).not.toContain('bgcolor');
      expect(result).toContain('cell');
    });

    it('removes bgcolor attributes without quotes', () => {
      const result = normalizeArticleHtml('<td bgcolor=red>cell</td>');
      expect(result).not.toContain('bgcolor');
      expect(result).toContain('cell');
    });

    it('replaces mark tags with span tags', () => {
      expect(normalizeArticleHtml('<mark>highlighted</mark>')).toBe(
        '<span>highlighted</span>',
      );
    });

    it('replaces mark tags that carry attributes', () => {
      const result = normalizeArticleHtml(
        '<mark style="background:yellow">text</mark>',
      );
      expect(result).toContain('<span>');
      expect(result).toContain('</span>');
      expect(result).not.toContain('style');
    });

    it('handles complex mixed content', () => {
      const result = normalizeArticleHtml(
        '<p style="font-size:12px" class="ql-color-red content"><mark>text</mark></p>',
      );
      expect(result).not.toContain('style');
      expect(result).not.toContain('ql-color-red');
      expect(result).toContain('content');
      expect(result).toContain('<span>text</span>');
    });
  });

  describe('stripHtmlToText', () => {
    it('returns empty string for falsy input', () => {
      expect(stripHtmlToText('')).toBe('');
      expect(stripHtmlToText(undefined as unknown as string)).toBe('');
    });

    it('strips all HTML tags', () => {
      expect(stripHtmlToText('<p>Hello <b>World</b></p>')).toBe('Hello World');
    });

    it('decodes HTML entities back to characters', () => {
      expect(stripHtmlToText('&lt;script&gt;alert(1)&lt;/script&gt;')).toBe(
        '<script>alert(1)</script>',
      );
    });

    it('decodes &nbsp; entities', () => {
      expect(stripHtmlToText('Hello&nbsp;World')).toBe('Hello World');
    });

    it('decodes &amp; entities', () => {
      expect(stripHtmlToText('&amp;')).toBe('&');
    });

    it('decodes &quot; and &#039; entities', () => {
      expect(stripHtmlToText('&quot;quote&quot; &#039;apos&#039;')).toBe(
        '"quote" \'apos\'',
      );
    });

    it('collapses multiple spaces and trims', () => {
      expect(stripHtmlToText('<p>Hello</p>   <p>World</p>')).toBe(
        'Hello World',
      );
      expect(stripHtmlToText('  <p>Hello</p>  ')).toBe('Hello');
    });

    it('handles nested tags with inline styles', () => {
      expect(
        stripHtmlToText(
          '<div style="color:red"><p style="font-size:14px">text</p></div>',
        ),
      ).toBe('text');
    });
  });

  describe('containsHtmlMarkup', () => {
    it('returns true for HTML tags', () => {
      expect(containsHtmlMarkup('<p>Hello</p>')).toBe(true);
    });

    it('returns false for plain text', () => {
      expect(containsHtmlMarkup('Hello World')).toBe(false);
    });

    it('returns false for empty string', () => {
      expect(containsHtmlMarkup('')).toBe(false);
    });

    it('returns true for self-closing tags', () => {
      expect(containsHtmlMarkup('<br/>')).toBe(true);
    });

    it('returns false for bare angle brackets that are not tags', () => {
      expect(containsHtmlMarkup('3 > 2')).toBe(false);
    });

    it('returns true for a div with attributes', () => {
      expect(containsHtmlMarkup('<div class="test">content</div>')).toBe(true);
    });
  });
});
