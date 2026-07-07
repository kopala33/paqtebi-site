import { sanitizeInput, isValidImageUrl } from '../../utils/security';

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

    it('should sanitize ampersands', () => {
      expect(sanitizeInput('a&b')).toBe('a&amp;b');
    });

    it('should sanitize single quotes', () => {
      expect(sanitizeInput("it's")).toBe('it&#039;s');
    });

    it('should handle multiple special characters', () => {
      const input = '<div class="test">&"\'</div>';
      const result = sanitizeInput(input);
      expect(result).not.toContain('<');
      expect(result).not.toContain('>');
      expect(result).not.toContain('"');
      expect(result).not.toContain("'");
      expect(result).toContain('&amp;');
    });

    it('should sanitize nested script tags', () => {
      const input = '<<script>script>alert(1)</script>';
      expect(sanitizeInput(input)).not.toContain('<script>');
    });
  });

  describe('isValidImageUrl', () => {
    it('should accept https urls', () => {
      expect(isValidImageUrl('https://example.com/image.jpg')).toBe(true);
    });

    it('should accept http urls', () => {
      expect(isValidImageUrl('http://example.com/image.jpg')).toBe(true);
    });

    it('should reject javascript schemes', () => {
      expect(isValidImageUrl('javascript:alert(1)')).toBe(false);
    });

    it('should reject empty string', () => {
      expect(isValidImageUrl('')).toBe(false);
    });

    it('should accept data:image urls', () => {
      expect(isValidImageUrl('data:image/png;base64,abc123')).toBe(true);
    });

    it('should reject data urls that are not images', () => {
      expect(isValidImageUrl('data:text/html,<h1>hi</h1>')).toBe(false);
    });

    it('should reject ftp urls', () => {
      expect(isValidImageUrl('ftp://example.com/image.jpg')).toBe(false);
    });

    it('should reject vbscript scheme', () => {
      expect(isValidImageUrl('vbscript:msgbox(1)')).toBe(false);
    });
  });
});
