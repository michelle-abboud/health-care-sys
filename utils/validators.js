
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,72}$/;
const PASSWORD_MESSAGE =
  'Password must be 8 to 72 characters and include an uppercase letter, a lowercase letter, a number and a special character.';

module.exports = { PASSWORD_REGEX, PASSWORD_MESSAGE };
