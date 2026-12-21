const router = require('express').Router();
const requireAuth = require('../middleware/auth');
const validate = require('../middleware/validate');
const controller = require('../controllers/taskController');

router.use(requireAuth);
router.get('/', controller.listValidation, validate, controller.list);
router.post('/', controller.taskValidation, validate, controller.create);
router.get('/:id', controller.validateId, validate, controller.getById);
router.put('/:id', controller.validateId, controller.taskValidation, validate, controller.update);
router.delete('/:id', controller.validateId, validate, controller.remove);

module.exports = router;