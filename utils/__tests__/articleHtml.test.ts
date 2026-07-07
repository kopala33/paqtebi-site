import { describe, it, expect } from 'vitest';
import {
  normalizeArticleHtml,
  stripHtmlToText,
  containsHtmlMarkup,
} from '../../utils/articleHtml';

describe('articleHtml', () => {
  describe('normalizeArticleHtml', () => {
    it('should return empty string for empty input', () => {
      expect(normalizeArticleHtml('')).toBe('');
    });

    it('should remove inline style attributes with double quotes', () => {
      const input = '<p style="color: red;">Hello</p>';
      const result = normalizeArticleHtml(input);
      expect(result).toBe('<p>Hello</p>');
    });

    it('should remove inline style attributes with single quotes', () => {
      const input = "<p style='color: red;'>Hello</p>";
      const result = normalizeArticleHtml(input);
      expect(result).toBe('<p>Hello</p>');
    });

    it('should remove inline style attributes without quotes', () => {
      const input = '<p style=color:red>Hello</p>';
      const result = normalizeArticleHtml(input);
      expect(result).toBe('<p>Hello</p>');
    });

    it('should strip ql-color and ql-bg classes but preserve others', () => {
      const input = '<span class="ql-color-red my-custom other">text</span>';
      const result = normalizeArticleHtml(input);
      expect(result).toContain('my-custom');
      expect(result).toContain('other');
      expect(result).not.toContain('ql-color-red');
    });

    it('should remove class attribute entirely when only ql- classes remain', () => {
      const input = '<span class="ql-color-red ql-bg-blue">text</span>';
      const result = normalizeArticleHtml(input);
      expect(result).not.toContain('class');
    });

    it('should remove bgcolor attributes with double quotes', () => {
      const input = '<td bgcolor="#ffffff">cell</td>';
      const result = normalizeArticleHtml(input);
      expect(result).not.toContain('bgcolor');
      expect(result).toContain('cell');
    });

    it('should replace mark tags with span tags', () => {
      const input = '<mark>highlighted</mark>';
      const result = normalizeArticleHtml(input);
      expect(result).toBe('<span>highlighted</span>');
    });

    it('should replace mark tags with attributes', () => {
      const input = '<mark style="background:yellow">text</mark>';
      const result = normalizeArticleHtml(input);
      expect(result).toContain('<span>');
      expect(result).toContain('</span>');
      expect(result).not.toContain('style');
    });

    it('should handle complex mixed content', () => {
      const input = '<p style="font-size:12px" class="ql-color-red content"><mark>text</mark></p>';
      const result = normalizeArticleHtml(input);
      expect(result).not.toContain('style');
      expect(result).not.toContain('ql-color-red');
      expect(result).toContain('content');
      expect(result).toContain('<span>text</span>');
    });
  });

  describe('stripHtmlToText', () => {
    it('should return empty string for empty input', () => {
      expect(stripHtmlToText('')).toBe('');
    });

    it('should strip all HTML tags', () => {
      const input = '<p>Hello <b>World</b></p>';
      expect(stripHtmlToText(input)).toBe('Hello World');
    });

    it('should decode HTML entities', () => {
      const input = '&lt;script&gt;alert(1)&lt;/script&gt;';
      expect(stripHtmlToText(input)).toBe('<script>alert(1)</script>');
    });

    it('should decode &nbsp; entities', () => {
      const input = 'Hello&nbsp;World';
      expect(stripHtmlToText(input)).toBe('Hello World');
    });

    it('should decode &amp; entities', () => {
      expect(stripHtmlToText('&amp;')).toBe('&');
    });

    it('should collapse multiple spaces', () => {
      const input = '<p>Hello</p>   <p>World</p>';
      expect(stripHtmlToText(input)).toBe('Hello World');
    });

    it('should trim whitespace', () => {
      const input = '  <p>Hello</p>  ';
      expect(stripHtmlToText(input)).toBe('Hello');
    });

    it('should handle nested tags with inline styles', () => {
      const input = '<div style="color:red"><p style="font-size:14px">text</p></div>';
      expect(stripHtmlToText(input)).toBe('text');
    });
  });

  describe('containsHtmlMarkup', () => {
    it('should return true for HTML tags', () => {
      expect(containsHtmlMarkup('<p>Hello</p>')).toBe(true);
    });

    it('should return false for plain text', () => {
      expect(containsHtmlMarkup('Hello World')).toBe(false);
    });

    it('should return false for empty string', () => {
      expect(containsHtmlMarkup('')).toBe(false);
    });

    it('should return true for self-closing tags', () => {
      expect(containsHtmlMarkup('<br/>')).toBe(true);
    });

    it('should return false for angle brackets that are not tags', () => {
      expect(containsHtmlMarkup('3 > 2')).toBe(false);
    });

    it('should return true for div with attributes', () => {
      expect(containsHtmlMarkup('<div class="test">content</div>')).toBe(true);
    });
  });
});
