import { useState } from 'react';
import { useNavigate } from '../../lib/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api, ApiError } from '../../lib/api';
import { useAuth } from '../../app/AuthContext';
import type { LoginResponse, User } from '../../types';
import { Button, Field, Input } from '../../components/ui';

const schema = z.object({
  identifier: z.string().min(3, 'Enter your login ID'),
  password: z.string().min(1, 'Password is required'),
});
type FormValues = z.infer<typeof schema>;

type LoginMode = 'guardian' | 'staff' | 'student';

export default function LoginPage() {
  const [mode, setMode] = useState<LoginMode>('staff');
  const [serverError, setServerError] = useState<string | null>(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function onSubmit(data: FormValues) {
    setServerError(null);
    try {
      const res = await api.post<LoginResponse>('/auth/login', {
        identifier: data.identifier,
        password: data.password,
        client_mode: mode,
      });
      // A successful password check is not enough: confirm the browser accepted the cookies.
      let confirmed: User;
      try { confirmed = await api.get<User>('/auth/me'); }
      catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          throw new Error('Sign-in succeeded, but the session could not be established. Use HTTPS or localhost through an SSH tunnel, and allow session cookies.');
        }
        throw error;
      }
      if (confirmed.id !== res.user.id) throw new Error('Session verification failed. Please sign in again.');
      login(confirmed);
      navigate(confirmed.landing_route, { replace: true, transition: false });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Sign in failed');
    }
  }

  return (
    <div className="siddhi-auth min-h-screen bg-paper-white flex flex-col items-center justify-center px-4 py-8">
      {/* Brand */}
      <div className="mb-7 flex items-center gap-3 animate-fade-up">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-maroon text-base font-bold text-white shadow-md">S</span>
        <span className="text-base font-bold text-maroon tracking-[0.16em]">SIDDHI</span>
      </div>

      <div className="w-full max-w-md animate-fade-up">
        {/* Mode selector */}
        <div
          className="flex rounded-lg border border-mist-gray p-1 mb-5 bg-blush-mist"
          role="group"
          aria-label="Login type"
        >
          {(['staff', 'guardian', 'student'] as LoginMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              aria-pressed={mode === m}
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors duration-150 ${mode === m
                ? 'bg-maroon text-white shadow-xs'
                : 'text-slate-gray hover:text-maroon'
                }`}
            >
              {m === 'staff' ? 'School Staff' : m === 'guardian' ? 'Guardian' : 'Student'}
            </button>
          ))}
        </div>

        <div className="siddhi-auth-panel bg-white border border-mist-gray rounded-xl overflow-hidden">
          <div className="bg-maroon px-6 py-5 text-white">
            <h1 className="siddhi-auth-title text-white mb-1">
              {mode === 'guardian' ? 'Sign in as Guardian' : mode === 'student' ? 'Sign in as Student' : 'Sign in as School Staff'}
            </h1>
            <p className="text-xs text-maroon-soft">
              {mode === 'guardian'
                ? "Access your children's IEP records and progress."
                : mode === 'student' ? "Sign in to view your student profile." : 'Manage IEP plans, goals, and student progress.'}
            </p>
          </div>
          <div className="p-6">

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <Field
              label={mode === 'guardian' ? 'Email address' : mode === 'student' ? 'Admission number' : 'Faculty ID'}
              htmlFor="identifier"
              error={errors.identifier?.message}
              required
            >
              <Input
                id="identifier"
                type={mode === 'guardian' ? 'email' : 'text'}
                autoComplete={mode === 'guardian' ? 'email' : 'username'}
                placeholder={mode === 'guardian' ? 'you@example.com' : mode === 'student' ? 'ADM-XXXX' : 'FAC-0001'}
                error={!!errors.identifier}
                {...register('identifier')}
              />
            </Field>

            <Field
              label="Password"
              htmlFor="password"
              error={errors.password?.message}
              required
            >
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="Your password"
                error={!!errors.password}
                {...register('password')}
              />
            </Field>

            {serverError && (
              <p className="text-xs text-error-text bg-dusty-rose/20 rounded-lg px-3 py-2" role="alert">
                {serverError}
              </p>
            )}

            <Button type="submit" className="w-full" loading={isSubmitting}>
              Sign in
            </Button>
          </form>

          <div className="mt-4 text-center">
            <a
              href="/forgot-password"
              className="text-xs font-medium text-deep-blue hover:text-maroon underline"
            >
              Forgot password?
            </a>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}
