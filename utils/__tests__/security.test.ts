import { describe, it, expect } from 'vitest';
import { sanitizeInput, isValidImageUrl } from '../security';

describe('sanitizeInput', () => {
  it('returns empty string for empty input', () => {
    expect(sanitizeInput('')).toBe('');
  });

  it('returns empty string for null-ish input', () => {
    // The function explicitly guards `!input`, so undefined/null behave like ''.
    expect(sanitizeInput(undefined as unknown as string)).toBe('');
    expect(sanitizeInput(null as unknown as string)).toBe('');
  });

  it('escapes < and > in script tags', () => {
    expect(sanitizeInput('<script>alert(1)</script>')).toBe(
      '&lt;script&gt;alert(1)&lt;/script&gt;'
    );
  });

  it('escapes double and single quotes', () => {
    expect(sanitizeInput(`"hello"`)).toBe('&quot;hello&quot;');
    expect(sanitizeInput("it's")).toBe('it&#039;s');
  });

  it('escapes ampersand first so existing entities are not double-decoded ambiguously', () => {
    // & MUST be replaced before <, > otherwise sequences like &lt; would become &amp;lt;
    // i.e. encoding must be idempotent-friendly for downstream display.
    expect(sanitizeInput('Tom & Jerry')).toBe('Tom &amp; Jerry');
  });

  it('escapes event handler attributes without unescaping them', () => {
    expect(sanitizeInput('<img src="x" onerror="alert(1)" />')).toBe(
      '&lt;img src=&quot;x&quot; onerror=&quot;alert(1)&quot; /&gt;'
    );
  });

  it('preserves non-ASCII characters (Georgian)', () => {
    expect(sanitizeInput('გამარჯობა მსოფლიო')).toBe('გამარჯობა მსოფლიო');
  });

  it('preserves plain text without dangerous chars', () => {
    expect(sanitizeInput('Hello world 123')).toBe('Hello world 123');
  });
});

describe('isValidImageUrl', () => {
  it('rejects empty input', () => {
    expect(isValidImageUrl('')).toBe(false);
  });

  it('accepts https URLs', () => {
    expect(isValidImageUrl('https://example.com/image.jpg')).toBe(true);
  });

  it('accepts http URLs', () => {
    expect(isValidImageUrl('http://example.com/image.jpg')).toBe(true);
  });

  it('accepts data:image URLs', () => {
    expect(isValidImageUrl('data:image/png;base64,AAAA')).toBe(true);
  });

  it('rejects javascript: scheme', () => {
    expect(isValidImageUrl('javascript:alert(1)')).toBe(false);
  });

  it('rejects data URLs that are not images', () => {
    expect(isValidImageUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
  });

  it('rejects relative or unknown schemes', () => {
    expect(isValidImageUrl('/local/path.png')).toBe(false);
    expect(isValidImageUrl('ftp://example.com/x.png')).toBe(false);
  });
});
