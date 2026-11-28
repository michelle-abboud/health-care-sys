const User = require('../models/User');


async function seedAdmin() {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) return;

  const email = ADMIN_EMAIL.trim().toLowerCase();
  if (await User.exists({ email })) return;

  await User.create({ name: ADMIN_NAME || 'Administrator', email, password: ADMIN_PASSWORD, role: 'admin' });
  console.log(`Admin account created for ${email}`);
}

module.exports = seedAdmin;
