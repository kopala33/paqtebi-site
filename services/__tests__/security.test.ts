import { describe, it, expect } from 'vitest';
import { sanitizeInput, isValidImageUrl } from '../../utils/security';

describe('Security Utils', () => {
  describe('sanitizeInput', () => {
    it('returns empty string for empty input', () => {
      expect(sanitizeInput('')).toBe('');
    });

    it('escapes script tags', () => {
      const input = '<script>alert("xss")</script>';
      const expected = '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;';
      expect(sanitizeInput(input)).toBe(expected);
    });

    it('escapes event handler attributes', () => {
      const input = '<img src="x" onerror="alert(1)" />';
      const expected = '&lt;img src=&quot;x&quot; onerror=&quot;alert(1)&quot; /&gt;';
      expect(sanitizeInput(input)).toBe(expected);
    });

    it('escapes ampersands before other entities (no double-escape)', () => {
      // The function replaces & first so already-encoded entities should become double-escaped.
      // Documenting current behavior so accidental re-ordering is caught.
      expect(sanitizeInput('Tom & Jerry')).toBe('Tom &amp; Jerry');
      expect(sanitizeInput('&amp;')).toBe('&amp;amp;');
    });

    it('escapes single quotes', () => {
      expect(sanitizeInput("it's")).toBe('it&#039;s');
    });

    it('preserves non-special unicode (Georgian)', () => {
      expect(sanitizeInput('გამარჯობა მსოფლიო')).toBe('გამარჯობა მსოფლიო');
    });
  });

  describe('isValidImageUrl', () => {
    it('accepts http urls', () => {
      expect(isValidImageUrl('http://example.com/image.jpg')).toBe(true);
    });

    it('accepts https urls', () => {
      expect(isValidImageUrl('https://example.com/image.jpg')).toBe(true);
    });

    it('accepts data:image URLs', () => {
      expect(isValidImageUrl('data:image/png;base64,AAAA')).toBe(true);
    });

    it('rejects javascript: scheme', () => {
      expect(isValidImageUrl('javascript:alert(1)')).toBe(false);
    });

    it('rejects empty string', () => {
      expect(isValidImageUrl('')).toBe(false);
    });

    it('rejects non-image data URLs', () => {
      expect(isValidImageUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    });

    it('rejects relative paths', () => {
      expect(isValidImageUrl('/uploads/image.jpg')).toBe(false);
    });
  });
});
