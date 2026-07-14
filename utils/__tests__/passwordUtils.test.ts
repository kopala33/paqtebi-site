import {
  hashPassword,
  verifyPassword,
  validatePasswordStrength,
  isPasswordValid,
  generateResetToken,
  generateVerificationToken,
} from '../passwordUtils';
import { describe, it, expect, vi } from 'vitest';

describe('passwordUtils', () => {
  describe('hashPassword', () => {
    it('should produce a deterministic hash for the same input', () => {
      expect(hashPassword('mypassword')).toBe(hashPassword('mypassword'));
    });

    it('should produce different hashes for different inputs', () => {
      expect(hashPassword('password1')).not.toBe(hashPassword('password2'));
    });

    it('should return a string prefixed with hash_', () => {
      expect(hashPassword('test')).toMatch(/^hash_[a-z0-9]+$/);
    });

    it('should handle empty string', () => {
      expect(hashPassword('')).toMatch(/^hash_[a-z0-9]+$/);
    });
  });

  describe('verifyPassword', () => {
    it('should return true for matching password and hash', () => {
      const hash = hashPassword('correctpassword');
      expect(verifyPassword('correctpassword', hash)).toBe(true);
    });

    it('should return false for non-matching password', () => {
      const hash = hashPassword('correctpassword');
      expect(verifyPassword('wrongpassword', hash)).toBe(false);
    });

    it('should return false for tampered hash', () => {
      const hash = hashPassword('correctpassword');
      expect(verifyPassword('correctpassword', hash + 'x')).toBe(false);
    });
  });

  describe('validatePasswordStrength', () => {
    it('should score 0 for empty password', () => {
      const result = validatePasswordStrength('');
      expect(result.score).toBe(0);
      expect(result.label).toBe('ძალიან სუსტი');
      expect(result.requirements.minLength).toBe(false);
    });

    it('should score 1 for short password with one requirement met', () => {
      const result = validatePasswordStrength('abc');
      expect(result.score).toBe(1);
      expect(result.label).toBe('სუსტი');
    });

    it('should score 2 for medium password meeting 3 requirements', () => {
      const result = validatePasswordStrength('Abcdefgh1');
      expect(result.score).toBeGreaterThanOrEqual(2);
    });

    it('should score 3 for strong password meeting 4 requirements', () => {
      const result = validatePasswordStrength('Abcdefgh1!');
      expect(result.score).toBeGreaterThanOrEqual(3);
    });

    it('should score 4 for very strong password meeting all requirements', () => {
      const result = validatePasswordStrength('Abcdefgh1!');
      expect(result.score).toBe(4);
      expect(result.label).toBe('ძალიან ძლიერი');
      expect(result.requirements.minLength).toBe(true);
      expect(result.requirements.hasUpperCase).toBe(true);
      expect(result.requirements.hasLowerCase).toBe(true);
      expect(result.requirements.hasNumber).toBe(true);
      expect(result.requirements.hasSpecialChar).toBe(true);
    });

    it('should detect missing uppercase', () => {
      const result = validatePasswordStrength('abcdefgh1!');
      expect(result.requirements.hasUpperCase).toBe(false);
    });

    it('should detect missing lowercase', () => {
      const result = validatePasswordStrength('ABCDEFGH1!');
      expect(result.requirements.hasLowerCase).toBe(false);
    });

    it('should detect missing number', () => {
      const result = validatePasswordStrength('Abcdefgh!');
      expect(result.requirements.hasNumber).toBe(false);
    });

    it('should detect missing special character', () => {
      const result = validatePasswordStrength('Abcdefgh1');
      expect(result.requirements.hasSpecialChar).toBe(false);
    });

    it('should detect too short password', () => {
      const result = validatePasswordStrength('Ab1!');
      expect(result.requirements.minLength).toBe(false);
    });

    it('should return color for each strength level', () => {
      expect(validatePasswordStrength('').color).toBeTruthy();
      expect(validatePasswordStrength('Abcdefgh1!').color).toBeTruthy();
    });
  });

  describe('isPasswordValid', () => {
    it('should return true for password meeting all requirements', () => {
      expect(isPasswordValid('Abcdefgh1!')).toBe(true);
    });

    it('should return false for password missing requirements', () => {
      expect(isPasswordValid('abc')).toBe(false);
    });

    it('should return false for empty password', () => {
      expect(isPasswordValid('')).toBe(false);
    });

    it('should return false for password with only some requirements', () => {
      expect(isPasswordValid('abcdefgh')).toBe(false);
    });
  });

  describe('generateResetToken', () => {
    it('should produce a token prefixed with reset_', () => {
      expect(generateResetToken()).toMatch(/^reset_\d+_[a-z0-9]+$/);
    });

    it('should produce unique tokens', () => {
      const t1 = generateResetToken();
      const t2 = generateResetToken();
      expect(t1).not.toBe(t2);
    });
  });

  describe('generateVerificationToken', () => {
    it('should produce a token prefixed with verify_', () => {
      expect(generateVerificationToken()).toMatch(/^verify_\d+_[a-z0-9]+$/);
    });

    it('should produce unique tokens', () => {
      const t1 = generateVerificationToken();
      const t2 = generateVerificationToken();
      expect(t1).not.toBe(t2);
    });
  });
});
