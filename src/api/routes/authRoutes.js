const router = require('express').Router();
const asyncHandler = require('../middlewares/asyncHandler');
const validate = require('../middlewares/validate');
const { loginSchema } = require('../validators/authSchemas');
const controller = require('../controllers/authController');

router.post('/login', validate(loginSchema), asyncHandler(controller.login));

module.exports = router;
