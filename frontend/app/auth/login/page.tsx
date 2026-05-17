'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import LoginForm from '@/components/LoginForm';
import { useEffect } from 'react';

export default function LoginPage() {
  const router = useRouter();
  const { login, loading, error, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      router.push('/workspaces');
    }
  }, [isAuthenticated, router]);

  const handleLogin = async (email: string, password: string) => {
    await login(email, password);
    router.push('/workspaces');
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-2">Grok</h1>
          <h2 className="text-2xl font-semibold text-gray-900">Sign in</h2>
          <p className="mt-2 text-gray-600">
            Enter your credentials to access your workspace
          </p>
        </div>

        <LoginForm onSubmit={handleLogin} isLoading={loading} error={error} />

        <p className="text-center text-gray-600">
          Don't have an account?{' '}
          <Link href="/auth/register" className="text-accent hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </main>
  );
}
