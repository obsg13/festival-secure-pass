const request = require('supertest');
const app = require('../src/app');

describe('auth', () => {
  test('inscription cree un compte et renvoie les tokens', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ email: 'alice@test.fr', password: 'Test1234', role: 'visiteur' });

    expect(res.status).toBe(201);
    expect(res.body.accessToken).toBeDefined();
    expect(res.body.refreshToken).toBeDefined();
  });

  test('connexion avec un mauvais mot de passe renvoie 401', async () => {
    await request(app)
      .post('/auth/register')
      .send({ email: 'bob@test.fr', password: 'Test1234', role: 'visiteur' });

    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'bob@test.fr', password: 'MauvaisMdp1' });

    expect(res.status).toBe(401);
  });

  test('acces a une route protegee sans token renvoie 401', async () => {
    const res = await request(app).get('/api/me');
    expect(res.status).toBe(401);
  });
});
