const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

module.exports = function buildNotifications(directory) {
  fs.mkdirSync(directory, { recursive: true });
  const output = path.join(directory, 'daily-notifications.node');
  const headers = path.resolve(path.dirname(fs.realpathSync(process.execPath)), '../include/node');
  fs.accessSync(path.join(headers, 'node_api.h'));
  execFileSync(
    '/usr/bin/xcrun',
    [
      'clang',
      '-bundle',
      '-fobjc-arc',
      '-fblocks',
      '-mmacosx-version-min=12.0',
      '-undefined',
      'dynamic_lookup',
      '-framework',
      'Foundation',
      '-framework',
      'UserNotifications',
      '-I' + headers,
      path.join(__dirname, 'daily-notifications.m'),
      '-o',
      output,
    ],
    { stdio: 'inherit' },
  );
  return output;
};
