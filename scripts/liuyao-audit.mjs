#!/usr/bin/env node

import { readFileSync } from 'fs';
import { auditLiuyaoChart } from '../packages/liuyao/src/chart-audit.mjs';

function parseArgs(argv) {
  const args = {};
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--file') args.file = argv[++index];
    else if (arg === '--help' || arg === '-h') args.help = true;
    else throw new Error(`Unknown argument: ${arg}`);
  }
  return args;
}

function usage() {
  return 'Usage: node scripts/liuyao-audit.mjs --file reports/verify/liuyao-chart.sample.json';
}

try {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    process.stdout.write(`${usage()}\n`);
  } else {
    if (!args.file) throw new Error('Use --file');
    const chart = JSON.parse(readFileSync(args.file, 'utf8'));
    const result = auditLiuyaoChart(chart);
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    if (!result.ok) process.exitCode = 1;
  }
} catch (error) {
  process.stdout.write(`${JSON.stringify({ ok: false, findings: [{ path: '$', message: error.message }], warnings: [] }, null, 2)}\n`);
  process.exitCode = 1;
}
