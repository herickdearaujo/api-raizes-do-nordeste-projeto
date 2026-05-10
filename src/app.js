const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const errorHandler = require('./api/middlewares/errorHandler');

const authRoutes = require('./api/routes/authRoutes');
const usuarioRoutes = require('./api/routes/usuarioRoutes');
const unidadeRoutes = require('./api/routes/unidadeRoutes');
const produtoRoutes = require('./api/routes/produtoRoutes');
const estoqueRoutes = require('./api/routes/estoqueRoutes');
const pedidoRoutes = require('./api/routes/pedidoRoutes');
const pagamentoRoutes = require('./api/routes/pagamentoRoutes');
const fidelidadeRoutes = require('./api/routes/fidelidadeRoutes');
const auditoriaRoutes = require('./api/routes/auditoriaRoutes');
const promocaoRoutes = require('./api/routes/promocaoRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => res.status(200).json({ ok: true }));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/usuarios', usuarioRoutes);
app.use('/api/v1/unidades', unidadeRoutes);
app.use('/api/v1/produtos', produtoRoutes);
app.use('/api/v1/estoque', estoqueRoutes);
app.use('/api/v1/pedidos', pedidoRoutes);
app.use('/api/v1/pagamentos', pagamentoRoutes);
app.use('/api/v1/fidelidade', fidelidadeRoutes);
app.use('/api/v1/promocoes', promocaoRoutes);
app.use('/api/v1/auditoria', auditoriaRoutes);

app.use(errorHandler);

module.exports = app;
