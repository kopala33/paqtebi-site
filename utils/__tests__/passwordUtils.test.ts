import { describe, it, expect } from 'vitest';
import {
  hashPassword,
  verifyPassword,
  validatePasswordStrength,
  isPasswordValid,
  generateResetToken,
  generateVerificationToken,
} from '../passwordUtils';

describe('passwordUtils', () => {
  describe('hashPassword / verifyPassword', () => {
    it('produces a deterministic hash for the same input', () => {
      expect(hashPassword('hunter2')).toBe(hashPassword('hunter2'));
    });

    it('produces different hashes for different inputs', () => {
      expect(hashPassword('hunter2')).not.toBe(hashPassword('hunter3'));
    });

    it('prefixes hash output with "hash_"', () => {
      expect(hashPassword('abc')).toMatch(/^hash_[0-9a-z]+$/);
    });

    it('verifyPassword returns true when password matches the hash', () => {
      const h = hashPassword('SecretPass1!');
      expect(verifyPassword('SecretPass1!', h)).toBe(true);
    });

    it('verifyPassword returns false when password does not match', () => {
      const h = hashPassword('SecretPass1!');
      expect(verifyPassword('WrongPass1!', h)).toBe(false);
    });

    it('handles empty password input', () => {
      const h = hashPassword('');
      expect(typeof h).toBe('string');
      expect(verifyPassword('', h)).toBe(true);
    });
  });

  describe('validatePasswordStrength', () => {
    it('returns score 0 for empty password', () => {
      const result = validatePasswordStrength('');
      expect(result.score).toBe(0);
      expect(result.label).toBe('ძალიან სუსტი');
      expect(result.requirements).toEqual({
        minLength: false,
        hasUpperCase: false,
        hasLowerCase: false,
        hasNumber: false,
        hasSpecialChar: false,
      });
    });

    it('returns score 1 when 1-2 requirements are met', () => {
      // Only lowercase
      expect(validatePasswordStrength('abc').score).toBe(1);
      // lowercase + number
      expect(validatePasswordStrength('abc1').score).toBe(1);
    });

    it('returns score 2 when exactly 3 requirements are met', () => {
      // lowercase + uppercase + number
      const result = validatePasswordStrength('Abc1');
      expect(result.score).toBe(2);
      expect(result.label).toBe('საშუალო');
    });

    it('returns score 3 when 4 requirements are met', () => {
      // Has length, upper, lower, number but no special
      const result = validatePasswordStrength('Abcdefg1');
      expect(result.score).toBe(3);
      expect(result.label).toBe('ძლიერი');
      expect(result.requirements.minLength).toBe(true);
      expect(result.requirements.hasSpecialChar).toBe(false);
    });

    it('returns score 4 when all 5 requirements are met', () => {
      const result = validatePasswordStrength('Abcdefg1!');
      expect(result.score).toBe(4);
      expect(result.label).toBe('ძალიან ძლიერი');
      expect(result.requirements).toEqual({
        minLength: true,
        hasUpperCase: true,
        hasLowerCase: true,
        hasNumber: true,
        hasSpecialChar: true,
      });
    });

    it('flags minLength only when password has 8+ characters', () => {
      expect(validatePasswordStrength('Abc1!').requirements.minLength).toBe(false);
      expect(validatePasswordStrength('Abcdef12').requirements.minLength).toBe(true);
    });

    it('detects each character class independently', () => {
      const all = validatePasswordStrength('aB3!xyzZ');
      expect(all.requirements.hasUpperCase).toBe(true);
      expect(all.requirements.hasLowerCase).toBe(true);
      expect(all.requirements.hasNumber).toBe(true);
      expect(all.requirements.hasSpecialChar).toBe(true);
    });
  });

  describe('isPasswordValid', () => {
    it('returns true only when every requirement is met', () => {
      expect(isPasswordValid('Abcdefg1!')).toBe(true);
    });

    it('returns false when missing any requirement', () => {
      expect(isPasswordValid('Abcdefg1')).toBe(false); // no special
      expect(isPasswordValid('Abcdefg!')).toBe(false); // no number
      expect(isPasswordValid('abcdefg1!')).toBe(false); // no uppercase
      expect(isPasswordValid('ABCDEFG1!')).toBe(false); // no lowercase
      expect(isPasswordValid('Ab1!')).toBe(false); // too short
      expect(isPasswordValid('')).toBe(false);
    });
  });

  describe('token generators', () => {
    it('generateResetToken produces a "reset_" prefixed string', () => {
      const t = generateResetToken();
      expect(t).toMatch(/^reset_\d+_[a-z0-9]+$/);
    });

    it('generateVerificationToken produces a "verify_" prefixed string', () => {
      const t = generateVerificationToken();
      expect(t).toMatch(/^verify_\d+_[a-z0-9]+$/);
    });

    it('produces distinct reset tokens on successive calls', () => {
      const a = generateResetToken();
      const b = generateResetToken();
      expect(a).not.toBe(b);
    });
  });
});
