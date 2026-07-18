import { describe, it, expect } from 'vitest';
import {
  hashPassword,
  verifyPassword,
  validatePasswordStrength,
  isPasswordValid,
  generateResetToken,
  generateVerificationToken,
} from '../../utils/passwordUtils';

describe('passwordUtils', () => {
  describe('hashPassword', () => {
    it('is deterministic for the same input', () => {
      expect(hashPassword('mypassword')).toBe(hashPassword('mypassword'));
    });

    it('produces different hashes for different inputs', () => {
      expect(hashPassword('password1')).not.toBe(hashPassword('password2'));
    });

    it('returns a string prefixed with hash_', () => {
      expect(hashPassword('test').startsWith('hash_')).toBe(true);
    });

    it('handles empty string without throwing', () => {
      const hash = hashPassword('');
      expect(hash.startsWith('hash_')).toBe(true);
      expect(hash.length).toBeGreaterThan('hash_'.length);
    });
  });

  describe('verifyPassword', () => {
    it('returns true for a matching password and hash', () => {
      const hash = hashPassword('correct-password');
      expect(verifyPassword('correct-password', hash)).toBe(true);
    });

    it('returns false for a non-matching password', () => {
      const hash = hashPassword('correct-password');
      expect(verifyPassword('wrong-password', hash)).toBe(false);
    });

    it('returns false for an empty hash', () => {
      expect(verifyPassword('password', '')).toBe(false);
    });

    it('returns false for a corrupted hash', () => {
      const hash = hashPassword('password');
      expect(verifyPassword('password', `${hash}x`)).toBe(false);
    });
  });

  describe('validatePasswordStrength', () => {
    it('scores 0 for an empty password', () => {
      const result = validatePasswordStrength('');
      expect(result.score).toBe(0);
      expect(result.label).toBe('ძალიან სუსტი');
      expect(result.requirements.minLength).toBe(false);
    });

    it('scores 1 when only two requirements are met', () => {
      // minLength + hasLowerCase -> 2 met -> score 1 (სუსტი)
      const result = validatePasswordStrength('password');
      expect(result.score).toBe(1);
      expect(result.label).toBe('სუსტი');
      expect(result.requirements.minLength).toBe(true);
      expect(result.requirements.hasLowerCase).toBe(true);
      expect(result.requirements.hasUpperCase).toBe(false);
      expect(result.requirements.hasNumber).toBe(false);
      expect(result.requirements.hasSpecialChar).toBe(false);
    });

    it('scores 2 when three requirements are met', () => {
      // minLength + hasLowerCase + hasNumber -> 3 met -> score 2
      const result = validatePasswordStrength('password1');
      expect(result.score).toBe(2);
      expect(result.label).toBe('საშუალო');
    });

    it('scores 3 when four requirements are met', () => {
      // minLength + lower + upper + number -> 4 met -> score 3
      const result = validatePasswordStrength('Password1');
      expect(result.score).toBe(3);
      expect(result.label).toBe('ძლიერი');
      expect(result.requirements.hasSpecialChar).toBe(false);
    });

    it('scores 4 when all five requirements are met', () => {
      const result = validatePasswordStrength('Password1!');
      expect(result.score).toBe(4);
      expect(result.label).toBe('ძალიან ძლიერი');
      expect(Object.values(result.requirements).every(Boolean)).toBe(true);
    });

    it('scores 0 when no requirements are met (non-empty, no usable chars)', () => {
      // Whitespace only: length < 8 and no letter/number/special char.
      const result = validatePasswordStrength('   ');
      expect(result.score).toBe(0);
      expect(result.label).toBe('ძალიან სუსტი');
    });

    it('scores 1 for a single lowercase letter (one requirement met)', () => {
      const result = validatePasswordStrength('a');
      expect(result.score).toBe(1);
      expect(result.label).toBe('სუსტი');
    });
  });

  describe('isPasswordValid', () => {
    it('returns true only when every requirement is met', () => {
      expect(isPasswordValid('Password1!')).toBe(true);
    });

    it('returns false when a requirement is missing', () => {
      expect(isPasswordValid('password1')).toBe(false); // no upper, no special
      expect(isPasswordValid('')).toBe(false);
    });
  });

  describe('token generators', () => {
    it('generateResetToken produces a reset_ prefixed token', () => {
      const token = generateResetToken();
      expect(token.startsWith('reset_')).toBe(true);
    });

    it('generateVerificationToken produces a verify_ prefixed token', () => {
      const token = generateVerificationToken();
      expect(token.startsWith('verify_')).toBe(true);
    });

    it('tokens are reasonably unique across calls', () => {
      const tokens = new Set(
        Array.from({ length: 20 }, () => generateResetToken()),
      );
      // Random component should make all 20 unique.
      expect(tokens.size).toBe(20);
    });
  });
});
