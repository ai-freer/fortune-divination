#!/usr/bin/env node

import { spawnSync } from 'child_process';

function run(label, args) {
  const result = spawnSync('python3', ['-m', 'pip', ...args], {
    encoding: 'utf8',
    stdio: 'inherit',
  });
  if (result.status !== 0) {
    throw new Error(`${label} failed`);
  }
}

try {
  run('base python requirements', ['install', '-r', 'requirements.txt']);
  run('qimen compat requirements', ['install', '-r', 'requirements-qimen-compat.txt']);
  run('kinqimen compat package', ['install', 'kinqimen==0.0.6.6', '--no-deps']);
} catch (error) {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
}
