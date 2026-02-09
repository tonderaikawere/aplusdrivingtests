import { User } from '@/types';
import { authService } from '@/template';

export const login = async (email: string, password: string): Promise<User> => {
  const result = await (authService as any).signInWithPassword(email, password);
  if (result?.error) throw new Error(result.error);
  if (!result?.user) throw new Error('Login failed');
  return result.user as User;
};

export const register = async (
  email: string,
  password: string,
  fullName: string,
  phoneNumber?: string
): Promise<User> => {
  const result = await (authService as any).signUpWithPassword(email, password, {
    role: 'student',
    full_name: fullName,
    phone: phoneNumber,
  });
  if (result?.error) throw new Error(result.error);
  if (!result?.user) throw new Error('Registration failed');
  return result.user as User;
};

export const logout = async (): Promise<void> => {
  const result = await (authService as any).logout();
  if (result?.error) throw new Error(result.error);
};
