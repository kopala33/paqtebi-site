import {
  normalizeArticleHtml,
  stripHtmlToText,
  containsHtmlMarkup,
} from '../articleHtml';
import { describe, it, expect } from 'vitest';

describe('articleHtml', () => {
  describe('normalizeArticleHtml', () => {
    it('should return empty string for empty input', () => {
      expect(normalizeArticleHtml('')).toBe('');
    });

    it('should remove inline style attributes with double quotes', () => {
      const html = '<p style="color: red;">text</p>';
      expect(normalizeArticleHtml(html)).toBe('<p>text</p>');
    });

    it('should remove inline style attributes with single quotes', () => {
      const html = "<p style='color: red;'>text</p>";
      expect(normalizeArticleHtml(html)).toBe('<p>text</p>');
    });

    it('should remove inline style attributes without quotes', () => {
      const html = '<p style=color:red>text</p>';
      expect(normalizeArticleHtml(html)).toBe('<p>text</p>');
    });

    it('should remove ql-bg-* and ql-color-* classes but keep other classes', () => {
      const html = '<span class="ql-color-red my-class">text</span>';
      const result = normalizeArticleHtml(html);
      expect(result).toContain('my-class');
      expect(result).not.toContain('ql-color-red');
    });

    it('should remove the class attribute entirely when only ql- classes remain', () => {
      const html = '<span class="ql-bg-blue ql-color-red">text</span>';
      const result = normalizeArticleHtml(html);
      expect(result).not.toContain('class=');
      expect(result).toContain('text');
    });

    it('should remove bgcolor attributes with quotes', () => {
      const html = '<td bgcolor="#ffffff">cell</td>';
      expect(normalizeArticleHtml(html)).not.toContain('bgcolor');
    });

    it('should remove bgcolor attributes without quotes', () => {
      const html = '<td bgcolor=red>cell</td>';
      expect(normalizeArticleHtml(html)).not.toContain('bgcolor');
    });

    it('should convert <mark> tags to <span>', () => {
      const html = '<mark>highlighted</mark>';
      expect(normalizeArticleHtml(html)).toBe('<span>highlighted</span>');
    });

    it('should convert <mark> with attributes to <span>', () => {
      const html = '<mark style="background:yellow">text</mark>';
      expect(normalizeArticleHtml(html)).toBe('<span>text</span>');
    });

    it('should handle complex HTML with multiple issues', () => {
      const html = '<p style="font-size:18px"><span class="ql-color-red">styled</span> and <mark>marked</mark></p>';
      const result = normalizeArticleHtml(html);
      expect(result).not.toContain('style=');
      expect(result).not.toContain('ql-color-red');
      expect(result).toContain('<span>styled</span>');
      expect(result).toContain('<span>marked</span>');
    });
  });

  describe('stripHtmlToText', () => {
    it('should return empty string for empty input', () => {
      expect(stripHtmlToText('')).toBe('');
    });

    it('should strip all HTML tags', () => {
      expect(stripHtmlToText('<p>Hello <b>world</b></p>')).toBe('Hello world');
    });

    it('should decode &nbsp;', () => {
      expect(stripHtmlToText('hello&nbsp;world')).toBe('hello world');
    });

    it('should decode &amp;', () => {
      expect(stripHtmlToText('a&amp;b')).toBe('a&b');
    });

    it('should decode &lt; and &gt;', () => {
      expect(stripHtmlToText('&lt;tag&gt;')).toBe('<tag>');
    });

    it('should decode &quot;', () => {
      expect(stripHtmlToText('she said &quot;hi&quot;')).toBe('she said "hi"');
    });

    it('should decode &#039;', () => {
      expect(stripHtmlToText("it&#039;s")).toBe("it's");
    });

    it('should collapse multiple whitespace', () => {
      expect(stripHtmlToText('hello   world')).toBe('hello world');
    });

    it('should trim leading and trailing whitespace', () => {
      expect(stripHtmlToText('  hello  ')).toBe('hello');
    });

    it('should first normalize then strip', () => {
      const html = '<p style="color:red">styled <span class="ql-bg-blue">text</span></p>';
      expect(stripHtmlToText(html)).toBe('styled text');
    });
  });

  describe('containsHtmlMarkup', () => {
    it('should return true for HTML with tags', () => {
      expect(containsHtmlMarkup('<p>text</p>')).toBe(true);
    });

    it('should return false for plain text', () => {
      expect(containsHtmlMarkup('just text')).toBe(false);
    });

    it('should return true for self-closing tags', () => {
      expect(containsHtmlMarkup('<br/>')).toBe(true);
    });

    it('should return false for plain angle brackets that are not tags', () => {
      expect(containsHtmlMarkup('3 > 2')).toBe(false);
    });

    it('should return true for opening tag only', () => {
      expect(containsHtmlMarkup('<div>content')).toBe(true);
    });
  });
});
