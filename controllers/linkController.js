const { logAudit } = require('../utils/audit');
const { setFlash } = require('../middleware/flash');


module.exports = function linkHandler(A, nameA, fieldA, B, nameB, fieldB, op, { idA, idB, redirect }) {
  return async (req, res, next) => {
    try {
      const to = typeof redirect === 'function' ? redirect(req) : redirect;
      const a = req.body[idA];
      const b = req.body[idB];
      if (!a || !b || typeof a !== 'string' || typeof b !== 'string') {
        setFlash(res, 'error', `Please choose a ${nameA.toLowerCase()} and a ${nameB.toLowerCase()}.`);
        return res.redirect(to);
      }

      const [docA, docB] = await Promise.all([A.findById(a), B.findById(b)]);
      if (!docA) return next({ status: 404, message: `${nameA} not found` });
      if (!docB) return next({ status: 404, message: `${nameB} not found` });

      const mongoOp = op === 'link' ? '$addToSet' : '$pull';
      await Promise.all([
        A.findByIdAndUpdate(a, { [mongoOp]: { [fieldA]: b } }),
        B.findByIdAndUpdate(b, { [mongoOp]: { [fieldB]: a } }),
      ]);
      await logAudit(nameA, a, op.toUpperCase(), { [nameB]: b });

      setFlash(res, 'success', op === 'link' ? `${nameA} and ${nameB} are now linked.` : `${nameA} and ${nameB} are no longer linked.`);
      res.redirect(to);
    } catch (err) { next(err); }
  };
};
