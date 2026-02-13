'use client';

import { IEntityUser } from '@sgtrusty/common';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { ApiResponse, useApi } from '../_components/hooks/useApi';

/**
 * Validation Logic
 * Allows: English, Latin/Accented chars (á, ë, etc), spaces, hyphens, apostrophes.
 * Blocks: < > / \ | [ ] { } $ % ^ * + = _ ~
 */
const VALID_NAME_REGEX = /^[a-zA-Z0-9\u00C0-\u017F\s\-'.]+$/;

const validateProfile = (data: IEntityUser | null) => {
  const errors: Record<string, string> = {};
  if (!data) return errors;

  const first = (data.firstName || '').trim();
  const last = (data.lastName || '').trim();

  // First Name Rules
  if (!first) {
    errors.firstName = 'Required';
  } else if (first.length < 2) {
    errors.firstName = 'Min 2 chars';
  } else if (first.length > 25) {
    errors.firstName = 'Max 25 chars';
  } else if (!VALID_NAME_REGEX.test(first)) {
    errors.firstName = 'Invalid characters';
  }

  // Last Name Rules
  if (!last) {
    errors.lastName = 'Required';
  } else if (last.length > 25) {
    errors.lastName = 'Max 25 chars';
  } else if (last && !VALID_NAME_REGEX.test(last)) {
    errors.lastName = 'Invalid characters';
  }

  return errors;
};

export default function ProfilePage() {
  const router = useRouter();
  const [profileDataApi, profileDataStable] = useApi<IEntityUser>('api/user/profile');

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<IEntityUser | null>(null);
  const [formData, setFormData] = useState<IEntityUser | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string>(
    'https://api.dicebear.com/7.x/avataaars/svg?seed=jdoe',
  );

  // Compute errors on every render based on current formData state
  const errors = useMemo(() => validateProfile(formData), [formData]);
  const isValid = Object.keys(errors).length === 0;

  const assignAvatar = useCallback((data: IEntityUser) => {
    const dicebearUrl = 'https://api.dicebear.com/7.x/avataaars/svg?seed=';
    const name = data?.firstName ? `${data.firstName}${data.lastName || ''}` : 'JDoe';
    setAvatarUrl(`${dicebearUrl}${encodeURIComponent(name)}`);
  }, []);

  const handleDiscard = useCallback(() => {
    setIsEditing(false);
    setFormData(profile);
  }, [profile]);

  const handleSave = useCallback(async () => {
    if (!formData || !isValid || loading) {
      if (!isValid) toast.error('Please fix validation errors before saving.');
      return;
    }

    setLoading(true);
    try {
      const { response }: ApiResponse<IEntityUser> = await profileDataApi({
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response) {
        setProfile(response);
        setIsEditing(false);
        assignAvatar(response);
        toast.success('Profile updated');
      }
    } catch {
      toast.error('Failed to save changes.');
    } finally {
      setLoading(false);
    }
  }, [formData, isValid, loading, profileDataApi, assignAvatar]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isEditing) return;
      if (event.key === 'Escape') handleDiscard();
      if (event.key === 'Enter') {
        const isInput = event.target instanceof HTMLInputElement;
        if (isInput) {
          if (isValid) void handleSave();
          else toast.error('Check fields for errors');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isEditing, handleDiscard, handleSave, isValid]);

  // Init
  useEffect(() => {
    const init = async () => {
      const { response }: ApiResponse<IEntityUser> = await profileDataApi(undefined, {
        [401]: () => router.push('/login?problem=session_expired'),
      });
      setLoading(false);
      if (response) {
        setProfile(response);
        setFormData(response);
        assignAvatar(response);
      }
    };
    void init();
  }, [profileDataApi, router, assignAvatar]);

  if (loading && !profile) return <ProfileSkeleton />;

  return (
    <div
      className={`transition-opacity duration-500 ${profileDataStable ? 'opacity-50' : 'opacity-100'}`}
    >
      <div className="min-h-screen bg-black pt-32 pb-24 text-white">
        <div className="mx-auto max-w-3xl px-6">
          <div className="mb-12 flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight">User Profile</h1>
              <p className="mt-2 text-zinc-500">
                {isEditing ? 'Press Enter to save, ESC to discard' : 'Manage your identity.'}
              </p>
            </div>
            <button
              onClick={() => (isEditing ? void handleSave() : setIsEditing(true))}
              disabled={loading || (isEditing && !isValid)}
              className={`flex h-11 items-center justify-center rounded-xl px-6 text-sm font-bold transition-all active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed ${
                isEditing
                  ? 'bg-blue-600 hover:bg-blue-500'
                  : 'border border-white/10 bg-white/5 hover:bg-white/10'
              }`}
            >
              {loading ? 'Saving...' : isEditing ? 'Save Changes' : 'Edit Profile'}
            </button>
          </div>

          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-zinc-900/50 p-8 backdrop-blur-xl md:p-12">
            <div className="flex flex-col gap-10 md:flex-row">
              <div className="flex flex-col items-center gap-4 my-2">
                <span className="text-[10px] font-mono text-zinc-600 uppercase">Your Avatar:</span>
                <div className="relative h-32 w-32 overflow-hidden rounded-2xl border-2 border-white/10 bg-black">
                  <Image
                    src={avatarUrl}
                    alt="Avatar"
                    fill
                    sizes="128px"
                    className="object-cover"
                    unoptimized={process.env.NODE_ENV === 'development'}
                  />
                </div>
              </div>

              <div className="flex-1 grid grid-cols-1 gap-6 sm:grid-cols-2">
                <Field label="First Name" isEditing={isEditing} error={errors.firstName}>
                  <input
                    type="text"
                    disabled={!isEditing}
                    value={formData?.firstName || ''}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev!, firstName: e.target.value }))
                    }
                    className="w-full bg-transparent text-lg font-medium outline-none disabled:text-zinc-500"
                  />
                </Field>

                <Field label="Last Name" isEditing={isEditing} error={errors.lastName}>
                  <input
                    type="text"
                    disabled={!isEditing}
                    value={formData?.lastName || ''}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev!, lastName: e.target.value }))
                    }
                    className="w-full bg-transparent text-lg font-medium outline-none disabled:text-zinc-500"
                  />
                </Field>

                <Field label="Email Address" isEditing={false} className="sm:col-span-2 opacity-50">
                  <input
                    type="email"
                    disabled
                    value={formData?.email || ''}
                    className="w-full bg-transparent text-lg font-medium outline-none cursor-not-allowed"
                  />
                </Field>
              </div>
            </div>

            {isEditing && (
              <div className="mt-10 flex justify-end border-t border-white/5 pt-6 animate-in fade-in slide-in-from-bottom-2">
                <button
                  onClick={handleDiscard}
                  className="text-sm font-medium text-zinc-500 hover:text-white"
                >
                  Discard changes (Esc)
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface FieldProps {
  label: string;
  children: React.ReactNode;
  isEditing: boolean;
  className?: string;
  error?: string;
}

export function Field({ label, children, isEditing, className = '', error }: FieldProps) {
  const stateClasses = isEditing
    ? error
      ? 'border-red-500/40 bg-red-500/5'
      : 'border-blue-500/40 bg-blue-500/5'
    : 'border-white/5 bg-white/[0.02]';

  return (
    <div
      className={`group flex flex-col gap-2 rounded-xl border p-4 transition-all duration-300 ${stateClasses} ${className}`}
    >
      <div className="flex justify-between items-center">
        <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
          {label}
        </span>
        {isEditing && error && (
          <span className="text-[10px] font-bold text-red-500 uppercase">{error}</span>
        )}
      </div>
      <div className="flex-1">{children}</div>
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="min-h-screen bg-black pt-32 pb-24 text-white animate-pulse">
      <div className="mx-auto max-w-3xl px-6">
        <div className="h-10 w-48 rounded-lg bg-zinc-800 mb-4" />
        <div className="h-[300px] rounded-3xl bg-zinc-900/50" />
      </div>
    </div>
  );
}
