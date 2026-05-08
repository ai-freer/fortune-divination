#!/usr/bin/env node

import { readFileSync } from 'fs';
import { validateEvidenceCard } from '../packages/evidence/src/evidence-schema.mjs';

function parseArgs(argv) {
  const args = { file: null };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--file') {
      args.file = argv[index + 1];
      index += 1;
    } else if (arg === '--help' || arg === '-h') {
      args.help = true;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return args;
}

function usage() {
  return [
    'Usage:',
    '  node scripts/evidence-audit.mjs --file <evidence-card.json>',
    '',
    'The command validates a fortune-divination Evidence Card and writes JSON to stdout.'
  ].join('\n');
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    process.stdout.write(`${usage()}\n`);
    return;
  }
  if (!args.file) {
    throw new Error('Missing --file');
  }

  const content = readFileSync(args.file, 'utf8');
  const card = JSON.parse(content);
  const result = validateEvidenceCard(card);
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  if (!result.ok) process.exitCode = 1;
}

try {
  main();
} catch (error) {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
}
