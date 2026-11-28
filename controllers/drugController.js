const Drug = require('../models/Drug');
const Company = require('../models/Company');
const Pharmacy = require('../models/Pharmacy');
const crud = require('./crudController');
const { setFlash } = require('../middleware/flash');

const d = crud(
  Drug, 'Drug', ['company', 'pharmacies'], ['pharmacies'],
  async () => ({ companies: await Company.find().sort('name') })
);

const companyMustExist = async (req, res, next) => {
  try {
    if (req.user.role === 'pharmacist' && !req.body.company) {
      setFlash(res, 'error', 'Choose the company this drug comes from. Companies are created by an admin.');
      return res.redirect(req.params.id ? `/drugs/${req.params.id}/edit` : '/drugs/new');
    }
    if (req.body.company && !(await Company.exists({ _id: req.body.company }))) {
      return next({ status: 404, message: 'Company not found' });
    }
    next();
  } catch (err) { next(err); }
};

const newForm = async (req, res, next) => {
  try {
    const companies = await Company.find().sort('name');
    const wanted = typeof req.query.company === 'string' ? req.query.company : '';
    const preselect = companies.some((c) => String(c._id) === wanted) ? wanted : '';
    res.render('drugs/create', { companies, preselect });
  } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
  try {
    await Pharmacy.updateMany({ drugs: req.params.id }, { $pull: { drugs: req.params.id } });
    return d.remove(req, res, next);
  } catch (err) { next(err); }
};

module.exports = { ...d, newForm, remove, beforeSave: [companyMustExist] };
