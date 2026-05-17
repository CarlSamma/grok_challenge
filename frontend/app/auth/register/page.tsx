'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import RegisterForm from '@/components/RegisterForm';
import { useEffect } from 'react';

export default function RegisterPage() {
  const router = useRouter();
  const { register, loading, error, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      router.push('/workspaces');
    }
  }, [isAuthenticated, router]);

  const handleRegister = async (email: string, name: string, password: string) => {
    await register(email, name, password);
    router.push('/workspaces');
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-2">Grok</h1>
          <h2 className="text-2xl font-semibold text-gray-900">Create account</h2>
          <p className="mt-2 text-gray-600">
            Join to start analyzing X content with AI
          </p>
        </div>

        <RegisterForm onSubmit={handleRegister} isLoading={loading} error={error} />

        <p className="text-center text-gray-600">
          Already have an account?{' '}
          <Link href="/auth/login" className="text-accent hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
