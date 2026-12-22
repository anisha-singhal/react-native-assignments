// Run: npm run test:auth   (boundary cases for the signup / sign-in form validation)
import assert from 'node:assert/strict';

import { validateAuthForm } from '../src/utils/auth-validation.ts';

const ok = { fullName: 'Asha Rao', email: 'asha@college.edu', password: 'longpass1', confirmPassword: 'longpass1' };
const keys = (mode, form) => Object.keys(validateAuthForm(mode, form)).sort();

assert.deepEqual(keys('signup', ok), []);
assert.deepEqual(keys('signin', { ...ok, fullName: '', confirmPassword: '' }), []); // sign-in ignores name/confirm

// Blank fields
assert.deepEqual(keys('signup', { fullName: '', email: '', password: '', confirmPassword: '' }), ['confirmPassword', 'email', 'fullName', 'password']);
assert.deepEqual(keys('signin', { fullName: '', email: '', password: '', confirmPassword: '' }), ['email', 'password']);
assert.deepEqual(keys('signup', { ...ok, fullName: '   ' }), ['fullName']); // spaces-only name

// Email format
for (const bad of ['asha', 'asha@', '@college.edu', 'asha@college', 'as ha@college.edu']) {
  assert.deepEqual(keys('signin', { ...ok, email: bad }), ['email'], bad);
}
assert.deepEqual(keys('signin', { ...ok, email: '  asha@college.edu  ' }), []); // trimmed

// Password length: 7 rejected, 8 accepted (signup); sign-in has no length rule
assert.deepEqual(keys('signup', { ...ok, password: '1234567', confirmPassword: '1234567' }), ['password']);
assert.deepEqual(keys('signup', { ...ok, password: '12345678', confirmPassword: '12345678' }), []);
assert.deepEqual(keys('signin', { ...ok, password: 'short' }), []);

// Confirmation must match exactly; passwords are not trimmed
assert.deepEqual(keys('signup', { ...ok, confirmPassword: 'longpass2' }), ['confirmPassword']);
assert.deepEqual(keys('signup', { ...ok, confirmPassword: 'longpass1 ' }), ['confirmPassword']);
assert.deepEqual(keys('signup', { ...ok, password: ' spaced pass ', confirmPassword: ' spaced pass ' }), []);

console.log('auth-validation: all tests passed');
