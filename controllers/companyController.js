const Company = require('../models/Company');
const Drug = require('../models/Drug');
const crud = require('./crudController');
const { setFlash } = require('../middleware/flash');

const c = crud(Company, 'Company');


const asList = (value) =>
  (Array.isArray(value) ? value : String(value || '').split(/[,\n;]/)).map((v) => v.trim()).filter(Boolean);

const normaliseLists = (req, res, next) => {
  req.body.emails = asList(req.body.emails);
  req.body.phones = asList(req.body.phones);
  next();
};


const getOne = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) return next({ status: 404, message: 'Company not found' });
    const drugs = await Drug.find({ company: company._id }).sort('name');
    res.render('companies/show', { company, drugs });
  } catch (err) { next(err); }
};


const remove = async (req, res, next) => {
  try {
    if (await Drug.exists({ company: req.params.id })) {
      setFlash(res, 'error', 'Cannot delete a company that still has drugs. Reassign or delete its drugs first.');
      return res.redirect(`/companies/${req.params.id}`);
    }
    return c.remove(req, res, next);
  } catch (err) { next(err); }
};

module.exports = { ...c, getOne, remove, beforeSave: [normaliseLists] };
