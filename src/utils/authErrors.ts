import type { AvatarColor, LearningTrack } from '../types/isl';

export const PROFILE_CONSTRAINTS = {
  fullNameMin: 2,
  fullNameMax: 80,
  emailMax: 160,
  bioMax: 240,
  dailyGoalMin: 5,
  dailyGoalMax: 180,
  passwordMin: 8,
  enrolledCoursesMax: 10,
} as const;

export const ALLOWED_TRACKS: readonly LearningTrack[] = [
  'Beginner Foundations',
  'Conversational ISL',
  'Academic & Workplace',
];

export const ALLOWED_AVATAR_COLORS: readonly AvatarColor[] = [
  'violet',
  'indigo',
  'plum',
  'amethyst',
];

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function isValidEmailFormat(email: string): boolean {
  const trimmed = email.trim();
  return (
    trimmed.length >= 5 &&
    trimmed.length <= PROFILE_CONSTRAINTS.emailMax &&
    EMAIL_PATTERN.test(trimmed)
  );
}

export function validateLoginForm(email: string, password: string): string | null {
  if (!isValidEmailFormat(email)) {
    return 'Please enter a valid student email address.';
  }
  if (!password || password.length < 6) {
    return 'Please enter your password (at least 6 characters).';
  }
  return null;
}

export function validateRegistrationForm(input: {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}): string | null {
  const name = input.fullName.trim();
  if (
    name.length < PROFILE_CONSTRAINTS.fullNameMin ||
    name.length > PROFILE_CONSTRAINTS.fullNameMax
  ) {
    return `Full name must be between ${PROFILE_CONSTRAINTS.fullNameMin} and ${PROFILE_CONSTRAINTS.fullNameMax} characters.`;
  }
  if (!isValidEmailFormat(input.email)) {
    return 'Please enter a valid email address.';
  }
  if (input.password.length < PROFILE_CONSTRAINTS.passwordMin) {
    return `Password must be at least ${PROFILE_CONSTRAINTS.passwordMin} characters long.`;
  }
  if (input.password !== input.confirmPassword) {
    return 'Passwords do not match. Please check and try again.';
  }
  return null;
}

export function validatePasswordChangeForm(input: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}): string | null {
  if (!input.currentPassword) {
    return 'Enter your current password to verify your account.';
  }
  if (input.newPassword.length < PROFILE_CONSTRAINTS.passwordMin) {
    return `New password must be at least ${PROFILE_CONSTRAINTS.passwordMin} characters long.`;
  }
  if (input.newPassword !== input.confirmPassword) {
    return 'New password and confirmation do not match.';
  }
  if (input.currentPassword === input.newPassword) {
    return 'New password must be different from your current password.';
  }
  return null;
}

export function sanitizeProfileInput(input: {
  fullName: string;
  bio: string;
  learningTrack: LearningTrack;
  dailyGoalMinutes: number;
  avatarColor: AvatarColor;
}): {
  fullName: string;
  bio: string;
  learningTrack: LearningTrack;
  dailyGoalMinutes: number;
  avatarColor: AvatarColor;
} {
  const cleanName = input.fullName.trim().slice(0, PROFILE_CONSTRAINTS.fullNameMax);
  const cleanBio = input.bio.trim().slice(0, PROFILE_CONSTRAINTS.bioMax);
  const cleanGoal = Math.min(
    PROFILE_CONSTRAINTS.dailyGoalMax,
    Math.max(PROFILE_CONSTRAINTS.dailyGoalMin, Math.round(Number(input.dailyGoalMinutes) || 20)),
  );
  const cleanTrack: LearningTrack = ALLOWED_TRACKS.includes(input.learningTrack)
    ? input.learningTrack
    : 'Beginner Foundations';
  const cleanColor: AvatarColor = ALLOWED_AVATAR_COLORS.includes(input.avatarColor)
    ? input.avatarColor
    : 'violet';

  return {
    fullName: cleanName,
    bio: cleanBio,
    learningTrack: cleanTrack,
    dailyGoalMinutes: cleanGoal,
    avatarColor: cleanColor,
  };
}

export function mapFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';

  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in or resetting your password.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Your password is too weak. Choose at least 8 characters with letters and numbers.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password. Please verify your details and try again.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a few minutes before trying again.';
    case 'auth/network-request-failed':
      return 'Network connection error. Please check your internet connection and retry.';
    case 'auth/requires-recent-login':
      return 'For security, please sign out and sign back in before changing your password.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not yet enabled for this Firebase project. Enable Email/Password in Firebase Console under Authentication > Sign-in method.';
    case 'auth/user-disabled':
      return 'This student account has been disabled. Please contact support.';
    default:
      if (error instanceof Error && error.message) {
        return error.message.replace(/^Firebase:\s*/i, '');
      }
      return 'Authentication could not be completed. Please try again.';
  }
}
