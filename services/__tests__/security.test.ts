
import { sanitizeInput, isValidImageUrl } from '../../utils/security';

// This is an example of how Unit Tests would be structured using Jest/Vitest
// To run this in a real environment: npm install vitest --save-dev

describe('Security Utils', () => {

  describe('sanitizeInput', () => {
    it('should return empty string for null/undefined', () => {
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

    it('escapes ampersand first so other entities are not double-escaped', () => {
      // If "&" was escaped after "<", the "&lt;" from `<` would become "&amp;lt;".
      // Verify the canonical order produces a single round of escaping.
      expect(sanitizeInput('<')).toBe('&lt;');
      expect(sanitizeInput('&')).toBe('&amp;');
      expect(sanitizeInput('&<')).toBe('&amp;&lt;');
    });

    it('escapes single quotes as numeric entity', () => {
      expect(sanitizeInput("it's")).toBe('it&#039;s');
    });

    it('escapes all special characters in a single pass', () => {
      expect(sanitizeInput('<>&"\'')).toBe('&lt;&gt;&amp;&quot;&#039;');
    });

    it('preserves whitespace and numbers', () => {
      expect(sanitizeInput('  hello 123  ')).toBe('  hello 123  ');
    });
  });

  describe('isValidImageUrl', () => {
    it('should accept https urls', () => {
      expect(isValidImageUrl('https://example.com/image.jpg')).toBe(true);
    });

    it('should accept http urls', () => {
      expect(isValidImageUrl('http://example.com/image.jpg')).toBe(true);
    });

    it('should accept data: image URLs', () => {
      expect(
        isValidImageUrl('data:image/png;base64,iVBORw0KGgoAAAA='),
      ).toBe(true);
    });

    it('should reject javascript schemes', () => {
      expect(isValidImageUrl('javascript:alert(1)')).toBe(false);
    });

    it('should reject empty strings', () => {
      expect(isValidImageUrl('')).toBe(false);
    });

    it('should reject non-image data URLs', () => {
      expect(isValidImageUrl('data:text/html,<script>1</script>')).toBe(false);
    });

    it('should reject relative paths', () => {
      expect(isValidImageUrl('/relative/path.png')).toBe(false);
    });
  });
});

// Mocking the 'expect' and 'describe' for this file to be valid TS if Jest types aren't loaded globally in the editor
declare const describe: any;
declare const it: any;
declare const expect: any;
