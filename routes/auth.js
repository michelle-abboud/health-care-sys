const router = require('express').Router();
const auth = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const rateLimit = require('../middleware/rateLimit');

const loginLimit = rateLimit({ max: 10 });
const registerLimit = rateLimit({ max: 20 });

router.get('/register', auth.showRegister);
router.post('/register', registerLimit, auth.register);
router.get('/login', auth.showLogin);
router.post('/login', loginLimit, auth.login);
router.post('/logout', authenticate, auth.logout);

module.exports = router;
