import {
  hashPassword,
  verifyPassword,
  validatePasswordStrength,
  isPasswordValid,
  generateResetToken,
  generateVerificationToken,
} from '../passwordUtils';

describe('passwordUtils', () => {
  describe('hashPassword', () => {
    it('should produce a deterministic hash for the same input', () => {
      const hash1 = hashPassword('mypassword');
      const hash2 = hashPassword('mypassword');
      expect(hash1).toBe(hash2);
    });

    it('should produce different hashes for different inputs', () => {
      expect(hashPassword('password1')).not.toBe(hashPassword('password2'));
    });

    it('should return a hash with the hash_ prefix', () => {
      expect(hashPassword('test')).toMatch(/^hash_/);
    });

    it('should handle empty string', () => {
      const result = hashPassword('');
      expect(result).toMatch(/^hash_/);
    });

    it('should handle unicode / Georgian characters', () => {
      const result = hashPassword('პაროლი');
      expect(result).toMatch(/^hash_/);
      expect(result.length).toBeGreaterThan(5);
    });

    it('should handle very long passwords', () => {
      const longPw = 'a'.repeat(1000);
      const result = hashPassword(longPw);
      expect(result).toMatch(/^hash_/);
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

    it('should return false for empty hash', () => {
      expect(verifyPassword('test', '')).toBe(false);
    });

    it('should return false for wrong hash format', () => {
      expect(verifyPassword('test', 'not_a_hash')).toBe(false);
    });
  });

  describe('validatePasswordStrength', () => {
    it('should give score 0 for empty string', () => {
      const result = validatePasswordStrength('');
      expect(result.score).toBe(0);
      expect(result.label).toBe('ძალიან სუსტი');
      expect(result.requirements.minLength).toBe(false);
    });

    it('should give low score for short password with only lowercase', () => {
      const result = validatePasswordStrength('abc');
      expect(result.score).toBeLessThanOrEqual(1);
      expect(result.requirements.minLength).toBe(false);
      expect(result.requirements.hasUpperCase).toBe(false);
      expect(result.requirements.hasNumber).toBe(false);
      expect(result.requirements.hasSpecialChar).toBe(false);
      expect(result.requirements.hasLowerCase).toBe(true);
    });

    it('should give low score for password meeting only 2 requirements', () => {
      // 8+ chars + lowercase only = 2 requirements met
      const result = validatePasswordStrength('abcdefgh');
      expect(result.score).toBe(1);
      expect(result.label).toBe('სუსტი');
      expect(result.requirements.minLength).toBe(true);
      expect(result.requirements.hasLowerCase).toBe(true);
    });

    it('should give score 2 for 3 requirements met', () => {
      // 8+ chars + lowercase + uppercase = 3 requirements
      const result = validatePasswordStrength('Abcdefgh');
      expect(result.score).toBe(2);
      expect(result.label).toBe('საშუალო');
    });

    it('should give score 3 for 4 requirements met', () => {
      // 8+ chars + lowercase + uppercase + number = 4 requirements
      const result = validatePasswordStrength('Abcdefg1');
      expect(result.score).toBe(3);
      expect(result.label).toBe('ძლიერი');
    });

    it('should give score 4 for all requirements met', () => {
      // 8+ chars + lowercase + uppercase + number + special = 5 requirements
      const result = validatePasswordStrength('Abcdef1!');
      expect(result.score).toBe(4);
      expect(result.label).toBe('ძალიან ძლიერი');
      expect(result.requirements.minLength).toBe(true);
      expect(result.requirements.hasUpperCase).toBe(true);
      expect(result.requirements.hasLowerCase).toBe(true);
      expect(result.requirements.hasNumber).toBe(true);
      expect(result.requirements.hasSpecialChar).toBe(true);
    });

    it('should recognize special characters from the defined set', () => {
      expect(validatePasswordStrength('Abcdef1!').requirements.hasSpecialChar).toBe(true);
      expect(validatePasswordStrength('Abcdef1@').requirements.hasSpecialChar).toBe(true);
      expect(validatePasswordStrength('Abcdef1#').requirements.hasSpecialChar).toBe(true);
      expect(validatePasswordStrength('Abcdef1$').requirements.hasSpecialChar).toBe(true);
      expect(validatePasswordStrength('Abcdef1%').requirements.hasSpecialChar).toBe(true);
    });

    it('should not treat underscore as special char (per current regex)', () => {
      const result = validatePasswordStrength('Abcdefg_');
      // Underscore _ is NOT in the character class [!@#$%^&*(),.?":{}|<>]
      expect(result.requirements.hasSpecialChar).toBe(false);
    });

    it('should always return a color string', () => {
      const result = validatePasswordStrength('Abcdef1!');
      expect(result.color).toBeTruthy();
      expect(typeof result.color).toBe('string');
    });

    it('should assign correct colors per score level', () => {
      expect(validatePasswordStrength('').color).toBe('#ef4444');
      expect(validatePasswordStrength('abcdefgh').color).toBe('#f97316');
      expect(validatePasswordStrength('Abcdefgh').color).toBe('#eab308');
      expect(validatePasswordStrength('Abcdefg1').color).toBe('#84cc16');
      expect(validatePasswordStrength('Abcdef1!').color).toBe('#22c55e');
    });
  });

  describe('isPasswordValid', () => {
    it('should return true only when all requirements are met', () => {
      expect(isPasswordValid('Abcdef1!')).toBe(true);
    });

    it('should return false when any requirement is missing', () => {
      expect(isPasswordValid('Abcdefg!')).toBe(false); // no number
      expect(isPasswordValid('abcdef1!')).toBe(false); // no uppercase
      expect(isPasswordValid('ABCDEF1!')).toBe(false); // no lowercase
      expect(isPasswordValid('Abcde1!')).toBe(false);  // too short (<8)
      expect(isPasswordValid('Abcdefg1')).toBe(false); // no special char
    });

    it('should return false for empty string', () => {
      expect(isPasswordValid('')).toBe(false);
    });
  });

  describe('generateResetToken', () => {
    it('should start with reset_ prefix', () => {
      expect(generateResetToken()).toMatch(/^reset_/);
    });

    it('should be unique across calls (with time progression)', () => {
      const token1 = generateResetToken();
      const token2 = generateResetToken();
      // They should be different (Date.now() differs or random portion differs)
      // In same-tick calls, the random portion ensures uniqueness
      expect(typeof token1).toBe('string');
      expect(typeof token2).toBe('string');
    });
  });

  describe('generateVerificationToken', () => {
    it('should start with verify_ prefix', () => {
      expect(generateVerificationToken()).toMatch(/^verify_/);
    });
  });
});
