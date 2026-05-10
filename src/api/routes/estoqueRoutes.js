const router = require('express').Router();
const asyncHandler = require('../middlewares/asyncHandler');
const auth = require('../middlewares/auth');
const requireRole = require('../middlewares/role');
const validate = require('../middlewares/validate');
const { movimentarEstoqueSchema, listarEstoqueSchema } = require('../validators/catalogoSchemas');
const controller = require('../controllers/estoqueController');

router.use(auth);
router.get('/', requireRole('ATENDENTE', 'COZINHA', 'GERENTE', 'ADMIN'), validate(listarEstoqueSchema), asyncHandler(controller.listar));
router.post('/entradas', requireRole('GERENTE', 'ADMIN'), validate(movimentarEstoqueSchema), asyncHandler(controller.entrada));
router.post('/saidas', requireRole('GERENTE', 'ADMIN'), validate(movimentarEstoqueSchema), asyncHandler(controller.saida));

module.exports = router;
