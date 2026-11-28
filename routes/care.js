const router = require('express').Router();
const care = require('../controllers/careController');
const { authenticate } = require('../middleware/auth');

router.get('/my-care', authenticate, care.show);

module.exports = router;
