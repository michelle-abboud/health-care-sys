const Drug = require('../models/Drug');
const Pharmacy = require('../models/Pharmacy');
const crud = require('./crudController');

const ph = crud(Pharmacy, 'Pharmacy', ['drugs'], ['drugs']);

const remove = async (req, res, next) => {
  try {
    await Drug.updateMany({ pharmacies: req.params.id }, { $pull: { pharmacies: req.params.id } });
    return ph.remove(req, res, next);
  } catch (err) { next(err); }
};

module.exports = { ...ph, remove, beforeSave: [] };
