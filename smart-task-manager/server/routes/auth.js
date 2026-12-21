const router = require('express').Router();
const { body } = require('express-validator');
const { register, login, me } = require('../controllers/authController');
const requireAuth = require('../middleware/auth');
const validate = require('../middleware/validate');

router.post('/register', [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be at least 2 characters.'),
  body('email').trim().isEmail().withMessage('Enter a valid email address.'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters.'),
  body('confirmPassword').custom((value, { req }) => value === req.body.password).withMessage('Passwords do not match.'),
  validate,
], register);
router.post('/login', [body('email').trim().isEmail().withMessage('Enter a valid email address.'), body('password').notEmpty().withMessage('Password is required.'), validate], login);
router.get('/me', requireAuth, me);

module.exports = router;