import { User, AuthResponse } from "../types";
import { Provider } from "@supabase/supabase-js";
import getSupabaseClient from "./supabaseClient";
import { hashPassword, verifyPassword, generateResetToken, generateVerificationToken, isPasswordValid } from "../utils/passwordUtils";

// Storage Keys
const STORAGE_KEY_ADMIN_AUTH = 'paqtebi_admin_auth';
const STORAGE_KEY_ADMIN_ACCOUNTS = 'paqtebi_admin_accounts';
const STORAGE_KEY_USERS = 'paqtebi_users';
const STORAGE_KEY_CURRENT_USER = 'paqtebi_current_user';
const STORAGE_KEY_CURRENT_ADMIN = 'paqtebi_current_admin';

// Types
export interface AdminAccount {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  createdAt: string;
  emailVerified: boolean;
  verificationToken?: string;
  resetToken?: string;
  resetTokenExpiry?: string;
  failedLoginAttempts: number;
  lockedUntil?: string;
  lastLogin?: string;
}

export interface AdminAuthResponse {
  success: boolean;
  message: string;
  admin?: Omit<AdminAccount, 'passwordHash'>;
}

// --- Admin Account Management ---

export const getAdminAccounts = (): AdminAccount[] => {
  const accounts = localStorage.getItem(STORAGE_KEY_ADMIN_ACCOUNTS);
  return accounts ? JSON.parse(accounts) : [];
};

const saveAdminAccounts = (accounts: AdminAccount[]): void => {
  localStorage.setItem(STORAGE_KEY_ADMIN_ACCOUNTS, JSON.stringify(accounts));
};

export const registerAdmin = (username: string, email: string, password: string): AdminAuthResponse => {
  const accounts = getAdminAccounts();

  // Validation
  if (!username || !email || !password) {
    return { success: false, message: 'ყველა ველი სავალდებულოა' };
  }

  if (!isPasswordValid(password)) {
    return { success: false, message: 'პაროლი არ აკმაყოფილებს მოთხოვნებს' };
  }

  // Check duplicates
  if (accounts.some(a => a.username === username)) {
    return { success: false, message: 'ეს მომხმარებლის სახელი უკვე გამოყენებულია' };
  }

  if (accounts.some(a => a.email === email)) {
    return { success: false, message: 'ეს ელ-ფოსტა უკვე რეგისტრირებულია' };
  }

  // Create new admin account
  const newAdmin: AdminAccount = {
    id: Date.now().toString(),
    username,
    email,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
    emailVerified: false,
    verificationToken: generateVerificationToken(),
    failedLoginAttempts: 0,
  };

  accounts.push(newAdmin);
  saveAdminAccounts(accounts);

  const { passwordHash, ...safeAdmin } = newAdmin;
  return {
    success: true,
    message: 'რეგისტრაცია წარმატებით დასრულდა. გთხოვთ შეამოწმოთ ელ-ფოსტა ვერიფიკაციისთვის.',
    admin: safeAdmin,
  };
};

export const loginAdmin = (username: string, password: string): AdminAuthResponse => {
  const accounts = getAdminAccounts();

  // Case-insensitive search and trim whitespace
  const admin = accounts.find(a => a.username.toLowerCase() === username.trim().toLowerCase());

  if (!admin) {
    return { success: false, message: `მომხმარებელი "${username}" ვერ მოიძებნა. დარეგისტრირებული ხართ?` };
  }

  // Check account lockout
  if (admin.lockedUntil) {
    const lockoutTime = new Date(admin.lockedUntil);
    if (lockoutTime > new Date()) {
      const minutesLeft = Math.ceil((lockoutTime.getTime() - Date.now()) / 60000);
      return {
        success: false,
        message: `ანგარიში დაბლოკილია. სცადეთ ${minutesLeft} წუთში`,
      };
    } else {
      // Unlock account
      admin.lockedUntil = undefined;
      admin.failedLoginAttempts = 0;
    }
  }

  // Verify password
  if (!verifyPassword(password, admin.passwordHash)) {
    admin.failedLoginAttempts++;

    // Lock account after 5 failed attempts
    if (admin.failedLoginAttempts >= 5) {
      const lockoutUntil = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
      admin.lockedUntil = lockoutUntil.toISOString();
      saveAdminAccounts(accounts);
      return {
        success: false,
        message: '5 წარუმატებელი მცდელობის შემდეგ ანგარიში დაიბლოკა 15 წუთით',
      };
    }

    saveAdminAccounts(accounts);
    return {
      success: false,
      message: `პაროლი არასწორია (${5 - admin.failedLoginAttempts} მცდელობა დარჩა)`,
    };
  }

  // Successful login
  admin.failedLoginAttempts = 0;
  admin.lastLogin = new Date().toISOString();
  admin.lockedUntil = undefined;
  saveAdminAccounts(accounts);

  // Set auth session
  localStorage.setItem(STORAGE_KEY_ADMIN_AUTH, 'true');
  const { passwordHash, ...safeAdmin } = admin;
  localStorage.setItem(STORAGE_KEY_CURRENT_ADMIN, JSON.stringify(safeAdmin));

  return {
    success: true,
    message: 'წარმატებით შეხვედით სისტემაში',
    admin: safeAdmin,
  };
};

export const requestPasswordReset = (email: string): AdminAuthResponse & { resetToken?: string } => {
  const accounts = getAdminAccounts();
  const admin = accounts.find(a => a.email === email);

  if (!admin) {
    // Don't reveal if email exists for security
    return {
      success: true,
      message: 'თუ ეს ელ-ფოსტა რეგისტრირებულია, პაროლის აღდგენის ინსტრუქცია გამოიგზავნება',
    };
  }

  // Generate reset token (valid for 1 hour)
  admin.resetToken = generateResetToken();
  admin.resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  saveAdminAccounts(accounts);

  // In production, send email with reset link
  console.log(`🔐 Password Reset Link: http://localhost:3000/admin/reset-password/${admin.resetToken}`);
  console.log(`⏰ Valid for: 1 hour`);

  return {
    success: true,
    message: 'პაროლის აღდგენის ინსტრუქცია გამოიგზავნება თქვენს ელ-ფოსტაზე',
    resetToken: admin.resetToken, // Return token for demo purposes
  };
};

export const verifyResetToken = (token: string): AdminAuthResponse => {
  const accounts = getAdminAccounts();
  const admin = accounts.find(a => a.resetToken === token);

  if (!admin || !admin.resetTokenExpiry) {
    return { success: false, message: 'არასწორი ან ვადაგასული ლინკი' };
  }

  const expiryTime = new Date(admin.resetTokenExpiry);
  if (expiryTime < new Date()) {
    return { success: false, message: 'ლინკის ვადა გასულია' };
  }

  return { success: true, message: 'ტოკენი ვალიდურია' };
};

export const resetPassword = (token: string, newPassword: string): AdminAuthResponse => {
  const accounts = getAdminAccounts();
  const admin = accounts.find(a => a.resetToken === token);

  if (!admin || !admin.resetTokenExpiry) {
    return { success: false, message: 'არასწორი ან ვადაგასული ლინკი' };
  }

  const expiryTime = new Date(admin.resetTokenExpiry);
  if (expiryTime < new Date()) {
    return { success: false, message: 'ლინკის ვადა გასულია' };
  }

  if (!isPasswordValid(newPassword)) {
    return { success: false, message: 'პაროლი არ აკმაყოფილებს მოთხოვნებს' };
  }

  // Update password
  admin.passwordHash = hashPassword(newPassword);
  admin.resetToken = undefined;
  admin.resetTokenExpiry = undefined;
  admin.failedLoginAttempts = 0;
  admin.lockedUntil = undefined;
  saveAdminAccounts(accounts);

  return { success: true, message: 'პაროლი წარმატებით შეიცვალა' };
};

export const verifyEmail = (token: string): AdminAuthResponse => {
  const accounts = getAdminAccounts();
  const admin = accounts.find(a => a.verificationToken === token);

  if (!admin) {
    return { success: false, message: 'არასწორი ვერიფიკაციის ლინკი' };
  }

  admin.emailVerified = true;
  admin.verificationToken = undefined;
  saveAdminAccounts(accounts);

  return { success: true, message: 'ელ-ფოსტა წარმატებით დადასტურდა' };
};

export const checkAdminAuth = (): boolean => {
  return localStorage.getItem(STORAGE_KEY_ADMIN_AUTH) === 'true';
};

export const getCurrentAdmin = (): Omit<AdminAccount, 'passwordHash'> | null => {
  const data = localStorage.getItem(STORAGE_KEY_CURRENT_ADMIN);
  return data ? JSON.parse(data) : null;
};

export const logoutAdmin = (): void => {
  localStorage.removeItem(STORAGE_KEY_ADMIN_AUTH);
  localStorage.removeItem(STORAGE_KEY_CURRENT_ADMIN);
};

// --- Public User Auth (unchanged) ---

export const getRegisteredUsers = (): User[] => {
  const users = localStorage.getItem(STORAGE_KEY_USERS);
  return users ? JSON.parse(users) : [];
};

export const registerPublicUser = (user: User): AuthResponse => {
  const users = getRegisteredUsers();

  if (users.some(u => u.username === user.username)) {
    return { success: false, message: 'მომხმარებელი ამ სახელით უკვე არსებობს' };
  }

  users.push(user);
  localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));

  // Auto login
  const safeUser = { username: user.username, email: user.email };
  localStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(safeUser));

  return { success: true, message: 'რეგისტრაცია წარმატებით დასრულდა', user: safeUser };
};

export const loginPublicUser = (username: string, password: string): AuthResponse => {
  const users = getRegisteredUsers();
  const user = users.find(u => u.username === username && u.password === password);

  if (user) {
    const safeUser = { username: user.username, email: user.email };
    localStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(safeUser));
    return { success: true, user: safeUser, message: 'წარმატებული შესვლა' };
  }

  return { success: false, message: 'სახელი ან პაროლი არასწორია' };
};

export const loginWithOAuthProvider = async (provider: Provider): Promise<AuthResponse> => {
  const supabase = getSupabaseClient();

  if (!supabase) {
    return {
      success: false,
      message: "Google/Facebook-ით შესვლისთვის საჭიროა Supabase-ის და OAuth პროვაიდერების კონფიგურაცია.",
    };
  }

  const { error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: window.location.origin,
    },
  });

  if (error) {
    return { success: false, message: error.message };
  }

  return { success: true, message: "გადამისამართება ავტორიზაციის გვერდზე..." };
};

export const syncOAuthPublicUser = async (): Promise<User | null> => {
  const supabase = getSupabaseClient();
  if (!supabase) return getPublicCurrentUser();

  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session?.user) return getPublicCurrentUser();

  const authUser = data.session.user;
  const safeUser = {
    username:
      authUser.user_metadata?.full_name ||
      authUser.user_metadata?.name ||
      authUser.email?.split("@")[0] ||
      "მომხმარებელი",
    email: authUser.email,
  };

  localStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(safeUser));
  return safeUser;
};

export const getPublicCurrentUser = (): User | null => {
  const data = localStorage.getItem(STORAGE_KEY_CURRENT_USER);
  return data ? JSON.parse(data) : null;
};

export const logoutPublicUser = (): void => {
  const supabase = getSupabaseClient();
  if (supabase) {
    supabase.auth.signOut().catch(() => undefined);
  }
  localStorage.removeItem(STORAGE_KEY_CURRENT_USER);
};
