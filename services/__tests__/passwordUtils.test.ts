import {
  hashPassword,
  verifyPassword,
  validatePasswordStrength,
  isPasswordValid,
  generateResetToken,
  generateVerificationToken,
} from '../../utils/passwordUtils';

// Follows the placeholder pattern from security.test.ts.
// To execute: npm install vitest --save-dev, then `vitest run`.

describe('passwordUtils', () => {
  describe('hashPassword', () => {
    it('produces a deterministic hash for the same input', () => {
      expect(hashPassword('SuperSecret1!')).toBe(hashPassword('SuperSecret1!'));
    });

    it('produces different hashes for different inputs', () => {
      expect(hashPassword('passwordA')).not.toBe(hashPassword('passwordB'));
    });

    it('prefixes the hash with "hash_"', () => {
      expect(hashPassword('anything')).toMatch(/^hash_[0-9a-z]+$/);
    });

    it('handles empty input without throwing', () => {
      expect(() => hashPassword('')).not.toThrow();
      expect(hashPassword('')).toMatch(/^hash_/);
    });

    it('handles non-ASCII (Georgian) characters', () => {
      const hash = hashPassword('პაროლი123!');
      expect(hash).toMatch(/^hash_/);
      expect(hash).toBe(hashPassword('პაროლი123!'));
    });
  });

  describe('verifyPassword', () => {
    it('returns true when the password matches the hash', () => {
      const password = 'Correct!123';
      expect(verifyPassword(password, hashPassword(password))).toBe(true);
    });

    it('returns false when the password does not match', () => {
      expect(verifyPassword('wrong', hashPassword('right'))).toBe(false);
    });

    it('returns false for empty password against non-matching hash', () => {
      expect(verifyPassword('', hashPassword('something'))).toBe(false);
    });

    it('is case-sensitive', () => {
      expect(verifyPassword('Password1', hashPassword('password1'))).toBe(false);
    });
  });

  describe('validatePasswordStrength', () => {
    it('scores empty password as very weak (0)', () => {
      const result = validatePasswordStrength('');
      expect(result.score).toBe(0);
      expect(result.label).toBe('ძალიან სუსტი');
      expect(result.requirements.minLength).toBe(false);
      expect(result.requirements.hasUpperCase).toBe(false);
      expect(result.requirements.hasLowerCase).toBe(false);
      expect(result.requirements.hasNumber).toBe(false);
      expect(result.requirements.hasSpecialChar).toBe(false);
    });

    it('scores 1-2 satisfied requirements as weak (1)', () => {
      // only hasLowerCase satisfied
      const result = validatePasswordStrength('abc');
      expect(result.score).toBe(1);
      expect(result.label).toBe('სუსტი');
    });

    it('scores exactly 3 requirements as medium (2)', () => {
      // hasLowerCase + hasUpperCase + hasNumber
      const result = validatePasswordStrength('Abc1');
      expect(result.score).toBe(2);
      expect(result.label).toBe('საშუალო');
    });

    it('scores exactly 4 requirements as strong (3)', () => {
      // length>=8 + upper + lower + number, no special
      const result = validatePasswordStrength('Abcdefg1');
      expect(result.score).toBe(3);
      expect(result.label).toBe('ძლიერი');
    });

    it('scores all 5 requirements as very strong (4)', () => {
      const result = validatePasswordStrength('Abcdefg1!');
      expect(result.score).toBe(4);
      expect(result.label).toBe('ძალიან ძლიერი');
      expect(result.requirements.minLength).toBe(true);
      expect(result.requirements.hasUpperCase).toBe(true);
      expect(result.requirements.hasLowerCase).toBe(true);
      expect(result.requirements.hasNumber).toBe(true);
      expect(result.requirements.hasSpecialChar).toBe(true);
    });

    it('detects each special char from the allowed set', () => {
      const specials = '!@#$%^&*(),.?":{}|<>';
      for (const ch of specials) {
        const result = validatePasswordStrength(`Abcdefg1${ch}`);
        expect(result.requirements.hasSpecialChar).toBe(true);
      }
    });

    it('treats 7-character password as failing minLength', () => {
      const result = validatePasswordStrength('Abcdef1');
      expect(result.requirements.minLength).toBe(false);
    });

    it('treats 8-character password as passing minLength', () => {
      const result = validatePasswordStrength('Abcdefg1');
      expect(result.requirements.minLength).toBe(true);
    });
  });

  describe('isPasswordValid', () => {
    it('returns true only when every requirement is satisfied', () => {
      expect(isPasswordValid('Abcdefg1!')).toBe(true);
    });

    it('returns false when special char is missing', () => {
      expect(isPasswordValid('Abcdefg1')).toBe(false);
    });

    it('returns false for empty', () => {
      expect(isPasswordValid('')).toBe(false);
    });

    it('returns false when below minimum length even if all categories present', () => {
      expect(isPasswordValid('Ab1!')).toBe(false);
    });
  });

  describe('token generators', () => {
    it('reset tokens are unique across calls', () => {
      const a = generateResetToken();
      const b = generateResetToken();
      expect(a).not.toBe(b);
    });

    it('reset tokens are prefixed', () => {
      expect(generateResetToken()).toMatch(/^reset_\d+_[a-z0-9]+$/);
    });

    it('verification tokens are unique across calls', () => {
      const a = generateVerificationToken();
      const b = generateVerificationToken();
      expect(a).not.toBe(b);
    });

    it('verification tokens are prefixed', () => {
      expect(generateVerificationToken()).toMatch(/^verify_\d+_[a-z0-9]+$/);
    });
  });
});

declare const describe: any;
declare const it: any;
declare const expect: any;
