const TYPES = ['success', 'error'];

function setFlash(res, type, text) {
  res.cookie('flash', { type, text }, { httpOnly: true, sameSite: 'lax', maxAge: 15000 });
}

function flash(req, res, next) {
  const f = req.cookies && req.cookies.flash;
  res.locals.flash = f && typeof f === 'object' && typeof f.text === 'string'
    ? { type: TYPES.includes(f.type) ? f.type : 'success', text: f.text }
    : null;
  if (f) res.clearCookie('flash');
  next();
}

module.exports = { flash, setFlash };
