// tests/unit/memory.test.js

const {
  readFragment,
  writeFragment,
  readFragmentData,
  writeFragmentData,
} = require('../../src/model/data/memory');

describe('src/model/data/memory', () => {
  const ownerId = 'user1';
  const id = 'frag1';

  test('writeFragment() + readFragment() should store and read fragment metadata', async () => {
    const fragment = {
      ownerId,
      id,
      type: 'text/plain',
      size: 0,
      created: new Date().toISOString(),
      updated: new Date().toISOString(),
    };

    // writeFragment returns a Promise
    await expect(writeFragment(fragment)).resolves.toBeUndefined();

    const stored = await readFragment(ownerId, id);

    // should come back as an Object (not string)
    expect(stored).toEqual(expect.any(Object));
    expect(stored).toMatchObject({
      ownerId,
      id,
      type: 'text/plain',
      size: 0,
    });
  });

  test('readFragment() should return undefined for missing fragment', async () => {
    const stored = await readFragment(ownerId, 'missing');
    expect(stored).toBeUndefined();
  });

  test('writeFragmentData() + readFragmentData() should store and read Buffer data', async () => {
    const buf = Buffer.from('hello');

    await expect(writeFragmentData(ownerId, id, buf)).resolves.toBeUndefined();

    const stored = await readFragmentData(ownerId, id);
    expect(Buffer.isBuffer(stored)).toBe(true);
    expect(stored.toString()).toBe('hello');
  });

  test('readFragmentData() should return undefined for missing data', async () => {
    const stored = await readFragmentData(ownerId, 'missing');
    expect(stored).toBeUndefined();
  });
});
