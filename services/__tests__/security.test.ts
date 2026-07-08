import { sanitizeInput, isValidImageUrl } from '../../utils/security';
import { describe, it, expect } from 'vitest';

describe('Security Utils', () => {
  describe('sanitizeInput', () => {
    it('should return empty string for empty string', () => {
      expect(sanitizeInput('')).toBe('');
    });

    it('should sanitize basic HTML tags', () => {
      const input = '<script>alert("xss")</script>';
      const expected = '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;';
      expect(sanitizeInput(input)).toBe(expected);
    });

    it('should sanitize event handlers', () => {
      const input = '<img src="x" onerror="alert(1)" />';
      const expected = '&lt;img src=&quot;x&quot; onerror=&quot;alert(1)&quot; /&gt;';
      expect(sanitizeInput(input)).toBe(expected);
    });

    it('should preserve safe text', () => {
      const input = 'გამარჯობა მსოფლიო';
      expect(sanitizeInput(input)).toBe('გამარჯობა მსოფლიო');
    });

    it('should sanitize ampersands first to prevent double-encoding', () => {
      expect(sanitizeInput('a&b')).toBe('a&amp;b');
    });

    it('should sanitize single quotes', () => {
      expect(sanitizeInput("it's")).toBe('it&#039;s');
    });

    it('should sanitize angle brackets', () => {
      expect(sanitizeInput('1<2>3')).toBe('1&lt;2&gt;3');
    });

    it('should not allow bypass via nested entities', () => {
      const input = '&lt;script&gt;';
      expect(sanitizeInput(input)).toBe('&amp;lt;script&amp;gt;');
    });
  });

  describe('isValidImageUrl', () => {
    it('should accept https urls', () => {
      expect(isValidImageUrl('https://example.com/image.jpg')).toBe(true);
    });

    it('should accept http urls', () => {
      expect(isValidImageUrl('http://example.com/image.png')).toBe(true);
    });

    it('should accept data:image urls', () => {
      expect(isValidImageUrl('data:image/png;base64,abc123')).toBe(true);
    });

    it('should reject javascript schemes', () => {
      expect(isValidImageUrl('javascript:alert(1)')).toBe(false);
    });

    it('should reject empty string', () => {
      expect(isValidImageUrl('')).toBe(false);
    });

    it('should reject ftp urls', () => {
      expect(isValidImageUrl('ftp://example.com/image.jpg')).toBe(false);
    });

    it('should reject data:text urls', () => {
      expect(isValidImageUrl('data:text/html,<h1>hi</h1>')).toBe(false);
    });
  });
});
