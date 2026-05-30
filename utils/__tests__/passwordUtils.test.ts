import { describe, it, expect } from 'vitest';
import {
  hashPassword,
  verifyPassword,
  validatePasswordStrength,
  isPasswordValid,
  generateResetToken,
  generateVerificationToken,
} from '../passwordUtils';

describe('hashPassword', () => {
  it('produces a string with the expected prefix', () => {
    const h = hashPassword('hello');
    expect(h.startsWith('hash_')).toBe(true);
  });

  it('is deterministic for the same input', () => {
    expect(hashPassword('Secret123!')).toBe(hashPassword('Secret123!'));
  });

  it('produces different hashes for different inputs', () => {
    expect(hashPassword('a')).not.toBe(hashPassword('b'));
    expect(hashPassword('password')).not.toBe(hashPassword('Password'));
  });

  it('handles empty input deterministically', () => {
    const a = hashPassword('');
    const b = hashPassword('');
    expect(a).toBe(b);
    expect(a.startsWith('hash_')).toBe(true);
  });
});

describe('verifyPassword', () => {
  it('returns true when password matches its own hash', () => {
    const password = 'CorrectHorse!9';
    expect(verifyPassword(password, hashPassword(password))).toBe(true);
  });

  it('returns false for a mismatched password', () => {
    expect(verifyPassword('a', hashPassword('b'))).toBe(false);
  });

  it('is case-sensitive', () => {
    expect(verifyPassword('Password1!', hashPassword('password1!'))).toBe(false);
  });
});

describe('validatePasswordStrength', () => {
  it('returns score 0 with "ძალიან სუსტი" label for empty input', () => {
    const r = validatePasswordStrength('');
    expect(r.score).toBe(0);
    expect(r.label).toBe('ძალიან სუსტი');
    expect(r.requirements).toEqual({
      minLength: false,
      hasUpperCase: false,
      hasLowerCase: false,
      hasNumber: false,
      hasSpecialChar: false,
    });
  });

  it('flags short lowercase-only password as weak (score 1)', () => {
    const r = validatePasswordStrength('abc');
    expect(r.score).toBe(1);
    expect(r.label).toBe('სუსტი');
    expect(r.requirements.hasLowerCase).toBe(true);
    expect(r.requirements.minLength).toBe(false);
  });

  it('returns medium (score 2) when 3 requirements met', () => {
    // 8+ chars, lower, number -> 3 requirements
    const r = validatePasswordStrength('abcdef12');
    expect(r.score).toBe(2);
    expect(r.label).toBe('საშუალო');
  });

  it('returns strong (score 3) when 4 requirements met', () => {
    // 8+ chars, lower, upper, number -> 4 requirements, no special
    const r = validatePasswordStrength('Abcdef12');
    expect(r.score).toBe(3);
    expect(r.label).toBe('ძლიერი');
  });

  it('returns very strong (score 4) when all 5 requirements met', () => {
    const r = validatePasswordStrength('Abcdef1!');
    expect(r.score).toBe(4);
    expect(r.label).toBe('ძალიან ძლიერი');
    expect(Object.values(r.requirements).every(Boolean)).toBe(true);
  });

  it('exposes a hex color for each strength level', () => {
    expect(validatePasswordStrength('').color).toMatch(/^#[0-9a-f]{6}$/i);
    expect(validatePasswordStrength('Abcdef1!').color).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it('detects each requirement independently', () => {
    const r = validatePasswordStrength('Aa1!aaaa');
    expect(r.requirements).toEqual({
      minLength: true,
      hasUpperCase: true,
      hasLowerCase: true,
      hasNumber: true,
      hasSpecialChar: true,
    });
  });
});

describe('isPasswordValid', () => {
  it('is true only when every requirement is met', () => {
    expect(isPasswordValid('Abcdef1!')).toBe(true);
  });

  it('is false when missing a special char', () => {
    expect(isPasswordValid('Abcdef12')).toBe(false);
  });

  it('is false when too short', () => {
    expect(isPasswordValid('Ab1!')).toBe(false);
  });

  it('is false for empty input', () => {
    expect(isPasswordValid('')).toBe(false);
  });
});

describe('generateResetToken / generateVerificationToken', () => {
  it('reset tokens are prefixed with "reset_"', () => {
    expect(generateResetToken().startsWith('reset_')).toBe(true);
  });

  it('verification tokens are prefixed with "verify_"', () => {
    expect(generateVerificationToken().startsWith('verify_')).toBe(true);
  });

  it('produces unique values across calls', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 50; i++) seen.add(generateResetToken());
    expect(seen.size).toBe(50);
  });

  it('produces unique verification tokens across calls', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 50; i++) seen.add(generateVerificationToken());
    expect(seen.size).toBe(50);
  });
});
