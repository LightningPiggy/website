import test from 'node:test';
import assert from 'node:assert/strict';
import { isPiggyOrigin, readReturn } from '../src/lib/spotifyReturn.mjs';

const state = 'a'.repeat(32);
test('only private IPv4 pairing servers on the expected port', () => {
  for (const host of ['192.168.10.2', '10.0.0.3', '172.16.0.4', '172.31.9.9']) {
    assert.equal(isPiggyOrigin('http://' + host + ':8765'), true);
  }
  for (const host of ['127.0.0.1', '0.0.0.0', 'example.com', '192.168.1.1.example.org',
    '10.1.1.256', '10.1.01.1', '172.15.0.2', '172.32.0.2', '192.169.1.2']) {
    assert.equal(isPiggyOrigin('http://' + host + ':8765'), false);
  }
  for (const origin of ['null', 'http://10.1.2.3', 'http://10.1.2.3:8766', 'https://10.1.2.3:8765']) {
    assert.equal(isPiggyOrigin(origin), false);
  }
});

test('accept a code with one session state and discard unrelated fields', () => {
  const valid = '?code=a%2Bb%2Fc&state=' + state;
  assert.deepEqual(readReturn(valid + '&next=https://example.com'), { code: 'a+b/c', state });
  for (const query of ['', '?code=x', '?code=x&state=y', '?code=&state=' + state,
    valid + '&state=' + state, valid + '&code=y', valid + '&error=access_denied',
    '?code=' + 'x'.repeat(2049) + '&state=' + state]) {
    assert.equal(readReturn(query), null);
  }
});
