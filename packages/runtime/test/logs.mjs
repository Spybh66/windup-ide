// Which robot log paths the IDE copies into the project. Usage: node test/logs.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { isLogFile, logPathsNamedIn } from '../src/logs.ts';

test('logs under the logs folder are copied', () => {
  for (const path of ['logs/FRC_1.wpilog', 'logs/2026/a.wpilog', 'logs/..a.wpilog']) assert.ok(isLogFile(path), path);
});

test('paths that leave the logs folder are refused', () => {
  for (const path of ['../other/build.gradle', 'logs/../build.gradle', 'logs/../../other/build.gradle', 'logs/a/../../b', 'build.gradle', '.vscode/settings.json', 'logsx/a', 'logs', '']) {
    assert.ok(!isLogFile(path), path);
  }
});

test('a log that AdvantageKit names in the output is found', () => {
  assert.deepEqual(logPathsNamedIn('[AdvantageKit] Renaming log to "logs/akit_26-12-30_13-38-05.wpilogxz"\n'), ['logs/akit_26-12-30_13-38-05.wpilogxz']);
  assert.deepEqual(logPathsNamedIn('Logging to "logs/a.wpilog" and "logs/../b.wpilog" and "notes.txt"'), ['logs/a.wpilog']);
  assert.deepEqual(logPathsNamedIn('no log here'), []);
});
