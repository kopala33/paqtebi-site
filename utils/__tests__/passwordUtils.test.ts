import {
  hashPassword,
  verifyPassword,
  validatePasswordStrength,
  isPasswordValid,
  generateResetToken,
  generateVerificationToken,
} from '../passwordUtils';

// Follows the convention in services/__tests__/security.test.ts:
// tests are authored as specs and the test-runner globals are declared as
// `any` so the file type-checks without a configured Jest/Vitest install.

describe('passwordUtils', () => {
  describe('hashPassword', () => {
    it('returns a string with the hash_ prefix', () => {
      const hash = hashPassword('Sup3rSecret!');
      expect(typeof hash).toBe('string');
      expect(hash.startsWith('hash_')).toBe(true);
    });

    it('is deterministic for the same input', () => {
      expect(hashPassword('abc123')).toBe(hashPassword('abc123'));
    });

    it('produces different hashes for different inputs', () => {
      expect(hashPassword('password1')).not.toBe(hashPassword('password2'));
    });

    it('handles empty string without throwing', () => {
      const hash = hashPassword('');
      expect(hash.startsWith('hash_')).toBe(true);
    });
  });

  describe('verifyPassword', () => {
    it('returns true when password matches its hash', () => {
      const password = 'CorrectHorseBattery!';
      expect(verifyPassword(password, hashPassword(password))).toBe(true);
    });

    it('returns false when password does not match', () => {
      const hash = hashPassword('original');
      expect(verifyPassword('different', hash)).toBe(false);
    });

    it('is case sensitive', () => {
      const hash = hashPassword('MyPassword');
      expect(verifyPassword('mypassword', hash)).toBe(false);
    });
  });

  describe('validatePasswordStrength', () => {
    it('returns the weakest score for empty input', () => {
      const result = validatePasswordStrength('');
      expect(result.score).toBe(0);
      expect(result.requirements.minLength).toBe(false);
      expect(result.requirements.hasUpperCase).toBe(false);
      expect(result.requirements.hasLowerCase).toBe(false);
      expect(result.requirements.hasNumber).toBe(false);
      expect(result.requirements.hasSpecialChar).toBe(false);
    });

    it('detects minLength only when length is >= 8', () => {
      expect(validatePasswordStrength('1234567').requirements.minLength).toBe(false);
      expect(validatePasswordStrength('12345678').requirements.minLength).toBe(true);
    });

    it('detects each character class independently', () => {
      const r = validatePasswordStrength('Aa1!aaaa').requirements;
      expect(r.hasUpperCase).toBe(true);
      expect(r.hasLowerCase).toBe(true);
      expect(r.hasNumber).toBe(true);
      expect(r.hasSpecialChar).toBe(true);
      expect(r.minLength).toBe(true);
    });

    it('returns score 1 when 1-2 requirements are met', () => {
      // length only
      expect(validatePasswordStrength('aaaaaaaa').score).toBe(1);
      // length + lower
      expect(validatePasswordStrength('a').score).toBe(1);
    });

    it('returns score 2 when exactly 3 requirements are met', () => {
      // length + lower + upper
      expect(validatePasswordStrength('Aaaaaaaa').score).toBe(2);
    });

    it('returns score 3 when exactly 4 requirements are met', () => {
      // length + lower + upper + number
      expect(validatePasswordStrength('Aaaaaaa1').score).toBe(3);
    });

    it('returns score 4 when all five requirements are met', () => {
      expect(validatePasswordStrength('Aaaaaaa1!').score).toBe(4);
    });

    it('produces a label and color for every score', () => {
      const inputs = ['', 'a', 'Aa', 'Aa1', 'Aa1!', 'Aaaaaaa1!'];
      for (const input of inputs) {
        const result = validatePasswordStrength(input);
        expect(typeof result.label).toBe('string');
        expect(result.label.length > 0).toBe(true);
        expect(/^#[0-9a-f]{6}$/i.test(result.color)).toBe(true);
      }
    });
  });

  describe('isPasswordValid', () => {
    it('is true only when every requirement is satisfied', () => {
      expect(isPasswordValid('Aaaaaaa1!')).toBe(true);
    });

    it('is false when any single requirement is missing', () => {
      expect(isPasswordValid('aaaaaaa1!')).toBe(false); // no uppercase
      expect(isPasswordValid('AAAAAAA1!')).toBe(false); // no lowercase
      expect(isPasswordValid('Aaaaaaaa!')).toBe(false); // no number
      expect(isPasswordValid('Aaaaaaa11')).toBe(false); // no special
      expect(isPasswordValid('Aa1!')).toBe(false);      // too short
    });
  });

  describe('token generators', () => {
    it('reset tokens carry the reset_ prefix and are unique', () => {
      const a = generateResetToken();
      const b = generateResetToken();
      expect(a.startsWith('reset_')).toBe(true);
      expect(b.startsWith('reset_')).toBe(true);
      expect(a).not.toBe(b);
    });

    it('verification tokens carry the verify_ prefix and are unique', () => {
      const a = generateVerificationToken();
      const b = generateVerificationToken();
      expect(a.startsWith('verify_')).toBe(true);
      expect(b.startsWith('verify_')).toBe(true);
      expect(a).not.toBe(b);
    });
  });
});

declare const describe: any;
declare const it: any;
declare const expect: any;
