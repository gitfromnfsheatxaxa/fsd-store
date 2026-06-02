'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Mail, Lock, User, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react';
import { fadeInUp } from '@/src/shared/hooks/useScrollAnimation';
import { authService } from '@/src/shared/lib/pocketbase';

const schema = z
    .object({
        name: z.string().min(2, 'Please enter your full name'),
        email: z.string().min(1, 'Email is required').email('Enter a valid email'),
        password: z.string().min(8, 'Password must be at least 8 characters'),
        confirmPassword: z.string().min(1, 'Please confirm your password'),
    })
    .refine((d) => d.password === d.confirmPassword, {
        message: 'Passwords do not match',
        path: ['confirmPassword'],
    });
type Values = z.infer<typeof schema>;

const fieldClass =
    'w-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] pl-12 pr-12 py-3.5 body-text text-[var(--color-text-primary)] transition-colors focus:border-[var(--color-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/20';

export function RegisterForm({ onSwitchToLogin }: { onSwitchToLogin: () => void }) {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [serverError, setServerError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<Values>({ resolver: zodResolver(schema) });

    const onSubmit = async ({ email, password, confirmPassword, name }: Values) => {
        setServerError(null);
        const result = await authService.register(email, password, confirmPassword, name);
        if (result.success) {
            setSuccess(true);
            setTimeout(onSwitchToLogin, 1400);
        } else {
            setServerError(result.error || 'Registration failed');
        }
    };

    const handleGoogleAuth = async () => {
        setServerError(null);
        const result = await authService.googleAuth();
        if (result.success) window.location.assign('/');
        else setServerError(result.error || 'Google authentication failed');
    };

    if (success) {
        return (
            <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="py-8 text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-600/10">
                    <CheckCircle2 size={32} className="text-green-600 dark:text-green-400" />
                </div>
                <h3 className="heading-primary text-2xl text-[var(--color-primary)]">Account created</h3>
                <p className="body-text mt-2 text-[var(--color-text-muted)]">Redirecting you to sign in…</p>
            </motion.div>
        );
    }

    return (
        <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
            {serverError && (
                <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    role="alert"
                    className="mb-6 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 body-text text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400"
                >
                    {serverError}
                </motion.div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                <div>
                    <label htmlFor="name" className="body-text mb-2 block text-sm font-medium">Full name</label>
                    <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" size={18} />
                        <input id="name" autoComplete="name" placeholder="Jane Doe" className={fieldClass} aria-invalid={!!errors.name} {...register('name')} />
                    </div>
                    {errors.name && <p className="mt-1.5 text-xs text-red-600">{errors.name.message}</p>}
                </div>

                <div>
                    <label htmlFor="email" className="body-text mb-2 block text-sm font-medium">Email address</label>
                    <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" size={18} />
                        <input id="email" type="email" autoComplete="email" placeholder="you@example.com" className={fieldClass} aria-invalid={!!errors.email} {...register('email')} />
                    </div>
                    {errors.email && <p className="mt-1.5 text-xs text-red-600">{errors.email.message}</p>}
                </div>

                <div>
                    <label htmlFor="password" className="body-text mb-2 block text-sm font-medium">Password</label>
                    <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" size={18} />
                        <input id="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Create a strong password" className={fieldClass} aria-invalid={!!errors.password} {...register('password')} />
                        <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-primary)]">
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                    {errors.password && <p className="mt-1.5 text-xs text-red-600">{errors.password.message}</p>}
                </div>

                <div>
                    <label htmlFor="confirmPassword" className="body-text mb-2 block text-sm font-medium">Confirm password</label>
                    <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" size={18} />
                        <input id="confirmPassword" type={showConfirm ? 'text' : 'password'} autoComplete="new-password" placeholder="Confirm your password" className={fieldClass} aria-invalid={!!errors.confirmPassword} {...register('confirmPassword')} />
                        <button type="button" onClick={() => setShowConfirm((v) => !v)} aria-label={showConfirm ? 'Hide password' : 'Show password'} className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-primary)]">
                            {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                    {errors.confirmPassword && <p className="mt-1.5 text-xs text-red-600">{errors.confirmPassword.message}</p>}
                </div>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--color-primary)] py-3.5 body-text font-medium text-white transition-all hover:bg-[var(--color-primary-dark)] hover:shadow-[var(--shadow-md)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : <>Create account <ArrowRight size={18} /></>}
                </button>
            </form>

            <div className="relative my-7">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-[var(--color-border)]" /></div>
                <div className="relative flex justify-center"><span className="bg-[var(--color-bg-card)] px-4 body-text text-sm text-[var(--color-text-muted)]">Or sign up with</span></div>
            </div>

            <button
                type="button"
                onClick={handleGoogleAuth}
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] py-3.5 body-text transition-colors hover:border-[var(--color-accent)] disabled:opacity-60"
            >
                <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden>
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Continue with Google
            </button>

            <p className="mt-7 text-center body-text text-[var(--color-text-muted)]">
                Already have an account?{' '}
                <button type="button" onClick={onSwitchToLogin} className="font-medium text-[var(--color-primary)] transition-colors hover:text-[var(--color-accent-dark)]">
                    Sign in
                </button>
            </p>
        </motion.div>
    );
}

export default RegisterForm;
