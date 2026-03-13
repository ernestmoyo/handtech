import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import api from '@/lib/api';
import { toast } from 'sonner';
import { User, Lock, Shield } from 'lucide-react';

const passwordSchema = z
  .object({
    oldPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(6, 'New password must be at least 6 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type PasswordFormValues = z.infer<typeof passwordSchema>;

export default function SettingsPage() {
  const { user } = useAuth();
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
  });

  const onPasswordChange = async (values: PasswordFormValues) => {
    try {
      setIsChangingPassword(true);
      await api.put('/auth/change-password', {
        oldPassword: values.oldPassword,
        newPassword: values.newPassword,
      });
      toast.success('Password changed successfully');
      reset();
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Failed to change password';
      toast.error(message);
    } finally {
      setIsChangingPassword(false);
    }
  };

  const labelClass = 'block text-sm font-medium text-gray-700 mb-1';
  const errorClass = 'mt-1 text-xs text-red-600';

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="mt-1 text-sm text-gray-500">Manage your account settings</p>
      </div>

      {/* Profile Info */}
      <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-gray-200 px-6 py-4">
          <User className="h-5 w-5 text-navy-600" />
          <h2 className="text-base font-semibold text-gray-900">Profile Information</h2>
        </div>
        <div className="px-6 py-4 space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-xs font-medium uppercase tracking-wider text-gray-500">
                First Name
              </span>
              <p className="mt-0.5 text-sm text-gray-900">{user?.firstName}</p>
            </div>
            <div>
              <span className="text-xs font-medium uppercase tracking-wider text-gray-500">
                Last Name
              </span>
              <p className="mt-0.5 text-sm text-gray-900">{user?.lastName}</p>
            </div>
          </div>
          <div>
            <span className="text-xs font-medium uppercase tracking-wider text-gray-500">
              Email
            </span>
            <p className="mt-0.5 text-sm text-gray-900">{user?.email}</p>
          </div>
          <div>
            <span className="text-xs font-medium uppercase tracking-wider text-gray-500">
              Role
            </span>
            <div className="mt-1 flex items-center gap-2">
              <Shield className="h-4 w-4 text-navy-500" />
              <span className="inline-flex items-center rounded-full bg-navy-50 px-2.5 py-0.5 text-xs font-medium text-navy-700">
                {user?.role}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Change Password */}
      <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-gray-200 px-6 py-4">
          <Lock className="h-5 w-5 text-navy-600" />
          <h2 className="text-base font-semibold text-gray-900">Change Password</h2>
        </div>
        <form onSubmit={handleSubmit(onPasswordChange)} className="px-6 py-4 space-y-4">
          <div>
            <label className={labelClass}>Current Password</label>
            <Input type="password" {...register('oldPassword')} placeholder="Enter current password" />
            {errors.oldPassword && <p className={errorClass}>{errors.oldPassword.message}</p>}
          </div>
          <div>
            <label className={labelClass}>New Password</label>
            <Input type="password" {...register('newPassword')} placeholder="Enter new password" />
            {errors.newPassword && <p className={errorClass}>{errors.newPassword.message}</p>}
          </div>
          <div>
            <label className={labelClass}>Confirm New Password</label>
            <Input type="password" {...register('confirmPassword')} placeholder="Confirm new password" />
            {errors.confirmPassword && (
              <p className={errorClass}>{errors.confirmPassword.message}</p>
            )}
          </div>
          <div className="pt-2">
            <Button type="submit" loading={isChangingPassword}>
              Update Password
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
