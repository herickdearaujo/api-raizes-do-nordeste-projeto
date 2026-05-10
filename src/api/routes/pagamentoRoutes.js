const router = require('express').Router();
const asyncHandler = require('../middlewares/asyncHandler');
const auth = require('../middlewares/auth');
const requireRole = require('../middlewares/role');
const validate = require('../middlewares/validate');
const { processarPagamentoSchema, consultarPagamentoSchema } = require('../validators/pagamentoSchemas');
const controller = require('../controllers/pagamentoController');

router.use(auth);
router.post('/', requireRole('CLIENTE', 'ATENDENTE', 'GERENTE', 'ADMIN'), validate(processarPagamentoSchema), asyncHandler(controller.processar));
router.get('/:id', requireRole('CLIENTE', 'ATENDENTE', 'GERENTE', 'ADMIN'), validate(consultarPagamentoSchema), asyncHandler(controller.consultar));

module.exports = router;
