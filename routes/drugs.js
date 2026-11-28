const crudRoutes = require('./crudRoutes');
const ctrl = require('../controllers/drugController');

module.exports = crudRoutes('drugs', ctrl, ctrl.beforeSave);
