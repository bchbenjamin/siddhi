import { useState } from 'react';
import Image from 'next/image';
import { ArrowLeft, ArrowRight, Eye, EyeOff, GraduationCap, HeartHandshake, School } from 'lucide-react';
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
  const [showPassword, setShowPassword] = useState(false);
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

  const options = [
    { id: 'staff', label: 'School staff', icon: School },
    { id: 'guardian', label: 'Guardian', icon: HeartHandshake },
    { id: 'student', label: 'Student', icon: GraduationCap },
  ] as const;
  return (
    <div className="siddhi-auth login-experience">
      <aside className="login-story">
        <a href="/" className="login-brand" aria-label="Siddhi home">
          <Image src="/images/reussir-trust-official.png" alt="" width={52} height={52}/>
          <span><strong>Siddhi</strong><small>by Réussir Trust</small></span>
        </a>
        <div className="login-story-copy">
          <p className="login-kicker">Individualized education</p>
          <h2>Every child’s learning journey matters.</h2>
          <p>A shared workspace for the people who support it.</p>
          <Image src="/images/iep-collaboration.webp" width={400} height={240} alt="" className="login-art" />
        </div>
        <p className="login-story-footer">Learning together. Growing together.</p>
      </aside>
      <main className="login-main">
        <a href="/" className="login-back"><ArrowLeft size={17}/> Back to Siddhi</a>
        <div className="login-form-wrap">
          <header className="login-heading">
            <p className="login-kicker">Your workspace</p>
            <h1>Welcome to Siddhi.</h1>
            <p>Choose your role and sign in to continue.</p>
          </header>
          <div className="login-roles" role="group" aria-label="Login type" style={{'--role-index': options.findIndex(o=>o.id===mode)} as React.CSSProperties}>
            <span className="login-role-indicator" aria-hidden="true"/>
            {options.map(({id,label,icon: Icon})=><button key={id} type="button" aria-pressed={mode===id} onClick={()=>{setMode(id);setServerError(null);}} disabled={isSubmitting}><Icon size={21} strokeWidth={1.7}/><span>{label}</span></button>)}
          </div>
          <p className="login-mode-description">{mode === 'guardian' ? "Access your children's IEP records and progress." : mode === 'student' ? "View your personal student profile." : "Manage learning plans, goals and student progress."}</p>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="login-form space-y-5">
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
              <div className="login-password">
              <Input
                id="password"
                className="pr-12"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Your password"
                error={!!errors.password}
                {...register('password')}
              />
              <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} onClick={()=>setShowPassword(v=>!v)}>{showPassword ? <EyeOff size={20}/> : <Eye size={20}/>}</button>
              </div>
            </Field>

            {serverError && (
              <p className="login-error" role="alert">
                {serverError}
              </p>
            )}

            <Button type="submit" className="w-full login-submit" size="lg" loading={isSubmitting}>
              Sign in <ArrowRight size={18}/>
            </Button>
          </form>

          <div className="login-recovery"><a href="/forgot-password">Forgot password?</a></div>
          <p className="login-help">Need access? Contact your school administrator.</p>
        </div>
        <footer className="login-footer">Siddhi · Réussir Trust</footer>
      </main>
    </div>
  );
}
