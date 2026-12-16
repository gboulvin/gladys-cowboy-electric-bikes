import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CowboyClient, CowboyError } from '../src/cowboy.js';
import { fakeCowboy } from './helpers.js';

test('signs in once, then reads the bike with the session headers', async (t) => {
  const cloud = fakeCowboy();
  t.mock.method(globalThis, 'fetch', cloud.fetch);
  const client = new CowboyClient({ email: 'a@b.c', password: 'secret' });
  const bike = await client.getBike();
  assert.equal(bike.id, 4242);
  await client.getBike();
  assert.equal(cloud.signIns, 1);
  const read = cloud.calls.at(-1);
  assert.equal(read.headers['Access-Token'], 'tok1');
  assert.equal(read.headers.Uid, 'u');
});

test('signs in again when the session is rejected', async (t) => {
  const cloud = fakeCowboy();
  t.mock.method(globalThis, 'fetch', cloud.fetch);
  const client = new CowboyClient({ email: 'a@b.c', password: 'secret' });
  await client.getBike();
  cloud.rejectNext = true;
  await client.getBike();
  assert.equal(cloud.signIns, 2);
});

test('a refused sign-in is an error that never contains the password', async (t) => {
  const cloud = fakeCowboy({ badPassword: true });
  t.mock.method(globalThis, 'fetch', cloud.fetch);
  const client = new CowboyClient({ email: 'a@b.c', password: 'secret' });
  await assert.rejects(client.getBike(), (err) => {
    assert.ok(err instanceof CowboyError);
    assert.equal(err.status, 401);
    assert.ok(!err.message.includes('secret'));
    return true;
  });
});

test('missing credentials and network failures are reported', async (t) => {
  await assert.rejects(new CowboyClient({ email: '', password: '' }).login(), /required/);
  t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('down');
  });
  await assert.rejects(new CowboyClient({ email: 'a@b.c', password: 'x' }).login(), /unreachable/);
});
