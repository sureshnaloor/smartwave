'use client';

import { signIn, getSession } from 'next-auth/react';
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Loader2, AlertCircle, Apple, Linkedin } from 'lucide-react';
import Link from 'next/link';
import AuthShell from '@/components/auth/AuthShell';

export default function SignInPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();

  const callbackUrl = searchParams.get('callbackUrl') || '/';
  const errorParam = searchParams.get('error');

  useEffect(() => {
    // Check if user is already signed in
    const checkSession = async () => {
      const session = await getSession();
      if (session) {
        router.push(callbackUrl);
      }
    };
    checkSession();
  }, [router, callbackUrl]);

  useEffect(() => {
    // Handle error from URL params
    if (errorParam) {
      switch (errorParam) {
        case 'OAuthSignin':
          setError('Error occurred while signing in with Google. Please try again.');
          break;
        case 'OAuthCallback':
          setError('Error occurred during Google authentication callback.');
          break;
        case 'OAuthCreateAccount':
          setError('Could not create account with Google. Please try again.');
          break;
        case 'EmailCreateAccount':
          setError('Could not create account with this email.');
          break;
        case 'Callback':
          setError('Error occurred during authentication callback.');
          break;
        case 'OAuthAccountNotLinked':
          setError('This email is already used for a company profile. Sign in with your work email and password instead.');
          break;
        case 'EmailSignin':
          setError('Error occurred while sending verification email.');
          break;
        case 'CredentialsSignin':
          setError('Invalid credentials. Please check your email and password.');
          break;
        case 'SessionRequired':
          setError('Please sign in to access this page.');
          break;
        default:
          setError('An error occurred during sign in. Please try again.');
      }
    }
  }, [errorParam]);

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await signIn('google', {
        callbackUrl,
        redirect: false,
      });

      if (result?.error) {
        setError('Failed to sign in with Google. Please try again.');
      } else if (result?.ok) {
        router.push(callbackUrl);
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to manage your SmartWave digital cards and connections."
    >
      <div className="space-y-5">
        {error && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md dark:text-red-400 dark:bg-red-900/20 dark:border-red-800">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
            {errorParam === 'OAuthAccountNotLinked' && (
              <Button asChild variant="secondary" className="w-full">
                <Link href="/auth/employee-signin">Sign in with work email &amp; password</Link>
              </Button>
            )}
          </div>
        )}

        {/* Google sign-in */}
        <Button
          onClick={handleGoogleSignIn}
          disabled={isLoading}
          variant="outline"
          className="w-full h-12 rounded-xl border-gray-300 dark:border-white/10 bg-white dark:bg-white/5 hover:bg-gray-50 dark:hover:bg-white/10 text-gray-700 dark:text-gray-100 font-semibold text-[15px] shadow-sm"
        >
          {isLoading ? (
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          ) : (
            <svg className="mr-2.5 h-5 w-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
          )}
          Continue with Google
        </Button>

        {/* More providers */}
        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-gray-200 dark:bg-white/10" />
          <span className="text-xs font-medium uppercase tracking-wider text-gray-400 dark:text-gray-500">
            More ways coming soon
          </span>
          <div className="h-px flex-1 bg-gray-200 dark:bg-white/10" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button
            type="button"
            disabled
            variant="outline"
            className="h-11 rounded-xl justify-center opacity-60 cursor-not-allowed border-gray-300 dark:border-white/10"
          >
            <Apple className="mr-2 h-4 w-4" />
            Apple
          </Button>
          <Button
            type="button"
            disabled
            variant="outline"
            className="h-11 rounded-xl justify-center opacity-60 cursor-not-allowed border-gray-300 dark:border-white/10"
          >
            <Linkedin className="mr-2 h-4 w-4" />
            LinkedIn
          </Button>
        </div>

        {/* Terms */}
        <p className="text-xs leading-relaxed text-gray-500 dark:text-gray-400 text-center lg:text-left">
          By signing in, you agree to our{' '}
          <Link
            href="/terms"
            className="text-smart-teal hover:underline underline-offset-2"
          >
            Terms of Service
          </Link>{' '}
          and{' '}
          <Link
            href="/privacy"
            className="text-smart-teal hover:underline underline-offset-2"
          >
            Privacy Policy
          </Link>
          .
        </p>

        {/* Switch to signup */}
        <p className="pt-1 text-center text-sm text-gray-600 dark:text-gray-400">
          Don&apos;t have an account?{' '}
          <Link
            href="/auth/signup"
            className="font-semibold text-smart-teal hover:underline underline-offset-2"
          >
            Create one free
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
