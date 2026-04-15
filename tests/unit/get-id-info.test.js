const request = require('supertest');
const app = require('../../src/app');

describe('GET /v1/fragments/:id/info', () => {
  test('unauthenticated requests are denied', () =>
    request(app).get('/v1/fragments/some-id/info').expect(401));

  test('authenticated user can get fragment metadata', async () => {
    // Create fragment first
    const createRes = await request(app)
      .post('/v1/fragments')
      .auth('test-user1@fragments-testing.com', 'test-password1')
      .set('Content-Type', 'text/plain')
      .send('hello metadata');

    expect(createRes.statusCode).toBe(201);

    const id = createRes.body.fragment.id;

    // Get metadata only
    const infoRes = await request(app)
      .get(`/v1/fragments/${id}/info`)
      .auth('test-user1@fragments-testing.com', 'test-password1');

    expect(infoRes.statusCode).toBe(200);
    expect(infoRes.body.status).toBe('ok');
    expect(infoRes.body.fragment.id).toBe(id);
    expect(infoRes.body.fragment.type).toBe('text/plain');
    expect(infoRes.body.fragment.size).toBe(14);
  });

  test('404 for missing fragment metadata', async () => {
    const res = await request(app)
      .get('/v1/fragments/does-not-exist/info')
      .auth('test-user1@fragments-testing.com', 'test-password1');

    expect(res.statusCode).toBe(404);
  });
});