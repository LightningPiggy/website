import test from 'node:test';
import assert from 'node:assert/strict';
import { boardAdvice } from '../src/lib/boardCheck.mjs';

test('each ESP32-P4 revision gets its own build', () => {
  for (const v of ['v0.0', 'v0.1', 'v1.0', 'v1.3']) {
    const a = boardAdvice(`ESP32-P4 (revision ${v})`);
    assert.equal(a.revision, v);
    assert.equal(a.build, 'ESP32-P4 devices, for chip revisions v0.x and v1.x');
  }
  for (const v of ['v3.0', 'v3.1']) {
    assert.equal(boardAdvice(`ESP32-P4 (revision ${v})`).build, 'ESP32-P4 devices, for chip revision v3.x');
  }
});

test('no build is suggested for a revision the installer does not list', () => {
  for (const d of ['ESP32-P4 (revision v2.0)', 'ESP32-P4 (revision v4.0)', 'ESP32-P4']) {
    assert.equal(boardAdvice(d).build, '');
  }
});

test('an ESP32-S3 is a P1 or P2, and other chips are neither', () => {
  const s3 = boardAdvice('ESP32-S3 (QFN56) (revision v0.2)');
  assert.deepEqual([s3.chip, s3.revision, s3.build], ['ESP32-S3', 'v0.2', 'ESP32-S3 devices']);
  const other = boardAdvice('ESP32-D0WD-V3 (revision v3.1)');
  assert.deepEqual([other.chip, other.build], ['ESP32-D0WD-V3', '']);
});
