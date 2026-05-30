import { describe, it, expect } from 'vitest';
import { sanitizeInput, isValidImageUrl } from '../security';

describe('sanitizeInput', () => {
  it('returns empty string for empty input', () => {
    expect(sanitizeInput('')).toBe('');
  });

  it('returns empty string for falsy input (cast)', () => {
    // null/undefined are not in the type, but the function guards with `if (!input)`
    expect(sanitizeInput(null as unknown as string)).toBe('');
    expect(sanitizeInput(undefined as unknown as string)).toBe('');
  });

  it('escapes script tags', () => {
    expect(sanitizeInput('<script>alert("xss")</script>')).toBe(
      '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;',
    );
  });

  it('escapes event handler attributes', () => {
    expect(sanitizeInput('<img src="x" onerror="alert(1)" />')).toBe(
      '&lt;img src=&quot;x&quot; onerror=&quot;alert(1)&quot; /&gt;',
    );
  });

  it('escapes ampersand before other entity replacements (no double-encoding)', () => {
    // & must be replaced first so that subsequent replacements do not double-encode it.
    expect(sanitizeInput('Tom & Jerry')).toBe('Tom &amp; Jerry');
    expect(sanitizeInput('<a href="?x=1&y=2">')).toBe(
      '&lt;a href=&quot;?x=1&amp;y=2&quot;&gt;',
    );
  });

  it('escapes single quotes to numeric entity', () => {
    expect(sanitizeInput("it's")).toBe('it&#039;s');
  });

  it('preserves multi-byte unicode characters (Georgian)', () => {
    expect(sanitizeInput('გამარჯობა მსოფლიო')).toBe('გამარჯობა მსოფლიო');
  });

  it('preserves newlines and tabs verbatim', () => {
    expect(sanitizeInput('line1\nline2\tend')).toBe('line1\nline2\tend');
  });

  it('does not modify safe alphanumeric strings', () => {
    expect(sanitizeInput('Hello World 123')).toBe('Hello World 123');
  });
});

describe('isValidImageUrl', () => {
  it('accepts https urls', () => {
    expect(isValidImageUrl('https://example.com/image.jpg')).toBe(true);
  });

  it('accepts http urls', () => {
    expect(isValidImageUrl('http://example.com/image.jpg')).toBe(true);
  });

  it('accepts data:image URLs (base64)', () => {
    expect(
      isValidImageUrl('data:image/png;base64,iVBORw0KGgoAAAANSUhEUg='),
    ).toBe(true);
  });

  it('rejects javascript: scheme', () => {
    expect(isValidImageUrl('javascript:alert(1)')).toBe(false);
  });

  it('rejects empty string', () => {
    expect(isValidImageUrl('')).toBe(false);
  });

  it('rejects unrelated data URLs (non-image)', () => {
    expect(isValidImageUrl('data:text/html,<script>')).toBe(false);
  });

  it('rejects relative paths', () => {
    expect(isValidImageUrl('/assets/logo.png')).toBe(false);
    expect(isValidImageUrl('./logo.png')).toBe(false);
  });
});
