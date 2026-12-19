const test = require('node:test');
const assert = require('node:assert/strict');
const { isValidEmail, isValidPassword } = require('../src/utils/validation');

test('email validation accepts normal email addresses', () => {
  assert.equal(isValidEmail('student@example.com'), true);
  assert.equal(isValidEmail('first.last+tag@example.co.in'), true);
});

test('email validation rejects malformed input', () => {
  for (const value of ['', 'plain-text', 'a@', '@example.com', 'a b@example.com', null, 42]) {
    assert.equal(isValidEmail(value), false);
  }
});

test('password validation enforces 10 to 128 characters', () => {
  assert.equal(isValidPassword('SecurePass1'), true);
  assert.equal(isValidPassword('123456789'), false);
  assert.equal(isValidPassword('x'.repeat(129)), false);
  assert.equal(isValidPassword(null), false);
});
