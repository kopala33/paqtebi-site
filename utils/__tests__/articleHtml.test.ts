import {
  normalizeArticleHtml,
  stripHtmlToText,
  containsHtmlMarkup,
} from '../articleHtml';

describe('articleHtml', () => {
  describe('normalizeArticleHtml', () => {
    it('should return empty string for falsy input', () => {
      expect(normalizeArticleHtml('')).toBe('');
    });

    it('should remove inline style attributes with double quotes', () => {
      const html = '<p style="color: red; font-size: 20px;">Hello</p>';
      const result = normalizeArticleHtml(html);
      expect(result).toBe('<p>Hello</p>');
    });

    it('should remove inline style attributes with single quotes', () => {
      const html = "<p style='color: red'>Hello</p>";
      const result = normalizeArticleHtml(html);
      expect(result).toBe('<p>Hello</p>');
    });

    it('should remove unquoted style attributes', () => {
      const html = '<p style=color:red>Hello</p>';
      const result = normalizeArticleHtml(html);
      expect(result).toBe('<p>Hello</p>');
    });

    it('should remove bgcolor attributes with double quotes', () => {
      const html = '<td bgcolor="#ff0000">cell</td>';
      expect(normalizeArticleHtml(html)).toBe('<td>cell</td>');
    });

    it('should remove bgcolor attributes with single quotes', () => {
      const html = "<td bgcolor='#ff0000'>cell</td>";
      expect(normalizeArticleHtml(html)).toBe('<td>cell</td>');
    });

    it('should remove bgcolor attributes without quotes', () => {
      const html = '<td bgcolor=red>cell</td>';
      expect(normalizeArticleHtml(html)).toBe('<td>cell</td>');
    });

    it('should filter out ql-color- and ql-bg- classes but keep others', () => {
      const html = '<span class="ql-color-red important ql-bg-blue">text</span>';
      const result = normalizeArticleHtml(html);
      expect(result).toBe('<span class="important">text</span>');
    });

    it('should remove class attribute entirely when only ql- classes remain', () => {
      const html = '<span class="ql-color-red ql-bg-blue">text</span>';
      const result = normalizeArticleHtml(html);
      expect(result).toBe('<span>text</span>');
    });

    it('should preserve legitimate class names', () => {
      const html = '<div class="article-content highlight">text</div>';
      const result = normalizeArticleHtml(html);
      expect(result).toBe('<div class="article-content highlight">text</div>');
    });

    it('should convert <mark> tags to <span>', () => {
      const html = '<mark>highlighted</mark>';
      expect(normalizeArticleHtml(html)).toBe('<span>highlighted</span>');
    });

    it('should convert <mark> with attributes to <span>', () => {
      const html = '<mark style="background:yellow">highlighted</mark>';
      // style should be stripped AND mark → span
      expect(normalizeArticleHtml(html)).toBe('<span>highlighted</span>');
    });

    it('should handle closing </mark> tags', () => {
      const html = 'before<mark>mid</mark>after';
      expect(normalizeArticleHtml(html)).toBe('before<span>mid</span>after');
    });

    it('should handle multiple style and class removals in one document', () => {
      const html = '<h1 style="font-size:2em" class="ql-color-red title">Title</h1><p style="margin:10px">Body</p>';
      const result = normalizeArticleHtml(html);
      expect(result).toBe('<h1 class="title">Title</h1><p>Body</p>');
    });
  });

  describe('stripHtmlToText', () => {
    it('should return empty string for falsy input', () => {
      expect(stripHtmlToText('')).toBe('');
    });

    it('should strip all HTML tags', () => {
      const html = '<p>Hello <strong>World</strong></p>';
      expect(stripHtmlToText(html)).toBe('Hello World');
    });

    it('should decode common HTML entities', () => {
      const html = '&amp; &lt; &gt; &quot; &#039;';
      expect(stripHtmlToText(html)).toBe('& < > " \'');
    });

    it('should decode &nbsp; to space', () => {
      const html = 'Hello&nbsp;World';
      expect(stripHtmlToText(html)).toBe('Hello World');
    });

    it('should collapse multiple whitespace into single space', () => {
      const html = '<p>Hello</p>  <p>World</p>';
      expect(stripHtmlToText(html)).toBe('Hello World');
    });

    it('should trim leading/trailing whitespace', () => {
      const html = '  <p>Hello</p>  ';
      expect(stripHtmlToText(html)).toBe('Hello');
    });

    it('should first normalize then strip', () => {
      // Style should be removed first, then HTML tags stripped
      const html = '<p style="color:red">Hello</p>';
      expect(stripHtmlToText(html)).toBe('Hello');
    });

    it('should handle nested HTML correctly', () => {
      const html = '<div><p>Paragraph <a href="#">link</a></p></div>';
      expect(stripHtmlToText(html)).toBe('Paragraph link');
    });
  });

  describe('containsHtmlMarkup', () => {
    it('should return false for plain text', () => {
      expect(containsHtmlMarkup('Hello World')).toBe(false);
    });

    it('should return true for HTML tags', () => {
      expect(containsHtmlMarkup('<p>Hello</p>')).toBe(true);
    });

    it('should return true for self-closing tags', () => {
      expect(containsHtmlMarkup('<br/>')).toBe(true);
    });

    it('should return true for opening tag only', () => {
      expect(containsHtmlMarkup('<div>content')).toBe(true);
    });

    it('should return false for text that looks like HTML but isnt (angle brackets)', () => {
      // "3 > 2" should be false — no opening tag pattern
      expect(containsHtmlMarkup('3 > 2')).toBe(false);
    });

    it('should return true for any valid HTML element', () => {
      expect(containsHtmlMarkup('<span>text</span>')).toBe(true);
      expect(containsHtmlMarkup('<a href="#">link</a>')).toBe(true);
      expect(containsHtmlMarkup('<img src="x"/>')).toBe(true);
    });
  });
});
