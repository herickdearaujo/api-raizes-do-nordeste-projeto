const request = require('supertest');
const app = require('../src/app');

describe('Auth', () => {
  it('deve rejeitar acesso sem token', async () => {
    const res = await request(app).get('/api/v1/pedidos');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('UNAUTHORIZED');
  });
});
