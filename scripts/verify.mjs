#!/usr/bin/env node

import { spawnSync } from 'child_process';
import { randomHexagramCast } from '../packages/coin/src/coin-cast.mjs';

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function run(label, command, args) {
  const result = spawnSync(command, args, { encoding: 'utf8' });
  if (result.status !== 0) {
    throw new Error(`${label} failed: ${result.stderr || result.stdout}`);
  }
  process.stdout.write(`ok - ${label}\n`);
  return result;
}

const cast = randomHexagramCast();
assert(cast.method === 'three_coin', 'expected three_coin method');
assert(cast.lines.length === 6, 'expected six lines');
assert(cast.lines.every(line => [6, 7, 8, 9].includes(line.value)), 'invalid line value');
process.stdout.write('ok - coin cast primitive\n');

run('calendar time normalize', process.execPath, [
  'packages/calendar/src/time-normalize.mjs',
  '--solar', '1990-05-15',
  '--hour', '15',
  '--birthplace', '上海'
]);

process.stdout.write('verified 2 checks\n');
