import { sanitizeInput, isValidImageUrl } from '../../utils/security';

describe('Security Utils', () => {
  describe('sanitizeInput', () => {
    it('should return empty string for empty string', () => {
      expect(sanitizeInput('')).toBe('');
    });

    it('should return empty string for null-like falsy input', () => {
      // The function checks `!input` which is true for empty string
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

    it('should encode ampersands first to prevent double-encoding', () => {
      // If & is not encoded first, &lt; would become &amp;lt;
      expect(sanitizeInput('a & b < c')).toBe('a &amp; b &lt; c');
    });

    it('should encode single quotes', () => {
      expect(sanitizeInput("it's")).toBe('it&#039;s');
    });

    it('should encode double quotes', () => {
      expect(sanitizeInput('say "hello"')).toBe('say &quot;hello&quot;');
    });

    it('should encode all five special characters together', () => {
      const input = '<>&"\'';
      const expected = '&lt;&gt;&amp;&quot;&#039;';
      expect(sanitizeInput(input)).toBe(expected);
    });

    it('should handle already-encoded content by double-encoding', () => {
      // sanitizeInput is an encoder, not a validator; already-encoded gets re-encoded
      expect(sanitizeInput('&lt;')).toBe('&amp;lt;');
    });
  });

  describe('isValidImageUrl', () => {
    it('should accept https urls', () => {
      expect(isValidImageUrl('https://example.com/image.jpg')).toBe(true);
    });

    it('should accept http urls', () => {
      expect(isValidImageUrl('http://example.com/image.jpg')).toBe(true);
    });

    it('should accept data:image URLs (base64)', () => {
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

    it('should reject plain text', () => {
      expect(isValidImageUrl('not-a-url')).toBe(false);
    });

    it('should reject data:text URLs', () => {
      expect(isValidImageUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    });
  });
});
