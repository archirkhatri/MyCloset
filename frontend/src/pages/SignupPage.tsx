import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { supabase } from '../services/supabase';

const schema = z
  .object({
    email: z.string().email('Enter a valid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });
type FormData = z.infer<typeof schema>;

export default function SignupPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Account created! Please check your email to confirm.');
      navigate('/login', { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-10">
          <span className="material-symbols-outlined text-4xl text-primary mb-3 block">
            checkroom
          </span>
          <h1 className="font-display text-headline-md text-on-surface">My Closet</h1>
          <p className="text-body-md text-on-surface-variant mt-1">Create your wardrobe</p>
        </div>

        <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/40 p-8 soft-shadow">
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1.5">
                Email address
              </label>
              <input
                {...register('email')}
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className="form-input"
              />
              {errors.email && (
                <p className="text-label-sm text-error mt-1.5">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1.5">
                Password
              </label>
              <input
                {...register('password')}
                type="password"
                autoComplete="new-password"
                placeholder="Min. 8 characters"
                className="form-input"
              />
              {errors.password && (
                <p className="text-label-sm text-error mt-1.5">{errors.password.message}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1.5">
                Confirm password
              </label>
              <input
                {...register('confirmPassword')}
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                className="form-input"
              />
              {errors.confirmPassword && (
                <p className="text-label-sm text-error mt-1.5">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
              {loading ? 'Creating account…' : 'Create account'}
            </button>
          </form>
        </div>

        <p className="text-center text-body-md text-on-surface-variant mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-on-surface font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
