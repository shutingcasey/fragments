// tests/unit/post-fragments.test.js
const request = require('supertest');
const app = require('../../src/app'); 

describe('POST /v1/fragments', () => {
  test('unauthenticated request is denied', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .set('Content-Type', 'text/plain')
      .send('hello');

    expect(res.statusCode).toBe(401);
  });

  test('authenticated user can create a text/plain fragment', async () => {
  const body = 'hello';

  const res = await request(app)
    .post('/v1/fragments')
    .auth('test-user1@fragments-testing.com', 'test-password1')
    .set('Content-Type', 'text/plain')
    .send(body);

  expect(res.statusCode).toBe(201);

  // JSON 
  expect(res.body.status).toBe('ok');
  expect(res.body.fragment).toBeDefined();

  // mandatory fields
  const fragment = res.body.fragment;
  expect(fragment.id).toBeTruthy();
  expect(fragment.ownerId).toBeTruthy();
  expect(fragment.type).toMatch(/^text\/plain/);

  // created/updated datetime string
  expect(Date.parse(fragment.created)).not.toBeNaN();
  expect(Date.parse(fragment.updated)).not.toBeNaN();

  // size match bytes
  expect(fragment.size).toBe(Buffer.byteLength(body));

  // Location header full of URL
  expect(res.headers.location).toMatch(/^http:\/\//);
  expect(res.headers.location).toContain(`/v1/fragments/${fragment.id}`);
});

  test('unsupported Content-Type returns 415', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth('test-user1@fragments-testing.com', 'test-password1')
      .set('Content-Type', 'application/json')
      .send(JSON.stringify({ a: 1 }));

    expect(res.statusCode).toBe(415);
    expect(res.body.status).toBe('error');
  });
});
