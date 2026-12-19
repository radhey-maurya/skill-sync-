function isValidEmail(email) {
  return typeof email === 'string' && email.length <= 254 && /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email.trim());
}

function isValidPassword(password) {
  return typeof password === 'string' && password.length >= 10 && password.length <= 128;
}

module.exports = { isValidEmail, isValidPassword };
