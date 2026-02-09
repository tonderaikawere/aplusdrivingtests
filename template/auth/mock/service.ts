// @ts-nocheck
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthUser, SendOTPOptions, SignUpResult } from '../types';
import { clearUser } from '@/services/storage';

const MOCK_STORAGE_KEYS = {
  USERS: '@onspace_mock_users',
  CURRENT_SESSION: '@onspace_mock_session',
} as const;

interface MockUser {
  id: string;
  email: string;
  username: string;
  full_name?: string;
  role: 'student' | 'admin';
  password?: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

interface MockSession {
  userId: string;
  token: string;
  expiresAt: number;
}

export class MockAuthService {

  private async ensureSeededUsers(): Promise<void> {
    const existing = await AsyncStorage.getItem(MOCK_STORAGE_KEYS.USERS);
    const now = new Date().toISOString();

    const requiredAdmins: MockUser[] = [
      {
        id: 'admin-1',
        email: 'kawerifytech@gmail.com',
        username: 'kawerifytech',
        full_name: 'System Admin',
        role: 'admin',
        password: 'qwerty123',
        created_at: now,
        updated_at: now,
      },
      {
        id: 'admin-2',
        email: 'admin@aplusdriving.com',
        username: 'admin',
        full_name: 'Admin User',
        role: 'admin',
        password: 'admin123',
        created_at: now,
        updated_at: now,
      },
    ];

    if (!existing) {
      await AsyncStorage.setItem(MOCK_STORAGE_KEYS.USERS, JSON.stringify(requiredAdmins));
      return;
    }

    let users: MockUser[] = [];
    try {
      users = JSON.parse(existing) || [];
    } catch {
      users = [];
    }

    let changed = false;
    for (const admin of requiredAdmins) {
      const found = users.find((u) => u.email === admin.email);
      if (!found) {
        users.push(admin);
        changed = true;
      }
    }

    if (changed) {
      await AsyncStorage.setItem(MOCK_STORAGE_KEYS.USERS, JSON.stringify(users));
    }
  }
  
  async sendOTP(email: string, options: SendOTPOptions = {}) {
    await new Promise(resolve => setTimeout(resolve, 500));
    return {};
  }

  async signUpWithPassword(email: string, password: string, metadata: Record<string, any> = {}) {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    let user = await this.findUserByEmail(email);
    if (user) {
      return { 
        error: 'User already registered',
        errorType: 'business' as const
      };
    }
    
    user = await this.createUser(
      email,
      metadata.username,
      password,
      metadata.avatar_url,
      (metadata.role as any) || 'student',
      metadata.full_name
    );
    await this.createSession(user.id);
    
    return { user };
  }

  async signInWithPassword(email: string, password: string) {
    await new Promise(resolve => setTimeout(resolve, 600));
    
    let user = await this.findUserByEmail(email);
    if (!user) {
      return { 
        error: 'No account found with this email',
        user: null,
        errorType: 'business' as const
      };
    }

    if (user.password && user.password !== password) {
      return {
        error: 'Invalid email or password',
        user: null,
        errorType: 'business' as const,
      };
    }
    
    await this.createSession(user.id);
    return { user };
  }

  async verifyOTPAndLogin(email: string, otp: string, options?: { password?: string; metadata?: Record<string, any> }) {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    let user = await this.findUserByEmail(email);
    if (!user) {
      const username = options?.metadata?.username || email.split('@')[0];
      user = await this.createUser(
        email,
        username,
        options?.password,
        options?.metadata?.avatar_url,
        (options?.metadata?.role as any) || 'student',
        options?.metadata?.full_name
      );
    }
    
    if (options?.password) {
      console.log(`[SDK:MockAuth] OTP+Password registration for ${email}`);
    }
    
    await this.createSession(user.id);
    return { user };
  }

  async logout() {
    await new Promise(resolve => setTimeout(resolve, 300));
    await AsyncStorage.removeItem(MOCK_STORAGE_KEYS.CURRENT_SESSION);
    await clearUser();
    return {};
  }

  async getCurrentUser(): Promise<AuthUser | null> {
    const sessionData = await AsyncStorage.getItem(MOCK_STORAGE_KEYS.CURRENT_SESSION);
    if (!sessionData) return null;
    
    const session: MockSession = JSON.parse(sessionData);
    
    if (session.expiresAt < Date.now()) {
      await AsyncStorage.removeItem(MOCK_STORAGE_KEYS.CURRENT_SESSION);
      return null;
    }
    
    return await this.findUserById(session.userId);
  }

  async refreshSession() {
    const sessionData = await AsyncStorage.getItem(MOCK_STORAGE_KEYS.CURRENT_SESSION);
    if (!sessionData) return;
    
    const session: MockSession = JSON.parse(sessionData);
    session.expiresAt = Date.now() + 24 * 60 * 60 * 1000;
    await AsyncStorage.setItem(MOCK_STORAGE_KEYS.CURRENT_SESSION, JSON.stringify(session));
  }

  onAuthStateChange(callback: (user: AuthUser | null) => void) {
    let intervalId: NodeJS.Timeout;
    let lastUser: AuthUser | null = null;
    
    const checkAuthState = async () => {
      try {
        const currentUser = await this.getCurrentUser();
        const userChanged = JSON.stringify(currentUser) !== JSON.stringify(lastUser);
        
        if (userChanged) {
          lastUser = currentUser;
          callback(currentUser);
        }
      } catch (error) {
        console.warn('[SDK:MockAuthService] Error in auth state check:', error);
      }
    };
    
    checkAuthState();
    intervalId = setInterval(checkAuthState, 2000);
    
    return {
      unsubscribe: () => {
        if (intervalId) {
          clearInterval(intervalId);
        }
      }
    };
  }

  private async getUsers(): Promise<MockUser[]> {
    await this.ensureSeededUsers();
    const usersData = await AsyncStorage.getItem(MOCK_STORAGE_KEYS.USERS);
    return usersData ? JSON.parse(usersData) : [];
  }

  private async saveUsers(users: MockUser[]): Promise<void> {
    await AsyncStorage.setItem(MOCK_STORAGE_KEYS.USERS, JSON.stringify(users));
  }

  private async findUserByEmail(email: string): Promise<MockUser | null> {
    const users = await this.getUsers();
    return users.find(user => user.email === email) || null;
  }

  private async findUserById(id: string): Promise<AuthUser | null> {
    const users = await this.getUsers();
    const user = users.find(user => user.id === id);
    return user ? {
      id: user.id,
      email: user.email,
      username: user.username,
      full_name: user.full_name,
      avatar_url: user.avatar_url,
      role: user.role,
      created_at: user.created_at,
      updated_at: user.updated_at,
    } : null;
  }

  private async createUser(
    email: string,
    username?: string,
    password?: string,
    avatarUrl?: string,
    role: 'student' | 'admin' = 'student',
    fullName?: string
  ): Promise<AuthUser> {
    const users = await this.getUsers();
    
    const generateTestUUID = () => {
      const userCount = users.length;
      const incrementalId = userCount.toString().padStart(12, '0');
      return `00000000-0000-0000-0000-${incrementalId}`;
    };
    
    const newUser: MockUser = {
      id: generateTestUUID(),
      email,
      username: username || email.split('@')[0],
      full_name: fullName,
      role,
      password,
      avatar_url: avatarUrl,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    
    users.push(newUser);
    await this.saveUsers(users);
    
    return {
      id: newUser.id,
      email: newUser.email,
      username: newUser.username,
      full_name: newUser.full_name,
      avatar_url: newUser.avatar_url,
      role: newUser.role,
      created_at: newUser.created_at,
      updated_at: newUser.updated_at,
    };
  }

  async adminListUsers(): Promise<AuthUser[]> {
    const users = await this.getUsers();
    return users.map((u) => ({
      id: u.id,
      email: u.email,
      username: u.username,
      full_name: u.full_name,
      avatar_url: u.avatar_url,
      role: u.role,
      created_at: u.created_at,
      updated_at: u.updated_at,
    }));
  }

  async adminCreateUser(input: {
    email: string;
    password: string;
    role: 'student' | 'admin';
    username?: string;
    full_name?: string;
    avatar_url?: string;
  }): Promise<AuthUser> {
    const existing = await this.findUserByEmail(input.email);
    if (existing) {
      throw new Error('User already exists');
    }
    return await this.createUser(
      input.email,
      input.username,
      input.password,
      input.avatar_url,
      input.role,
      input.full_name
    );
  }

  async adminUpdateUser(id: string, updates: Partial<{ email: string; username: string; full_name: string; avatar_url: string; role: 'student' | 'admin' }>): Promise<AuthUser> {
    const users = await this.getUsers();
    const idx = users.findIndex((u) => u.id === id);
    if (idx < 0) throw new Error('User not found');

    if (updates.email && updates.email !== users[idx].email) {
      const emailExists = users.some((u) => u.email === updates.email);
      if (emailExists) throw new Error('Email already in use');
    }

    users[idx] = {
      ...users[idx],
      ...updates,
      updated_at: new Date().toISOString(),
    };

    await this.saveUsers(users);
    return (await this.findUserById(id)) as AuthUser;
  }

  async adminDeleteUser(id: string): Promise<void> {
    const users = await this.getUsers();
    const filtered = users.filter((u) => u.id !== id);
    await this.saveUsers(filtered);

    const sessionData = await AsyncStorage.getItem(MOCK_STORAGE_KEYS.CURRENT_SESSION);
    if (sessionData) {
      const session: MockSession = JSON.parse(sessionData);
      if (session.userId === id) {
        await AsyncStorage.removeItem(MOCK_STORAGE_KEYS.CURRENT_SESSION);
      }
    }
  }

  async adminResetPassword(id: string, newPassword: string): Promise<void> {
    const users = await this.getUsers();
    const idx = users.findIndex((u) => u.id === id);
    if (idx < 0) throw new Error('User not found');
    users[idx] = {
      ...users[idx],
      password: newPassword,
      updated_at: new Date().toISOString(),
    };
    await this.saveUsers(users);
  }

  private async createSession(userId: string): Promise<void> {
    const session: MockSession = {
      userId,
      token: `mock_token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      expiresAt: Date.now() + 24 * 60 * 60 * 1000,
    };
    
    await AsyncStorage.setItem(MOCK_STORAGE_KEYS.CURRENT_SESSION, JSON.stringify(session));
  }

  async clearAllMockData(): Promise<void> {
    await Promise.all([
      AsyncStorage.removeItem(MOCK_STORAGE_KEYS.USERS),
      AsyncStorage.removeItem(MOCK_STORAGE_KEYS.CURRENT_SESSION),
    ]);
  }

  async getMockDebugInfo(): Promise<{
    users: MockUser[];
    currentSession: MockSession | null;
  }> {
    const users = await this.getUsers();
    const sessionData = await AsyncStorage.getItem(MOCK_STORAGE_KEYS.CURRENT_SESSION);
    const currentSession = sessionData ? JSON.parse(sessionData) : null;
    
    return { users, currentSession };
  }

  async adminExportAuthData(): Promise<{ users: MockUser[]; currentSession: MockSession | null }> {
    return await this.getMockDebugInfo();
  }

  async adminImportAuthData(payload: { users?: MockUser[]; currentSession?: MockSession | null }): Promise<void> {
    if (Array.isArray(payload.users)) {
      await AsyncStorage.setItem(MOCK_STORAGE_KEYS.USERS, JSON.stringify(payload.users));
    }
    if (payload.currentSession === null) {
      await AsyncStorage.removeItem(MOCK_STORAGE_KEYS.CURRENT_SESSION);
    } else if (payload.currentSession) {
      await AsyncStorage.setItem(MOCK_STORAGE_KEYS.CURRENT_SESSION, JSON.stringify(payload.currentSession));
    }
  }
}

export const mockAuthService = new MockAuthService();
