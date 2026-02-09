import type { AuthContextType, AuthResult, GoogleSignInResult, LogoutResult, SendOTPResult, SignUpResult, VerifyOTPOptions } from '../types';
import { useAuthContext } from './context';
import { firebaseAuthService } from './service';

export function useAuth(): AuthContextType {
  const context = useAuthContext();

  const sendOTP = async (email: string): Promise<SendOTPResult> => {
    context.setOperationLoading(true);
    try {
      return await firebaseAuthService.sendOTP(email);
    } finally {
      context.setOperationLoading(false);
    }
  };

  const verifyOTPAndLogin = async (email: string, otp: string, _options?: VerifyOTPOptions): Promise<AuthResult> => {
    context.setOperationLoading(true);
    try {
      return await firebaseAuthService.verifyOTPAndLogin(email, otp);
    } finally {
      context.setOperationLoading(false);
    }
  };

  const signUpWithPassword = async (email: string, password: string, metadata?: Record<string, any>): Promise<SignUpResult> => {
    context.setOperationLoading(true);
    try {
      return await firebaseAuthService.signUpWithPassword(email, password, metadata || {});
    } finally {
      context.setOperationLoading(false);
    }
  };

  const signInWithPassword = async (email: string, password: string): Promise<AuthResult> => {
    context.setOperationLoading(true);
    try {
      return await firebaseAuthService.signInWithPassword(email, password);
    } finally {
      context.setOperationLoading(false);
    }
  };

  const signInWithGoogle = async (): Promise<GoogleSignInResult> => {
    context.setOperationLoading(true);
    try {
      return await firebaseAuthService.signInWithGoogle();
    } finally {
      context.setOperationLoading(false);
    }
  };

  const logout = async (): Promise<LogoutResult> => {
    context.setOperationLoading(true);
    try {
      return await firebaseAuthService.logout();
    } finally {
      context.setOperationLoading(false);
    }
  };

  const refreshSession = async () => {
    await firebaseAuthService.refreshSession();
  };

  const updateProfile = async (_updates: { username?: string; avatar_url?: string }) => {
    return { error: 'Profile update is not implemented' };
  };

  const updatePassword = async (_options: { currentPassword?: string; newPassword: string }) => {
    return { error: 'Password update is not implemented' };
  };

  return {
    user: context.user,
    loading: context.loading,
    operationLoading: context.operationLoading,
    initialized: context.initialized,
    setOperationLoading: context.setOperationLoading,
    sendOTP,
    verifyOTPAndLogin,
    signUpWithPassword,
    signInWithPassword,
    signInWithGoogle,
    updateProfile,
    updatePassword,
    logout,
    refreshSession,
  };
}
