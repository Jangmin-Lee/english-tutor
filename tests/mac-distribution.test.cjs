const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');
const { releaseTeam } = require('../scripts/mac/distribution.cjs');

test('official signing requires every credential before packaging', t => {
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'cadence-release-test-'));
  t.after(() => fs.rmSync(scratch, { recursive: true, force: true }));
  const key = path.join(scratch, 'fixture.p8');
  fs.writeFileSync(key, 'fixture only', { mode: 0o600 });
  const env = {
    CSC_LINK: Buffer.from([0x30, 0]).toString('base64'),
    CSC_KEY_PASSWORD: 'fixture',
    APPLE_TEAM_ID: 'TEAM000001',
    APPLE_API_KEY: key,
    APPLE_API_KEY_ID: 'fixture',
    APPLE_API_ISSUER: 'fixture',
  };
  assert.equal(releaseTeam(env), 'TEAM000001');
  for (const field of Object.keys(env)) {
    assert.throws(() => releaseTeam({ ...env, [field]: ' ' }), new RegExp(field));
  }
  assert.throws(
    () => releaseTeam({ ...env, CSC_LINK: 'https://example.invalid/key.p12' }),
    /CSC_LINK/,
  );
  assert.throws(() => releaseTeam({ ...env, APPLE_TEAM_ID: '-' }), /Team ID/);
  assert.throws(() => releaseTeam({ ...env, APPLE_API_KEY: 'fixture.p8' }), /절대 경로/);
  if (process.platform !== 'win32') {
    fs.chmodSync(key, 0o644);
    assert.throws(() => releaseTeam(env), /소유자/);
  }
});
