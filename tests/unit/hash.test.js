// tests/unit/hash.test.js
const { hash } = require('../../src/hash');

describe('hash()', () => {
  test('hashes a string using sha256', () => {
    const h1 = hash('test-user1@fragments-testing.com');
    const h2 = hash('test-user1@fragments-testing.com');

    expect(typeof h1).toBe('string');
    expect(h1).toHaveLength(64); // sha256 hex length
    expect(h1).toBe(h2);
  });

  test('different inputs produce different hashes', () => {
    expect(hash('a')).not.toBe(hash('b'));
  });

  test('throws on invalid input', () => {
    expect(() => hash()).toThrow();
    expect(() => hash('')).toThrow();
    expect(() => hash(123)).toThrow();
  });
});
