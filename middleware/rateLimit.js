// Very small in-memory limiter used on login/register to slow down password guessing.
// (One server process only; fine for this project. Use a shared store if you scale out.)
module.exports = function rateLimit({ windowMs = 15 * 60 * 1000, max = 10, message } = {}) {
  const hits = new Map();

  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) if (entry.resetAt <= now) hits.delete(key);
  }, windowMs).unref();

  return (req, res, next) => {
    const key = req.ip;
    const now = Date.now();
    const entry = hits.get(key) && hits.get(key).resetAt > now ? hits.get(key) : { count: 0, resetAt: now + windowMs };
    entry.count += 1;
    hits.set(key, entry);

    if (entry.count > max) {
      const minutes = Math.ceil((entry.resetAt - now) / 60000);
      return next({ status: 429, message: message || `Too many attempts. Try again in ${minutes} minute(s).` });
    }
    next();
  };
};
