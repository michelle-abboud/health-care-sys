const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Patient = require('../models/Patient');
const { PASSWORD_REGEX, PASSWORD_MESSAGE } = require('../utils/validators');
const { setFlash } = require('../middleware/flash');

const COOKIE_MAX_AGE = 24 * 60 * 60 * 1000;

exports.showRegister = (req, res) => {
  if (req.user) return res.redirect('/dashboard');
  res.render('register', { error: null, values: {}, title: 'Create account' });
};


exports.register = async (req, res, next) => {
  const { fname = '', lname = '', email = '', password = '', age = '', gender = '' } = req.body;
  const values = { fname, lname, email, age, gender };
  const fail = (status, error) => res.status(status).render('register', { error, values, title: 'Create account' });

  try {
    if (![fname, lname, email, age, gender].every((v) => String(v).trim()) || !password) {
      return fail(400, 'Please fill in every field.');
    }
    if (!PASSWORD_REGEX.test(password)) return fail(400, PASSWORD_MESSAGE);
    const cleanEmail = email.trim().toLowerCase();
    if (await User.exists({ email: cleanEmail })) {
      return fail(409, 'An account with this email already exists.');
    }


    const patient = new Patient({ fname, lname, age: Number(age), gender });
    await patient.validate();


    const user = new User({ name: `${fname.trim()} ${lname.trim()}`, email: cleanEmail, password, role: 'patient' });
    await user.validate();

    await patient.save();
    user.patient = patient._id;
    try {
      await user.save();
    } catch (err) {
      await Patient.findByIdAndDelete(patient._id); 
      throw err;
    }

    setFlash(res, 'success', 'Account created. You can now log in.');
    res.redirect('/login');
  } catch (err) {
    if (err.name === 'ValidationError') return fail(400, Object.values(err.errors)[0].message);
    if (err.code === 11000) return fail(409, 'An account with this email already exists.');
    next(err);
  }
};

exports.showLogin = (req, res) => {
  if (req.user) return res.redirect('/dashboard');
  res.render('login', { error: null, values: {}, title: 'Log in' });
};

exports.login = async (req, res, next) => {
  const { email = '', password = '' } = req.body;
  const fail = () => res.status(401).render('login', { error: 'Invalid email or password.', values: { email }, title: 'Log in' });

  try {
    if (typeof email !== 'string' || typeof password !== 'string') return fail();
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user || !user.isActive || !(await user.comparePassword(password))) return fail();

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.cookie('token', token, {
      httpOnly: true,                                  
      secure: process.env.NODE_ENV === 'production',   
      sameSite: 'lax',                                
      maxAge: COOKIE_MAX_AGE,
    });
    res.redirect('/dashboard');
  } catch (err) { next(err); }
};

exports.logout = (req, res) => {
  res.clearCookie('token');
  setFlash(res, 'success', 'You have been logged out.');
  res.redirect('/login');
};
