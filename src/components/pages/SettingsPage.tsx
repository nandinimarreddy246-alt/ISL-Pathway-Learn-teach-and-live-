import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Loader2,
  LogOut,
  Save,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { AvatarColor, LearningTrack } from '../../types/isl';
import {
  ALLOWED_AVATAR_COLORS,
  ALLOWED_TRACKS,
  PROFILE_CONSTRAINTS,
  validatePasswordChangeForm,
} from '../../utils/authErrors';
import { Avatar } from '../Avatar';

const AVATAR_LABELS: Record<AvatarColor, string> = {
  violet: 'Royal Violet',
  indigo: 'Deep Indigo',
  plum: 'Plum',
  amethyst: 'Amethyst',
};

export function SettingsPage() {
  const { profile, user, updateSettings, changePassword, resetPassword, logout } =
    useAuth();

  const [fullName, setFullName] = useState(profile?.fullName ?? '');
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [learningTrack, setLearningTrack] = useState<LearningTrack>(
    profile?.learningTrack ?? 'Beginner Foundations',
  );
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState<number>(
    profile?.dailyGoalMinutes ?? 20,
  );
  const [avatarColor, setAvatarColor] = useState<AvatarColor>(
    profile?.avatarColor ?? 'violet',
  );

  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [passwordNotice, setPasswordNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [sendingReset, setSendingReset] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName);
      setBio(profile.bio);
      setLearningTrack(profile.learningTrack);
      setDailyGoalMinutes(profile.dailyGoalMinutes);
      setAvatarColor(profile.avatarColor);
    }
  }, [profile]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setProfileNotice(null);

    const trimmedName = fullName.trim();
    if (
      trimmedName.length < PROFILE_CONSTRAINTS.fullNameMin ||
      trimmedName.length > PROFILE_CONSTRAINTS.fullNameMax
    ) {
      setProfileNotice({
        type: 'error',
        text: `Full name must be between ${PROFILE_CONSTRAINTS.fullNameMin} and ${PROFILE_CONSTRAINTS.fullNameMax} characters.`,
      });
      return;
    }

    setSavingProfile(true);
    try {
      await updateSettings({
        fullName: trimmedName,
        bio,
        learningTrack,
        dailyGoalMinutes,
        avatarColor,
      });
      setProfileNotice({
        type: 'success',
        text: 'Student profile updated in Cloud Firestore.',
      });
    } catch (err) {
      setProfileNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save profile changes.',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordNotice(null);

    const validationError = validatePasswordChangeForm({
      currentPassword,
      newPassword,
      confirmPassword,
    });
    if (validationError) {
      setPasswordNotice({ type: 'error', text: validationError });
      return;
    }

    setUpdatingPassword(true);
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordNotice({
        type: 'success',
        text: 'Your password has been updated.',
      });
    } catch (err) {
      setPasswordNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to update password.',
      });
    } finally {
      setUpdatingPassword(false);
    }
  };

  const handleSendResetEmail = async () => {
    if (!user?.email) return;
    setPasswordNotice(null);
    setSendingReset(true);
    try {
      await resetPassword(user.email);
      setPasswordNotice({
        type: 'success',
        text: `A password reset link was sent to ${user.email}.`,
      });
    } catch (err) {
      setPasswordNotice({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Could not send password reset email.',
      });
    } finally {
      setSendingReset(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="space-y-8 max-w-3xl">
      {/* Student Profile Information */}
      <section className="bg-white border border-[#EAE6F3] rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-4 pb-6 border-b border-[#EAE6F3] mb-6">
          <Avatar
            name={fullName || profile?.fullName || 'Student'}
            color={avatarColor}
            size="lg"
          />
          <div>
            <h2 className="text-lg font-semibold text-[#1E1B2E]">
              Student Profile Information
            </h2>
            <p className="text-sm text-[#5B5470] mt-0.5">
              Changes save privately to your personal Firestore document.
            </p>
          </div>
        </div>

        {profileNotice && (
          <div
            role={profileNotice.type === 'error' ? 'alert' : 'status'}
            className={`mb-5 p-3.5 rounded-xl border text-sm flex items-start gap-2.5 ${
              profileNotice.type === 'error'
                ? 'bg-rose-50 border-rose-200 text-rose-900'
                : 'bg-emerald-50 border-emerald-200 text-emerald-900'
            }`}
          >
            {profileNotice.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <span>{profileNotice.text}</span>
          </div>
        )}

        <form onSubmit={handleSaveProfile} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="settings-fullname"
                className="block text-sm font-medium text-[#1E1B2E] mb-1.5"
              >
                Full name
              </label>
              <input
                id="settings-fullname"
                type="text"
                required
                maxLength={PROFILE_CONSTRAINTS.fullNameMax}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6EB] bg-white text-sm text-[#1E1B2E] focus:border-[#6D28D9] focus:outline-none min-h-[44px]"
              />
            </div>

            <div>
              <label
                htmlFor="settings-track"
                className="block text-sm font-medium text-[#1E1B2E] mb-1.5"
              >
                Learning track
              </label>
              <select
                id="settings-track"
                value={learningTrack}
                onChange={(e) => setLearningTrack(e.target.value as LearningTrack)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6EB] bg-white text-sm text-[#1E1B2E] focus:border-[#6D28D9] focus:outline-none min-h-[44px]"
              >
                {ALLOWED_TRACKS.map((track) => (
                  <option key={track} value={track}>
                    {track}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="settings-goal"
                className="block text-sm font-medium text-[#1E1B2E] mb-1.5"
              >
                Daily study goal (minutes)
              </label>
              <input
                id="settings-goal"
                type="number"
                min={PROFILE_CONSTRAINTS.dailyGoalMin}
                max={PROFILE_CONSTRAINTS.dailyGoalMax}
                value={dailyGoalMinutes}
                onChange={(e) => setDailyGoalMinutes(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6EB] bg-white text-sm text-[#1E1B2E] font-mono tabular-nums focus:border-[#6D28D9] focus:outline-none min-h-[44px]"
              />
            </div>

            <div>
              <label
                htmlFor="settings-avatar-color"
                className="block text-sm font-medium text-[#1E1B2E] mb-1.5"
              >
                Avatar accent
              </label>
              <select
                id="settings-avatar-color"
                value={avatarColor}
                onChange={(e) => setAvatarColor(e.target.value as AvatarColor)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6EB] bg-white text-sm text-[#1E1B2E] focus:border-[#6D28D9] focus:outline-none min-h-[44px]"
              >
                {ALLOWED_AVATAR_COLORS.map((color) => (
                  <option key={color} value={color}>
                    {AVATAR_LABELS[color]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="settings-bio"
                className="block text-sm font-medium text-[#1E1B2E]"
              >
                Learning goal note
              </label>
              <span className="text-xs font-mono tabular-nums text-[#7C7494]">
                {bio.length}/{PROFILE_CONSTRAINTS.bioMax}
              </span>
            </div>
            <textarea
              id="settings-bio"
              rows={3}
              maxLength={PROFILE_CONSTRAINTS.bioMax}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Share why you are learning Indian Sign Language..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6EB] bg-white text-sm text-[#1E1B2E] placeholder:text-[#968EAE] focus:border-[#6D28D9] focus:outline-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-60 text-white text-sm font-medium transition-colors min-h-[44px] whitespace-nowrap shrink-0"
            >
              {savingProfile ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{savingProfile ? 'Saving...' : 'Save Profile'}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Account Settings Summary */}
      <section className="bg-white border border-[#EAE6F3] rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-2.5 mb-4">
          <ShieldCheck className="w-5 h-5 text-[#6D28D9]" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-[#1E1B2E]">
            Account Settings
          </h2>
        </div>

        <dl className="divide-y divide-[#EAE6F3] border-t border-b border-[#EAE6F3] text-sm">
          <div className="py-3.5 flex flex-col sm:flex-row sm:justify-between gap-1">
            <dt className="text-[#5B5470]">Registered Email</dt>
            <dd className="font-medium text-[#1E1B2E]">
              {user?.email ?? profile?.email ?? '—'}
            </dd>
          </div>
          <div className="py-3.5 flex flex-col sm:flex-row sm:justify-between gap-1">
            <dt className="text-[#5B5470]">Account Isolation</dt>
            <dd className="font-medium text-emerald-700">
              Private student workspace (Firebase Auth + Firestore)
            </dd>
          </div>
          <div className="py-3.5 flex flex-col sm:flex-row sm:justify-between gap-1">
            <dt className="text-[#5B5470]">Student ID</dt>
            <dd className="font-mono text-xs text-[#5B5470] break-all">
              {user?.uid ?? '—'}
            </dd>
          </div>
        </dl>
      </section>

      {/* Password Management */}
      <section className="bg-white border border-[#EAE6F3] rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <KeyRound className="w-5 h-5 text-[#6D28D9]" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-[#1E1B2E]">
              Password Management
            </h2>
          </div>

          <button
            type="button"
            disabled={sendingReset}
            onClick={handleSendResetEmail}
            className="text-xs font-medium text-[#6D28D9] hover:text-[#5B21B6] disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {sendingReset ? 'Sending reset link...' : 'Send password reset email'}
          </button>
        </div>

        {passwordNotice && (
          <div
            role={passwordNotice.type === 'error' ? 'alert' : 'status'}
            className={`mb-5 p-3.5 rounded-xl border text-sm flex items-start gap-2.5 ${
              passwordNotice.type === 'error'
                ? 'bg-rose-50 border-rose-200 text-rose-900'
                : 'bg-emerald-50 border-emerald-200 text-emerald-900'
            }`}
          >
            {passwordNotice.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <span>{passwordNotice.text}</span>
          </div>
        )}

        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label
              htmlFor="settings-current-password"
              className="block text-sm font-medium text-[#1E1B2E] mb-1.5"
            >
              Current password
            </label>
            <input
              id="settings-current-password"
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6EB] bg-white text-sm text-[#1E1B2E] focus:border-[#6D28D9] focus:outline-none min-h-[44px]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="settings-new-password"
                className="block text-sm font-medium text-[#1E1B2E] mb-1.5"
              >
                New password
              </label>
              <input
                id="settings-new-password"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6EB] bg-white text-sm text-[#1E1B2E] focus:border-[#6D28D9] focus:outline-none min-h-[44px]"
              />
            </div>

            <div>
              <label
                htmlFor="settings-confirm-password"
                className="block text-sm font-medium text-[#1E1B2E] mb-1.5"
              >
                Confirm new password
              </label>
              <input
                id="settings-confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6EB] bg-white text-sm text-[#1E1B2E] focus:border-[#6D28D9] focus:outline-none min-h-[44px]"
              />
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={updatingPassword}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-[#DDD6EB] hover:bg-[#F5F3FA] disabled:opacity-60 text-sm font-medium text-[#1E1B2E] transition-colors min-h-[44px] whitespace-nowrap shrink-0"
            >
              {updatingPassword && (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              )}
              <span>{updatingPassword ? 'Updating...' : 'Update Password'}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Session & Sign Out */}
      <section className="bg-white border border-[#EAE6F3] rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-[#1E1B2E]">Sign Out</h2>
          <p className="text-sm text-[#5B5470] mt-0.5">
            End your current session on this device. Your saved progress stays safely in Firestore.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 text-sm font-medium transition-colors min-h-[44px] whitespace-nowrap shrink-0"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span>{loggingOut ? 'Signing out...' : 'Log Out'}</span>
        </button>
      </section>
    </div>
  );
}
