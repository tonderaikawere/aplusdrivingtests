import React from 'react';
import { AuthRouter } from '@/template';
import { Redirect } from 'expo-router';
import { useAuth } from '@/template';

export default function RootScreen() {
  const { user, loading, initialized } = useAuth();

  const href = !initialized || loading
    ? '/login'
    : user?.role === 'admin'
      ? '/(admin)/dashboard'
      : '/(student)/home';

  return (
    <AuthRouter loginRoute="/login">
      <Redirect href={href as any} />
    </AuthRouter>
  );
}
