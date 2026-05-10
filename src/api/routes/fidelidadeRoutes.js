const router = require('express').Router();
const asyncHandler = require('../middlewares/asyncHandler');
const auth = require('../middlewares/auth');
const requireRole = require('../middlewares/role');
const validate = require('../middlewares/validate');
const { resgatarPontosSchema } = require('../validators/fidelidadeSchemas');
const controller = require('../controllers/fidelidadeController');

router.use(auth);
router.get('/saldo', requireRole('CLIENTE'), asyncHandler(controller.saldo));
router.post('/resgatar', requireRole('CLIENTE'), validate(resgatarPontosSchema), asyncHandler(controller.resgatar));

module.exports = router;
