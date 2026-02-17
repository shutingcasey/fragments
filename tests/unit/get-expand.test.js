// tests/unit/get-expand.test.js
const request = require('supertest');
const app = require('../../src/app');

describe('GET /v1/fragments?expand=1', () => {
  test('unauthenticated requests are denied', () =>
    request(app).get('/v1/fragments?expand=1').expect(401));

  test('authenticated user gets expanded fragments', async () => {
    // 先建立一個 fragment
    const createRes = await request(app)
      .post('/v1/fragments')
      .auth('test-user1@fragments-testing.com', 'test-password1')
      .set('Content-Type', 'text/plain')
      .send('hello');

    expect(createRes.statusCode).toBe(201);
    const id = createRes.body.fragment.id;

    // 再用 expand 取得完整物件
    const res = await request(app)
      .get('/v1/fragments?expand=1')
      .auth('test-user1@fragments-testing.com', 'test-password1');

    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(Array.isArray(res.body.fragments)).toBe(true);
    expect(res.body.fragments.length).toBeGreaterThan(0);

    // 至少要包含我們剛剛建立的那個 fragment，而且是 object 不是 string
    const found = res.body.fragments.find((f) => f.id === id);
    expect(found).toBeTruthy();
    expect(typeof found).toBe('object');
    expect(found.type).toMatch(/^text\/plain/);
    expect(found.ownerId).toBeTruthy();
    expect(found.created).toBeTruthy();
    expect(found.updated).toBeTruthy();
  });
});
