#!/usr/bin/env node

import { spawnSync } from 'child_process';

function parseArgs(argv) {
  const passthrough = [];
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--help' || arg === '-h') return { help: true, passthrough };
    passthrough.push(arg);
    if (arg.startsWith('--') && argv[index + 1] && !argv[index + 1].startsWith('--')) {
      passthrough.push(argv[index + 1]);
      index += 1;
    }
  }
  return { passthrough };
}

function usage() {
  return [
    'Usage:',
    '  node scripts/liuyao-chart.mjs --lines 7,8,7,8,9,6 --date "2026-05-07 12:00" --question "..."',
    '',
    'Lines are bottom-to-top three-coin values: 6 old yin, 7 young yang, 8 young yin, 9 old yang.'
  ].join('\n');
}

const args = parseArgs(process.argv.slice(2));
if (args.help) {
  process.stdout.write(`${usage()}\n`);
  process.exit(0);
}

const python = process.env.PYTHON || 'python3';
const result = spawnSync(python, ['scripts/liuyao-chart.py', ...args.passthrough], {
  encoding: 'utf8'
});

if (result.stdout) process.stdout.write(result.stdout);
if (result.stderr) process.stderr.write(result.stderr);
process.exitCode = result.status ?? 1;
