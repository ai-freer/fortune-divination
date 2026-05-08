#!/usr/bin/env node

import { readFileSync } from 'fs';
import { spawnSync } from 'child_process';

const manifest = JSON.parse(readFileSync('examples/golden/manifest.json', 'utf8'));

function getPathValue(object, path) {
  const segments = path.replace(/^\$\./, '').split('.');
  let current = object;
  for (const segment of segments) {
    if (current === undefined || current === null) return undefined;
    current = current[segment];
  }
  return current;
}

function assertCase(output, assertion) {
  const minMatch = assertion.match(/^(.+) >= ([0-9.]+)$/);
  if (minMatch) {
    const value = getPathValue(output, minMatch[1].trim());
    return Number(value) >= Number(minMatch[2]);
  }

  const maxMatch = assertion.match(/^(.+) <= ([0-9.]+)$/);
  if (maxMatch) {
    const value = getPathValue(output, maxMatch[1].trim());
    return Number(value) <= Number(maxMatch[2]);
  }

  const equalsMatch = assertion.match(/^(.+) == (.+)$/);
  if (equalsMatch) {
    const value = getPathValue(output, equalsMatch[1].trim());
    return String(value) === equalsMatch[2].trim();
  }

  const containsMatch = assertion.match(/^(.+) contains (.+)$/);
  if (containsMatch) {
    const value = getPathValue(output, containsMatch[1].trim());
    const expected = containsMatch[2].trim();
    return JSON.stringify(value).includes(expected);
  }

  throw new Error(`Unsupported assertion: ${assertion}`);
}

function runCommand(command) {
  const result = spawnSync(command, {
    shell: true,
    encoding: 'utf8',
    env: process.env,
  });
  if (result.status !== 0) {
    throw new Error(result.stderr || result.stdout || `Command failed: ${command}`);
  }
  const jsonStart = result.stdout.indexOf('{');
  if (jsonStart === -1) throw new Error(`Command did not emit JSON: ${command}`);
  return JSON.parse(result.stdout.slice(jsonStart));
}

let count = 0;
for (const item of manifest.cases) {
  if (item.status !== 'active') continue;
  const output = runCommand(item.command);
  for (const assertion of item.assertions) {
    if (!assertCase(output, assertion)) {
      throw new Error(`${item.id} assertion failed: ${assertion}`);
    }
  }
  count += 1;
  process.stdout.write(`ok - golden ${item.id}\n`);
}

process.stdout.write(`verified ${count} golden cases\n`);
