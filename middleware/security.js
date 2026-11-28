// Small hardening middleware (no extra dependencies).
exports.securityHeaders = (req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'same-origin',
    'Cache-Control': 'no-store', 
  });
  res.removeHeader('X-Powered-By');
  next();
};
