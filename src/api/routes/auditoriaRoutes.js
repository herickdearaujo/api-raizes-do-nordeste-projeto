const router = require('express').Router();
const asyncHandler = require('../middlewares/asyncHandler');
const auth = require('../middlewares/auth');
const requireRole = require('../middlewares/role');
const controller = require('../controllers/auditoriaController');

router.use(auth);
router.get('/', requireRole('GERENTE', 'ADMIN'), asyncHandler(controller.listar));

module.exports = router;
