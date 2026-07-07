import { describe, it, expect } from 'vitest';
import {
  hashPassword,
  verifyPassword,
  validatePasswordStrength,
  isPasswordValid,
} from '../../utils/passwordUtils';

describe('passwordUtils', () => {
  describe('hashPassword', () => {
    it('should produce a consistent hash for the same input', () => {
      const hash1 = hashPassword('mypassword');
      const hash2 = hashPassword('mypassword');
      expect(hash1).toBe(hash2);
    });

    it('should produce different hashes for different inputs', () => {
      expect(hashPassword('password1')).not.toBe(hashPassword('password2'));
    });

    it('should return a string with hash_ prefix', () => {
      const hash = hashPassword('test');
      expect(hash.startsWith('hash_')).toBe(true);
    });

    it('should handle empty string', () => {
      const hash = hashPassword('');
      expect(hash.startsWith('hash_')).toBe(true);
      expect(hash.length).toBeGreaterThan(5);
    });
  });

  describe('verifyPassword', () => {
    it('should return true for matching password and hash', () => {
      const hash = hashPassword('correct-password');
      expect(verifyPassword('correct-password', hash)).toBe(true);
    });

    it('should return false for non-matching password', () => {
      const hash = hashPassword('correct-password');
      expect(verifyPassword('wrong-password', hash)).toBe(false);
    });

    it('should return false for empty hash', () => {
      expect(verifyPassword('password', '')).toBe(false);
    });

    it('should return false for corrupted hash', () => {
      const hash = hashPassword('password');
      expect(verifyPassword('password', hash + 'x')).toBe(false);
    });
  });

  describe('validatePasswordStrength', () => {
    it('should score 0 for empty password', () => {
      const result = validatePasswordStrength('');
      expect(result.score).toBe(0);
      expect(result.label).toBe('ძალიან სუსტი');
      expect(result.requirements.minLength).toBe(false);
    });

    it('should score 1 for password meeting only 1 requirement', () => {
      const result = validatePasswordStrength('a');
      expect(result.score).toBe(1);
      expect(result.requirements.hasLowerCase).toBe(true);
    });

    it('should score 1 for password meeting only 1-2 requirements', () => {
      const result = validatePasswordStrength('abcdef');
      expect(result.score).toBe(1);
      expect(result.label).toBe('სუსტი');
      expect(result.requirements.hasLowerCase).toBe(true);
      expect(result.requirements.minLength).toBe(false);
    });

    it('should score 2 for 3 met requirements', () => {
      const result = validatePasswordStrength('Abcdefgh');
      expect(result.score).toBe(2);
      expect(result.label).toBe('საშუალო');
      expect(result.requirements.hasLowerCase).toBe(true);
      expect(result.requirements.hasUpperCase).toBe(true);
      expect(result.requirements.minLength).toBe(true);
      expect(result.requirements.hasNumber).toBe(false);
    });

    it('should score 3 for 4 met requirements', () => {
      const result = validatePasswordStrength('Abcdefgh1');
      expect(result.score).toBe(3);
      expect(result.label).toBe('ძლიერი');
      expect(result.requirements.hasUpperCase).toBe(true);
      expect(result.requirements.hasLowerCase).toBe(true);
      expect(result.requirements.minLength).toBe(true);
      expect(result.requirements.hasNumber).toBe(true);
      expect(result.requirements.hasSpecialChar).toBe(false);
    });

    it('should score 4 for all 5 requirements met', () => {
      const result = validatePasswordStrength('Abcdefg1!');
      expect(result.score).toBe(4);
      expect(result.label).toBe('ძალიან ძლიერი');
      expect(Object.values(result.requirements).every(Boolean)).toBe(true);
    });

    it('should detect special characters correctly', () => {
      const result = validatePasswordStrength('Password1@');
      expect(result.requirements.hasSpecialChar).toBe(true);
    });

    it('should detect numbers in password', () => {
      const result = validatePasswordStrength('Password1');
      expect(result.requirements.hasNumber).toBe(true);
    });

    it('should fail minLength for 7-character password', () => {
      const result = validatePasswordStrength('Abcdef1');
      expect(result.requirements.minLength).toBe(false);
    });

    it('should pass minLength for 8-character password', () => {
      const result = validatePasswordStrength('Abcdef1!');
      expect(result.requirements.minLength).toBe(true);
    });
  });

  describe('isPasswordValid', () => {
    it('should return true only when all requirements are met', () => {
      expect(isPasswordValid('Abcdefg1!')).toBe(true);
    });

    it('should return false when missing special char', () => {
      expect(isPasswordValid('Abcdefg1')).toBe(false);
    });

    it('should return false when too short', () => {
      expect(isPasswordValid('Ab1!')).toBe(false);
    });

    it('should return false for empty password', () => {
      expect(isPasswordValid('')).toBe(false);
    });

    it('should return false when missing uppercase', () => {
      expect(isPasswordValid('abcdefg1!')).toBe(false);
    });
  });
});
