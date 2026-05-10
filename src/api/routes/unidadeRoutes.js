const router = require('express').Router();
const asyncHandler = require('../middlewares/asyncHandler');
const auth = require('../middlewares/auth');
const requireRole = require('../middlewares/role');
const validate = require('../middlewares/validate');
const { criarUnidadeSchema, atualizarUnidadeSchema, listarUnidadesSchema } = require('../validators/catalogoSchemas');
const { uuidParamSchema } = require('../validators/commonSchemas');
const controller = require('../controllers/unidadeController');

router.get('/', validate(listarUnidadesSchema), asyncHandler(controller.listar));
router.get('/:id', validate(uuidParamSchema('id')), asyncHandler(controller.consultar));
router.get('/:id/cardapio', validate(uuidParamSchema('id')), asyncHandler(controller.cardapio));
router.post('/', auth, requireRole('GERENTE', 'ADMIN'), validate(criarUnidadeSchema), asyncHandler(controller.criar));
router.patch('/:id', auth, requireRole('GERENTE', 'ADMIN'), validate(atualizarUnidadeSchema), asyncHandler(controller.atualizar));

module.exports = router;
