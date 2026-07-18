import { describe, it, expect } from 'vitest';
import { sanitizeInput, isValidImageUrl } from '../../utils/security';

describe('Security Utils', () => {
  describe('sanitizeInput', () => {
    it('should return empty string for falsy input', () => {
      expect(sanitizeInput('')).toBe('');
      expect(sanitizeInput(undefined as unknown as string)).toBe('');
      expect(sanitizeInput(null as unknown as string)).toBe('');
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

    it('should encode ampersands first to avoid double-encoding', () => {
      expect(sanitizeInput('a & b')).toBe('a &amp; b');
      expect(sanitizeInput('&lt;')).toBe('&amp;lt;');
    });

    it('should encode single quotes', () => {
      expect(sanitizeInput("it's")).toBe('it&#039;s');
    });
  });

  describe('isValidImageUrl', () => {
    it('should accept https urls', () => {
      expect(isValidImageUrl('https://example.com/image.jpg')).toBe(true);
    });

    it('should accept http urls', () => {
      expect(isValidImageUrl('http://example.com/image.jpg')).toBe(true);
    });

    it('should accept base64 data image urls', () => {
      expect(isValidImageUrl('data:image/png;base64,iVBORw0KGgo=')).toBe(true);
    });

    it('should reject javascript schemes', () => {
      expect(isValidImageUrl('javascript:alert(1)')).toBe(false);
    });

    it('should reject empty/falsy urls', () => {
      expect(isValidImageUrl('')).toBe(false);
      expect(isValidImageUrl(undefined as unknown as string)).toBe(false);
    });

    it('should reject non-http data schemes', () => {
      expect(isValidImageUrl('data:text/html,<script>')).toBe(false);
    });
  });
});
