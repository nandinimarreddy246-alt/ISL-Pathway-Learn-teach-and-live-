import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidEmailFormat,
  mapFirebaseAuthError,
  sanitizeProfileInput,
  validateLoginForm,
  validatePasswordChangeForm,
  validateRegistrationForm,
} from './authErrors';

test('email validation rejects malformed emails and accepts valid ones', () => {
  assert.equal(isValidEmailFormat('student@example.com'), true);
  assert.equal(isValidEmailFormat('not-an-email'), false);
  assert.equal(isValidEmailFormat('a@b'), false);
});

test('login validation checks email and minimum password length', () => {
  assert.ok(validateLoginForm('bad', 'password123'));
  assert.ok(validateLoginForm('student@example.com', '123'));
  assert.equal(validateLoginForm('student@example.com', '123456'), null);
});

test('registration validation enforces name length, email, and matching passwords', () => {
  assert.ok(
    validateRegistrationForm({
      fullName: 'A',
      email: 'student@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    }),
  );
  assert.ok(
    validateRegistrationForm({
      fullName: 'Aarav Sharma',
      email: 'student@example.com',
      password: 'Password123',
      confirmPassword: 'Mismatch123',
    }),
  );
  assert.equal(
    validateRegistrationForm({
      fullName: 'Aarav Sharma',
      email: 'student@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    }),
    null,
  );
});

test('password change validation checks current password and mismatch', () => {
  assert.ok(
    validatePasswordChangeForm({
      currentPassword: '',
      newPassword: 'NewPassword123',
      confirmPassword: 'NewPassword123',
    }),
  );
  assert.ok(
    validatePasswordChangeForm({
      currentPassword: 'SamePassword123',
      newPassword: 'SamePassword123',
      confirmPassword: 'SamePassword123',
    }),
  );
  assert.equal(
    validatePasswordChangeForm({
      currentPassword: 'OldPassword123',
      newPassword: 'NewPassword123',
      confirmPassword: 'NewPassword123',
    }),
    null,
  );
});

test('sanitizeProfileInput clamps values to Firestore blueprint constraints', () => {
  const sanitized = sanitizeProfileInput({
    fullName: '  Kavya Iyer  ',
    bio: 'x'.repeat(300),
    learningTrack: 'Conversational ISL',
    dailyGoalMinutes: 500,
    avatarColor: 'plum',
  });
  assert.equal(sanitized.fullName, 'Kavya Iyer');
  assert.equal(sanitized.bio.length, 240);
  assert.equal(sanitized.dailyGoalMinutes, 180);
  assert.equal(sanitized.learningTrack, 'Conversational ISL');
  assert.equal(sanitized.avatarColor, 'plum');
});

test('mapFirebaseAuthError provides clear user-facing messages', () => {
  assert.match(
    mapFirebaseAuthError({ code: 'auth/email-already-in-use' }),
    /already exists/i,
  );
  assert.match(
    mapFirebaseAuthError({ code: 'auth/invalid-credential' }),
    /Incorrect email or password/i,
  );
  assert.match(
    mapFirebaseAuthError({ code: 'auth/operation-not-allowed' }),
    /Firebase Console/i,
  );
});
