const app = require('./app');
const { port } = require('./config/env');

app.listen(port, () => {
  console.log(`API Raízes do Nordeste rodando em http://localhost:${port}`);
  console.log(`Swagger local: http://localhost:${port}/api-docs`);
});
