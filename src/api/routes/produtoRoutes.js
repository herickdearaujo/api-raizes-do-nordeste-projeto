const router = require('express').Router();
const asyncHandler = require('../middlewares/asyncHandler');
const auth = require('../middlewares/auth');
const requireRole = require('../middlewares/role');
const validate = require('../middlewares/validate');
const { criarProdutoSchema, atualizarProdutoSchema, listarProdutosSchema } = require('../validators/catalogoSchemas');
const { uuidParamSchema } = require('../validators/commonSchemas');
const controller = require('../controllers/produtoController');

router.get('/', validate(listarProdutosSchema), asyncHandler(controller.listar));
router.get('/:id', validate(uuidParamSchema('id')), asyncHandler(controller.consultar));
router.post('/', auth, requireRole('GERENTE', 'ADMIN'), validate(criarProdutoSchema), asyncHandler(controller.criar));
router.patch('/:id', auth, requireRole('GERENTE', 'ADMIN'), validate(atualizarProdutoSchema), asyncHandler(controller.atualizar));

module.exports = router;
