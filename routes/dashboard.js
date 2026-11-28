const router = require('express').Router();
const dashboard = require('../controllers/dashboardController');
const { authenticate } = require('../middleware/auth');

router.get('/dashboard', authenticate, dashboard.show);

module.exports = router;
