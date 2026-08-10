import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../services/supabase';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import ConfirmDialog from '../components/ui/ConfirmDialog';

const passwordSchema = z
  .object({
    newPassword:     z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Passwords do not match',
    path:    ['confirmPassword'],
  });
type PasswordFormValues = z.infer<typeof passwordSchema>;

function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/30 p-6 space-y-5">
      <h2 className="font-display text-headline-md text-on-surface border-b border-outline-variant/30 pb-3">
        {title}
      </h2>
      {children}
    </div>
  );
}

export default function SettingsPage() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [showSignOutDialog, setShowSignOutDialog] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PasswordFormValues>({ resolver: zodResolver(passwordSchema) });

  const handlePasswordChange = async (values: PasswordFormValues) => {
    setChangingPassword(true);
    const { error } = await supabase.auth.updateUser({ password: values.newPassword });
    setChangingPassword(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Password updated successfully');
      reset();
    }
  };

  const handleSignOut = async () => {
    await signOut();
    toast.success('Signed out');
    navigate('/login', { replace: true });
  };

  return (
    <div className="page-enter max-w-2xl mx-auto space-y-6">
      <PageHeader title="Settings" />

      {/* Account Info */}
      <SettingsSection title="Account">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-primary-container flex items-center justify-center flex-shrink-0">
            <span className="material-symbols-outlined text-2xl text-on-primary-container">
              person
            </span>
          </div>
          <div>
            <p className="text-body-md font-medium text-on-surface">{user?.email}</p>
            <p className="text-label-sm text-on-surface-variant mt-0.5">
              User ID: {user?.id?.slice(0, 8)}…
            </p>
          </div>
        </div>
      </SettingsSection>

      {/* Change Password */}
      <SettingsSection title="Change Password">
        <form onSubmit={handleSubmit(handlePasswordChange)} noValidate className="space-y-4">
          <div>
            <label className="block text-label-sm text-on-surface-variant mb-1.5">
              New password
            </label>
            <input
              {...register('newPassword')}
              type="password"
              autoComplete="new-password"
              placeholder="Min. 8 characters"
              className={`form-input ${errors.newPassword ? 'border-error' : ''}`}
            />
            {errors.newPassword && (
              <p className="text-label-sm text-error mt-1.5">{errors.newPassword.message}</p>
            )}
          </div>
          <div>
            <label className="block text-label-sm text-on-surface-variant mb-1.5">
              Confirm new password
            </label>
            <input
              {...register('confirmPassword')}
              type="password"
              autoComplete="new-password"
              placeholder="Repeat password"
              className={`form-input ${errors.confirmPassword ? 'border-error' : ''}`}
            />
            {errors.confirmPassword && (
              <p className="text-label-sm text-error mt-1.5">{errors.confirmPassword.message}</p>
            )}
          </div>
          <div className="pt-1">
            <Button type="submit" loading={changingPassword} icon="lock">
              Update password
            </Button>
          </div>
        </form>
      </SettingsSection>

      {/* App info */}
      <SettingsSection title="About">
        <div className="space-y-3 text-body-md text-on-surface-variant">
          <div className="flex items-center justify-between py-2 border-b border-outline-variant/20">
            <span>Application</span>
            <span className="text-on-surface font-medium">My Closet</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-outline-variant/20">
            <span>Version</span>
            <span className="text-on-surface font-medium">1.0.0</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span>Stack</span>
            <span className="text-on-surface font-medium">React · FastAPI · Supabase</span>
          </div>
        </div>
      </SettingsSection>

      {/* Quick links */}
      <SettingsSection title="Navigation">
        <div className="space-y-1">
          {[
            { to: '/dashboard',     icon: 'grid_view',    label: 'Dashboard'    },
            { to: '/closet',        icon: 'checkroom',    label: 'My Closet'    },
            { to: '/outfits',       icon: 'collections',  label: 'Outfits'      },
            { to: '/favorites',     icon: 'favorite',     label: 'Favorites'    },
          ].map(({ to, icon, label }) => (
            <button
              key={to}
              onClick={() => navigate(to)}
              className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors text-body-md"
            >
              <span className="material-symbols-outlined text-[20px]">{icon}</span>
              {label}
              <span className="material-symbols-outlined text-[16px] ml-auto">chevron_right</span>
            </button>
          ))}
        </div>
      </SettingsSection>

      {/* Danger zone */}
      <SettingsSection title="Session">
        <p className="text-body-md text-on-surface-variant">
          You are signed in as <span className="text-on-surface font-medium">{user?.email}</span>.
        </p>
        <Button
          variant="danger"
          icon="logout"
          onClick={() => setShowSignOutDialog(true)}
        >
          Sign out
        </Button>
      </SettingsSection>

      <ConfirmDialog
        open={showSignOutDialog}
        onClose={() => setShowSignOutDialog(false)}
        onConfirm={handleSignOut}
        title="Sign out"
        message="Are you sure you want to sign out of My Closet?"
        confirmLabel="Sign out"
      />
    </div>
  );
}
