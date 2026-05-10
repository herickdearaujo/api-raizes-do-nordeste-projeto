const router = require('express').Router();
const asyncHandler = require('../middlewares/asyncHandler');
const auth = require('../middlewares/auth');
const requireRole = require('../middlewares/role');
const validate = require('../middlewares/validate');
const { criarPedidoSchema, listarPedidosSchema, pedidoIdSchema, atualizarStatusSchema } = require('../validators/pedidoSchemas');
const controller = require('../controllers/pedidoController');

router.use(auth);
router.post('/', requireRole('CLIENTE', 'ATENDENTE'), validate(criarPedidoSchema), asyncHandler(controller.criar));
router.get('/', requireRole('CLIENTE', 'ATENDENTE', 'COZINHA', 'GERENTE', 'ADMIN'), validate(listarPedidosSchema), asyncHandler(controller.listar));
router.get('/:id', requireRole('CLIENTE', 'ATENDENTE', 'COZINHA', 'GERENTE', 'ADMIN'), validate(pedidoIdSchema), asyncHandler(controller.consultar));
router.patch('/:id/status', requireRole('COZINHA', 'ATENDENTE', 'GERENTE', 'ADMIN'), validate(atualizarStatusSchema), asyncHandler(controller.atualizarStatus));
router.patch('/:id/cancelar', requireRole('CLIENTE', 'ATENDENTE', 'GERENTE', 'ADMIN'), validate(pedidoIdSchema), asyncHandler(controller.cancelar));

module.exports = router;
