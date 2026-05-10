const router = require('express').Router();
const asyncHandler = require('../middlewares/asyncHandler');
const auth = require('../middlewares/auth');
const requireRole = require('../middlewares/role');
const validate = require('../middlewares/validate');
const { criarPromocaoSchema, listarPromocoesSchema } = require('../validators/promocaoSchemas');
const controller = require('../controllers/promocaoController');

router.get('/', validate(listarPromocoesSchema), asyncHandler(controller.listar));
router.post('/', auth, requireRole('GERENTE', 'ADMIN'), validate(criarPromocaoSchema), asyncHandler(controller.criar));

module.exports = router;
