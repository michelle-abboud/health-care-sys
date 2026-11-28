const crudRoutes = require('./crudRoutes');
const ctrl = require('../controllers/pharmacyController');

module.exports = crudRoutes('pharmacies', ctrl, ctrl.beforeSave);
