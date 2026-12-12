// Guard test for the example placeholder (SBP-5.7).
// Run: node --test examples/test/permissions.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canReadBoard } from '../src/permissions.js';

test('STB-0001 denies: canReadBoard fails closed for every caller', () => {
  const callers = [{ id: 'u1', role: 'admin' }, { id: 'u2', role: 'viewer' }, null];
  for (const user of callers) {
    assert.equal(canReadBoard(user, { id: 'b1' }), false);
  }
});
