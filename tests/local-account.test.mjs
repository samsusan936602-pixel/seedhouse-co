import test from 'node:test';
import assert from 'node:assert/strict';
import { registerLocal, loginLocal, deleteLocal } from '../lib/local-account.ts';

class MemoryStorage {
  data = new Map();
  getItem(key) { return this.data.get(key) ?? null; }
  setItem(key, value) { this.data.set(key, value); }
  removeItem(key) { this.data.delete(key); }
}
test('local credentials reject wrong passwords and stay scoped to one device', async () => {
  const storage = new MemoryStorage();
  const user = await registerLocal(storage, 'Gardener', ' GARDENER@example.com ', 'unique-test-password');
  assert.equal(user.email, 'gardener@example.com');
  assert.equal(await loginLocal(storage, user.email, 'wrong-password'), null);
  assert.equal((await loginLocal(storage, user.email, 'unique-test-password')).id, user.id);
  assert.equal(await loginLocal(new MemoryStorage(), user.email, 'unique-test-password'), null);
  assert.ok(!JSON.stringify([...storage.data]).includes('unique-test-password'));
  await assert.rejects(registerLocal(storage, 'Duplicate', user.email, 'unique-test-password'));
  deleteLocal(storage, user.id);
  assert.equal(await loginLocal(storage, user.email, 'unique-test-password'), null);
});
test('invalid profiles and unavailable storage fail without creating an account', async () => {
  const storage = new MemoryStorage();
  await assert.rejects(registerLocal(storage, 'Name', 'invalid', 'unique-test-password'));
  await assert.rejects(registerLocal(storage, 'Name', 'a@example.com', 'short'));
  await assert.rejects(registerLocal({getItem(){throw Error('Blocked');}}, 'Name', 'a@example.com', 'unique-test-password'));
  assert.equal(storage.data.size, 0);
});
