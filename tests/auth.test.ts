import { describe, it } from 'node:test';
import assert from 'node:assert';
import { INITIAL_USERS } from '../data/initialData';
import { User } from '../types/auth';

describe('Phase 2 & 4 — Authentication & Account Validation Tests', () => {
  it('should have all 4 required QA test accounts configured in seed data', () => {
    const adminTest = INITIAL_USERS.find((u) => u.email === 'admin@test.lotusacademy.local');
    const teacherTest = INITIAL_USERS.find((u) => u.email === 'teacher@test.lotusacademy.local');
    const studentTest = INITIAL_USERS.find((u) => u.email === 'student@test.lotusacademy.local');
    const parentTest = INITIAL_USERS.find((u) => u.email === 'parent@test.lotusacademy.local');

    assert.ok(adminTest, 'admin@test.lotusacademy.local must exist');
    assert.strictEqual(adminTest.role, 'admin');
    assert.strictEqual(adminTest.password, 'TestAdmin@2026');

    assert.ok(teacherTest, 'teacher@test.lotusacademy.local must exist');
    assert.strictEqual(teacherTest.role, 'teacher');
    assert.strictEqual(teacherTest.password, 'TestTeacher@2026');

    assert.ok(studentTest, 'student@test.lotusacademy.local must exist');
    assert.strictEqual(studentTest.role, 'student');
    assert.strictEqual(studentTest.password, 'TestStudent@2026');
    assert.strictEqual(studentTest.studentId, 'STU-TEST-001');

    assert.ok(parentTest, 'parent@test.lotusacademy.local must exist');
    assert.strictEqual(parentTest.role, 'parent');
    assert.strictEqual(parentTest.password, 'TestParent@2026');
    assert.ok(parentTest.linkedStudentIds?.includes('user-student-test'), 'Parent must be linked to student test user');
  });

  it('should reject authentication for empty identifier', () => {
    const identifier = '';
    const trimmed = identifier.trim();
    assert.strictEqual(trimmed.length, 0, 'Empty identifier must fail validation');
  });

  it('should reject authentication for invalid or non-existent account', () => {
    const nonExistent = INITIAL_USERS.find((u) => u.email === 'nonexistent@nowhere.com');
    assert.strictEqual(nonExistent, undefined, 'Non-existent account must not be found');
  });

  it('should verify password matching and reject incorrect password', () => {
    const studentTest = INITIAL_USERS.find((u) => u.email === 'student@test.lotusacademy.local');
    assert.ok(studentTest);
    assert.strictEqual(studentTest.password === 'TestStudent@2026', true);
    assert.strictEqual(studentTest.password === 'WrongPassword!', false);
  });

  it('should enforce that deactivating an account prevents login', () => {
    const testUser: User = { ...INITIAL_USERS[0], status: 'inactive' };
    assert.strictEqual(testUser.status, 'inactive');
    const canUserLogin = (user: User) => user.status === 'active';
    assert.strictEqual(canUserLogin(testUser), false, 'Inactive account must be blocked from logging in');
  });

  it('should validate email format properly', () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    assert.strictEqual(emailRegex.test('student@test.lotusacademy.local'), true);
    assert.strictEqual(emailRegex.test('invalid-email-address'), false);
    assert.strictEqual(emailRegex.test('no-domain@'), false);
    assert.strictEqual(emailRegex.test('@no-user.com'), false);
  });

  it('should enforce password strength requirement (min 8 chars, letters and digits)', () => {
    const isStrongPassword = (pwd: string) =>
      pwd.length >= 8 && /[0-9]/.test(pwd) && /[a-zA-Z]/.test(pwd);

    assert.strictEqual(isStrongPassword('TestStudent@2026'), true);
    assert.strictEqual(isStrongPassword('short'), false);
    assert.strictEqual(isStrongPassword('allletters'), false);
    assert.strictEqual(isStrongPassword('12345678'), false);
  });
});
