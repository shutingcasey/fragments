// tests/unit/get-id.test.js
const request = require('supertest');
const app = require('../../src/app');

describe('GET /v1/fragments/:id', () => {
  test('unauthenticated requests are denied', () =>
    request(app).get('/v1/fragments/some-id').expect(401));

  test('authenticated user can read back a text/plain fragment', async () => {
    //  fragment
    const createRes = await request(app)
      .post('/v1/fragments')
      .auth('test-user1@fragments-testing.com', 'test-password1')
      .set('Content-Type', 'text/plain')
      .send('hello');

    expect(createRes.statusCode).toBe(201);
    const id = createRes.body.fragment.id;

    // Use GET /:id back to read it
    const readRes = await request(app)
      .get(`/v1/fragments/${id}`)
      .auth('test-user1@fragments-testing.com', 'test-password1');

    expect(readRes.statusCode).toBe(200);
    expect(readRes.headers['content-type']).toMatch(/^text\/plain/);
    expect(readRes.text).toBe('hello');
  });

  test('404 for missing fragment id', async () => {
    const res = await request(app)
      .get('/v1/fragments/does-not-exist')
      .auth('test-user1@fragments-testing.com', 'test-password1');

    expect(res.statusCode).toBe(404);
  });
});
