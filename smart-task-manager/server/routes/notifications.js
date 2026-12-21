const router = require('express').Router();
const { param } = require('express-validator');
const requireAuth = require('../middleware/auth');
const validate = require('../middleware/validate');
const controller = require('../controllers/notificationController');

router.use(requireAuth);
router.get('/', controller.list);
router.patch('/:id/read', param('id').isMongoId().withMessage('Invalid notification ID.'), validate, controller.markRead);

module.exports = router;