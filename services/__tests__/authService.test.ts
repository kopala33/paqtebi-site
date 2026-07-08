import {
  registerAdmin,
  loginAdmin,
  requestPasswordReset,
  verifyResetToken,
  resetPassword,
  verifyEmail,
  checkAdminAuth,
  getCurrentAdmin,
  logoutAdmin,
  getAdminAccounts,
  registerPublicUser,
  loginPublicUser,
  getPublicCurrentUser,
  logoutPublicUser,
  getRegisteredUsers,
} from '../authService';
import { beforeEach, describe, it, expect, vi } from 'vitest';

describe('authService', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('Admin Registration', () => {
    it('should register a new admin with valid credentials', () => {
      const result = registerAdmin('admin1', 'admin@test.com', 'Abcdefgh1!');
      expect(result.success).toBe(true);
      expect(result.admin).toBeDefined();
      expect(result.admin?.username).toBe('admin1');
      expect(result.admin?.email).toBe('admin@test.com');
      expect((result.admin as any)?.passwordHash).toBeUndefined();
    });

    it('should reject registration with missing fields', () => {
      expect(registerAdmin('', 'a@b.com', 'Abcdefgh1!').success).toBe(false);
      expect(registerAdmin('user', '', 'Abcdefgh1!').success).toBe(false);
      expect(registerAdmin('user', 'a@b.com', '').success).toBe(false);
    });

    it('should reject weak passwords', () => {
      const result = registerAdmin('admin2', 'admin2@test.com', 'abc');
      expect(result.success).toBe(false);
    });

    it('should reject duplicate username', () => {
      registerAdmin('admin1', 'a@b.com', 'Abcdefgh1!');
      const result = registerAdmin('admin1', 'different@test.com', 'Abcdefgh1!');
      expect(result.success).toBe(false);
    });

    it('should reject duplicate email', () => {
      registerAdmin('admin1', 'same@test.com', 'Abcdefgh1!');
      const result = registerAdmin('admin2', 'same@test.com', 'Abcdefgh1!');
      expect(result.success).toBe(false);
    });

    it('should store verification token on new admin', () => {
      const result = registerAdmin('newadmin', 'new@test.com', 'Abcdefgh1!');
      expect(result.success).toBe(true);
      const accounts = getAdminAccounts();
      const admin = accounts.find(a => a.username === 'newadmin');
      expect(admin?.emailVerified).toBe(false);
      expect(admin?.verificationToken).toBeTruthy();
    });

    it('should not expose passwordHash in response', () => {
      const result = registerAdmin('safetest', 'safe@test.com', 'Abcdefgh1!');
      expect(JSON.stringify(result.admin)).not.toContain('passwordHash');
    });
  });

  describe('Admin Login', () => {
    const registerAndLogin = (username = 'testadmin', password = 'Abcdefgh1!') => {
      registerAdmin(username, `${username}@test.com`, password);
      return loginAdmin(username, password);
    };

    it('should login with correct credentials', () => {
      const result = registerAndLogin();
      expect(result.success).toBe(true);
      expect(result.admin).toBeDefined();
    });

    it('should reject login with wrong password', () => {
      registerAdmin('testadmin', 'test@test.com', 'Abcdefgh1!');
      const result = loginAdmin('testadmin', 'wrongpassword');
      expect(result.success).toBe(false);
    });

    it('should reject login for non-existent user', () => {
      const result = loginAdmin('nonexistent', 'Abcdefgh1!');
      expect(result.success).toBe(false);
    });

    it('should be case-insensitive for username', () => {
      registerAdmin('TestAdmin', 'test@test.com', 'Abcdefgh1!');
      const result = loginAdmin('testadmin', 'Abcdefgh1!');
      expect(result.success).toBe(true);
    });

    it('should trim whitespace from username', () => {
      registerAdmin('admin', 'admin@test.com', 'Abcdefgh1!');
      const result = loginAdmin('  admin  ', 'Abcdefgh1!');
      expect(result.success).toBe(true);
    });

    it('should lock account after 5 failed attempts', () => {
      registerAdmin('locktest', 'lock@test.com', 'Abcdefgh1!');
      for (let i = 0; i < 4; i++) {
        loginAdmin('locktest', 'wrong');
      }
      const fifth = loginAdmin('locktest', 'wrong');
      expect(fifth.success).toBe(false);
      expect(fifth.message).toContain('დაიბლოკა');

      const locked = loginAdmin('locktest', 'Abcdefgh1!');
      expect(locked.success).toBe(false);
      expect(locked.message).toContain('დაბლოკილია');
    });

    it('should reset failed attempts on successful login', () => {
      registerAdmin('resettest', 'reset@test.com', 'Abcdefgh1!');
      loginAdmin('resettest', 'wrong');
      loginAdmin('resettest', 'wrong');
      loginAdmin('resettest', 'Abcdefgh1!');

      const accounts = getAdminAccounts();
      const admin = accounts.find(a => a.username === 'resettest');
      expect(admin?.failedLoginAttempts).toBe(0);
    });

    it('should set admin auth session on successful login', () => {
      registerAndLogin();
      expect(checkAdminAuth()).toBe(true);
    });

    it('should store current admin on successful login', () => {
      registerAndLogin();
      const current = getCurrentAdmin();
      expect(current).not.toBeNull();
      expect(current?.username).toBe('testadmin');
    });

    it('should not set admin auth session on failed login', () => {
      registerAdmin('failtest', 'fail@test.com', 'Abcdefgh1!');
      loginAdmin('failtest', 'wrong');
      expect(checkAdminAuth()).toBe(false);
    });
  });

  describe('Admin Logout', () => {
    it('should clear auth state on logout', () => {
      registerAdmin('logouttest', 'logout@test.com', 'Abcdefgh1!');
      loginAdmin('logouttest', 'Abcdefgh1!');
      expect(checkAdminAuth()).toBe(true);
      logoutAdmin();
      expect(checkAdminAuth()).toBe(false);
      expect(getCurrentAdmin()).toBeNull();
    });
  });

  describe('Password Reset', () => {
    it('should always return success for requestPasswordReset (no email enumeration)', () => {
      const result = requestPasswordReset('nonexistent@test.com');
      expect(result.success).toBe(true);
    });

    it('should generate reset token for existing email', () => {
      registerAdmin('resetadmin', 'reset@test.com', 'Abcdefgh1!');
      const result = requestPasswordReset('reset@test.com');
      expect(result.success).toBe(true);
      expect(result.resetToken).toBeTruthy();
    });

    it('should verify valid reset token', () => {
      registerAdmin('tokenadmin', 'token@test.com', 'Abcdefgh1!');
      const { resetToken } = requestPasswordReset('token@test.com');
      const verifyResult = verifyResetToken(resetToken!);
      expect(verifyResult.success).toBe(true);
    });

    it('should reject invalid reset token', () => {
      expect(verifyResetToken('invalid_token').success).toBe(false);
    });

    it('should reset password with valid token', () => {
      registerAdmin('resetpwd', 'resetpwd@test.com', 'OldPass1!');
      const { resetToken } = requestPasswordReset('resetpwd@test.com');
      const result = resetPassword(resetToken!, 'NewPass1!');
      expect(result.success).toBe(true);
      expect(loginAdmin('resetpwd', 'NewPass1!').success).toBe(true);
    });

    it('should reject password reset with weak new password', () => {
      registerAdmin('weakpwd', 'weakpwd@test.com', 'OldPass1!');
      const { resetToken } = requestPasswordReset('weakpwd@test.com');
      const result = resetPassword(resetToken!, 'abc');
      expect(result.success).toBe(false);
    });

    it('should clear reset token after successful password reset', () => {
      registerAdmin('cleartoken', 'clear@test.com', 'OldPass1!');
      const { resetToken } = requestPasswordReset('clear@test.com');
      resetPassword(resetToken!, 'NewPass1!');
      const secondAttempt = resetPassword(resetToken!, 'Another1!');
      expect(secondAttempt.success).toBe(false);
    });
  });

  describe('Email Verification', () => {
    it('should verify email with correct token', () => {
      registerAdmin('verifyadmin', 'verify@test.com', 'Abcdefgh1!');
      const accounts = getAdminAccounts();
      const admin = accounts.find(a => a.username === 'verifyadmin');
      const result = verifyEmail(admin!.verificationToken!);
      expect(result.success).toBe(true);

      const updated = getAdminAccounts().find(a => a.username === 'verifyadmin');
      expect(updated?.emailVerified).toBe(true);
    });

    it('should reject invalid verification token', () => {
      expect(verifyEmail('invalid_token').success).toBe(false);
    });

    it('should clear verification token after verification', () => {
      registerAdmin('clearverify', 'clearverify@test.com', 'Abcdefgh1!');
      const accounts = getAdminAccounts();
      const admin = accounts.find(a => a.username === 'clearverify');
      verifyEmail(admin!.verificationToken!);
      const updated = getAdminAccounts().find(a => a.username === 'clearverify');
      expect(updated?.verificationToken).toBeUndefined();
    });
  });

  describe('Public User Auth', () => {
    it('should register a public user', () => {
      const result = registerPublicUser({ username: 'user1', email: 'user1@test.com' });
      expect(result.success).toBe(true);
    });

    it('should reject duplicate public username', () => {
      registerPublicUser({ username: 'user1', email: 'u1@test.com' });
      const result = registerPublicUser({ username: 'user1', email: 'u2@test.com' });
      expect(result.success).toBe(false);
    });

    it('should auto-login on registration', () => {
      registerPublicUser({ username: 'autologin', email: 'auto@test.com' });
      expect(getPublicCurrentUser()?.username).toBe('autologin');
    });

    it('should login public user with correct credentials', () => {
      registerPublicUser({ username: 'pubuser', password: 'testpass', email: 'pub@test.com' });
      const result = loginPublicUser('pubuser', 'testpass');
      expect(result.success).toBe(true);
    });

    it('should reject public login with wrong credentials', () => {
      registerPublicUser({ username: 'pubuser2', password: 'right', email: 'pub2@test.com' });
      expect(loginPublicUser('pubuser2', 'wrong').success).toBe(false);
    });

    it('should clear current user on logout', () => {
      registerPublicUser({ username: 'logoutuser', email: 'logout@test.com' });
      logoutPublicUser();
      expect(getPublicCurrentUser()).toBeNull();
    });
  });
});
