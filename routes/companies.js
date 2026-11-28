const crudRoutes = require('./crudRoutes');
const ctrl = require('../controllers/companyController');

module.exports = crudRoutes('companies', ctrl, ctrl.beforeSave);
