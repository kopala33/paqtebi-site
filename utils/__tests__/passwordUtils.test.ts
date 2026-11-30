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
  it('produces a deterministic hash for the same input', () => {
    expect(hashPassword('hunter2')).toBe(hashPassword('hunter2'));
  });

  it('returns different hashes for different inputs', () => {
    expect(hashPassword('a')).not.toBe(hashPassword('b'));
  });

  it('returns a string prefixed with hash_', () => {
    expect(hashPassword('whatever')).toMatch(/^hash_[a-z0-9]+$/);
  });

  it('handles empty string without throwing', () => {
    expect(hashPassword('')).toMatch(/^hash_[a-z0-9]+$/);
  });
});

describe('verifyPassword', () => {
  it('returns true for matching password+hash pair', () => {
    const h = hashPassword('correct horse battery staple');
    expect(verifyPassword('correct horse battery staple', h)).toBe(true);
  });

  it('returns false for non-matching password', () => {
    const h = hashPassword('correct');
    expect(verifyPassword('wrong', h)).toBe(false);
  });

  it('is case sensitive', () => {
    const h = hashPassword('Password');
    expect(verifyPassword('password', h)).toBe(false);
  });
});

describe('validatePasswordStrength', () => {
  it('scores empty password as 0 (ძალიან სუსტი)', () => {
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

  it('scores 1 (სუსტი) when only 1-2 requirements are met', () => {
    // only lowercase
    expect(validatePasswordStrength('abc').score).toBe(1);
    // lowercase + uppercase
    expect(validatePasswordStrength('aB').score).toBe(1);
  });

  it('scores 2 (საშუალო) when exactly 3 requirements are met', () => {
    // lower + upper + number, but short and no special char
    const r = validatePasswordStrength('aB1');
    expect(r.score).toBe(2);
    expect(r.label).toBe('საშუალო');
  });

  it('scores 3 (ძლიერი) when 4 requirements are met', () => {
    // length>=8 + lower + upper + number, no special
    const r = validatePasswordStrength('Abcdefg1');
    expect(r.score).toBe(3);
    expect(r.label).toBe('ძლიერი');
    expect(r.requirements.minLength).toBe(true);
    expect(r.requirements.hasSpecialChar).toBe(false);
  });

  it('scores 4 (ძალიან ძლიერი) when all 5 requirements are met', () => {
    const r = validatePasswordStrength('Abcdefg1!');
    expect(r.score).toBe(4);
    expect(r.label).toBe('ძალიან ძლიერი');
    expect(r.requirements).toEqual({
      minLength: true,
      hasUpperCase: true,
      hasLowerCase: true,
      hasNumber: true,
      hasSpecialChar: true,
    });
  });

  it('detects each character class independently', () => {
    expect(validatePasswordStrength('abcdefgh').requirements.minLength).toBe(true);
    expect(validatePasswordStrength('abcdefgh').requirements.hasUpperCase).toBe(false);
    expect(validatePasswordStrength('ABC').requirements.hasUpperCase).toBe(true);
    expect(validatePasswordStrength('123').requirements.hasNumber).toBe(true);
    expect(validatePasswordStrength('!@#').requirements.hasSpecialChar).toBe(true);
  });

  it('treats min length boundary strictly at 8', () => {
    expect(validatePasswordStrength('1234567').requirements.minLength).toBe(false);
    expect(validatePasswordStrength('12345678').requirements.minLength).toBe(true);
  });
});

describe('isPasswordValid', () => {
  it('returns true only when every requirement is satisfied', () => {
    expect(isPasswordValid('Abcdefg1!')).toBe(true);
  });

  it('returns false when missing any requirement', () => {
    expect(isPasswordValid('Abcdefg1')).toBe(false); // no special
    expect(isPasswordValid('abcdefg1!')).toBe(false); // no uppercase
    expect(isPasswordValid('ABCDEFG1!')).toBe(false); // no lowercase
    expect(isPasswordValid('Abcdefgh!')).toBe(false); // no number
    expect(isPasswordValid('Abc1!')).toBe(false);     // too short
  });
});

describe('token generators', () => {
  it('reset tokens are prefixed and unique across calls', () => {
    const a = generateResetToken();
    const b = generateResetToken();
    expect(a).toMatch(/^reset_\d+_[a-z0-9]+$/);
    expect(b).toMatch(/^reset_\d+_[a-z0-9]+$/);
    expect(a).not.toBe(b);
  });

  it('verification tokens are prefixed and unique across calls', () => {
    const a = generateVerificationToken();
    const b = generateVerificationToken();
    expect(a).toMatch(/^verify_\d+_[a-z0-9]+$/);
    expect(b).toMatch(/^verify_\d+_[a-z0-9]+$/);
    expect(a).not.toBe(b);
  });

  it('reset and verification tokens use distinct prefixes', () => {
    expect(generateResetToken().startsWith('reset_')).toBe(true);
    expect(generateVerificationToken().startsWith('verify_')).toBe(true);
  });
});
