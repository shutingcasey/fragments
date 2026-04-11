// tests/unit/post.test.js
const request = require('supertest');
const app = require('../../src/app');

describe('POST /v1/fragments', () => {
  test('unauthenticated requests are denied', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .set('Content-Type', 'text/plain')
      .send('hello');

    expect(res.statusCode).toBe(401);
  });

    test('authenticated user can create a text/plain fragment', async () => {
    const data = 'hello world';

    const res = await request(app)
        .post('/v1/fragments')
        .auth('test-user1@fragments-testing.com', 'test-password1')
        .set('Content-Type', 'text/plain')
        .send(data);

    console.log('status:', res.statusCode);
    console.log('body:', JSON.stringify(res.body, null, 2));
    console.log('headers:', JSON.stringify(res.headers, null, 2));

    expect(res.statusCode).toBe(201);
    });

  test('POST response includes a Location header with a full URL', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth('test-user1@fragments-testing.com', 'test-password1')
      .set('Content-Type', 'text/plain')
      .send('hello');

    expect(res.statusCode).toBe(201);
    expect(res.headers.location).toBeDefined();
    expect(res.headers.location).toMatch(/^http/);
    expect(res.headers.location).toContain('/v1/fragments/');
  });

  test('Location header contains created fragment id', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth('test-user1@fragments-testing.com', 'test-password1')
      .set('Content-Type', 'text/plain')
      .send('hello');

    expect(res.statusCode).toBe(201);
    expect(res.headers.location).toContain(res.body.fragment.id);
  });

  test('unsupported type returns 415', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth('test-user1@fragments-testing.com', 'test-password1')
      .set('Content-Type', 'application/json')
      .send('{"a":1}');

    expect(res.statusCode).toBe(415);
    expect(res.body.status).toBe('error');
  });

  test('missing content-type returns 415', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth('test-user1@fragments-testing.com', 'test-password1')
      .send('hello');

    expect(res.statusCode).toBe(415);
    expect(res.body.status).toBe('error');
  });

  test('uses API_URL when building Location header', async () => {
    process.env.API_URL = 'http://localhost:8080';

    const res = await request(app)
      .post('/v1/fragments')
      .auth('test-user1@fragments-testing.com', 'test-password1')
      .set('Content-Type', 'text/plain')
      .send('hello');

    expect(res.statusCode).toBe(201);
    expect(res.headers.location).toMatch(/^http:\/\/localhost:8080/);
  });
});