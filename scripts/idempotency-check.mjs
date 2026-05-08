#!/usr/bin/env node

import { spawnSync } from 'child_process';

function parseArgs(argv) {
  const marker = argv.indexOf('--');
  if (marker === -1 || marker === argv.length - 1) {
    throw new Error('Usage: node scripts/idempotency-check.mjs -- <command> [args...]');
  }
  return argv.slice(marker + 1);
}

function stable(value) {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, stable(value[key])]));
  }
  return value;
}

function runJson(command) {
  const [bin, ...args] = command;
  const result = spawnSync(bin, args, { encoding: 'utf8' });
  if (result.status !== 0) {
    throw new Error(result.stderr || result.stdout || `${command.join(' ')} failed`);
  }
  const jsonStart = result.stdout.indexOf('{');
  if (jsonStart === -1) throw new Error(`${command.join(' ')} did not emit JSON`);
  return stable(JSON.parse(result.stdout.slice(jsonStart)));
}

try {
  const command = parseArgs(process.argv.slice(2));
  const first = runJson(command);
  const second = runJson(command);
  const firstText = JSON.stringify(first);
  const secondText = JSON.stringify(second);
  const ok = firstText === secondText;
  process.stdout.write(`${JSON.stringify({ ok, command: command.join(' '), firstBytes: firstText.length, secondBytes: secondText.length }, null, 2)}\n`);
  if (!ok) process.exitCode = 1;
} catch (error) {
  process.stdout.write(`${JSON.stringify({ ok: false, error: error.message }, null, 2)}\n`);
  process.exitCode = 1;
}
