#!/usr/bin/env node

import { mkdirSync, writeFileSync } from 'fs';
import { spawnSync } from 'child_process';

function runStep(label, command, args) {
  const startedAt = new Date().toISOString();
  const result = spawnSync(command, args, { encoding: 'utf8' });
  const endedAt = new Date().toISOString();
  return {
    label,
    command: [command, ...args].join(' '),
    ok: result.status === 0,
    status: result.status,
    startedAt,
    endedAt,
    stdoutTail: result.stdout.split('\n').filter(Boolean).slice(-8),
    stderrTail: result.stderr.split('\n').filter(Boolean).slice(-8),
  };
}

const steps = [
  runStep('source audit', process.execPath, ['scripts/source-audit.mjs']),
  runStep('golden verify', process.execPath, ['scripts/golden-verify.mjs']),
  runStep('full verify', process.execPath, ['scripts/verify.mjs']),
];

const summary = {
  schemaVersion: 'fortune-divination.product-verify.v1',
  ok: steps.every(step => step.ok),
  generatedAt: new Date().toISOString(),
  steps,
};

mkdirSync('reports/verify', { recursive: true });
writeFileSync('reports/verify/product-summary.json', `${JSON.stringify(summary, null, 2)}\n`);
process.stdout.write(`${JSON.stringify(summary, null, 2)}\n`);
if (!summary.ok) process.exitCode = 1;
