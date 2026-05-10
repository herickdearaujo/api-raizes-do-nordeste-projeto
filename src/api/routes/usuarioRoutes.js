const router = require('express').Router();
const asyncHandler = require('../middlewares/asyncHandler');
const auth = require('../middlewares/auth');
const requireRole = require('../middlewares/role');
const validate = require('../middlewares/validate');
const { criarUsuarioSchema, criarColaboradorSchema, listarUsuariosSchema } = require('../validators/usuarioSchemas');
const controller = require('../controllers/usuarioController');

router.post('/', validate(criarUsuarioSchema), asyncHandler(controller.criar));
router.post('/colaboradores', auth, requireRole('GERENTE', 'ADMIN'), validate(criarColaboradorSchema), asyncHandler(controller.criarColaborador));
router.get('/me', auth, asyncHandler(controller.me));
router.get('/', auth, requireRole('GERENTE', 'ADMIN'), validate(listarUsuariosSchema), asyncHandler(controller.listar));

module.exports = router;
