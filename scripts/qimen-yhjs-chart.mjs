#!/usr/bin/env node

import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { TimeDunjia } = require('@yhjs/dunjia');

const DEFAULT_TIMEZONE = 'Asia/Shanghai';
const TYPE_LABELS = {
  hour: '时家奇门(@yhjs/dunjia)',
  day: '日家奇门(@yhjs/dunjia)',
  month: '月家奇门(@yhjs/dunjia)',
  year: '年家奇门(@yhjs/dunjia)',
  minute: '分家奇门(@yhjs/dunjia)',
};

function parseArgs(argv) {
  const args = { minute: 0, timezone: DEFAULT_TIMEZONE, type: 'hour' };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--help' || arg === '-h') args.help = true;
    else if (arg === '--solar') args.solar = argv[++index];
    else if (arg === '--hour') args.hour = Number.parseInt(argv[++index], 10);
    else if (arg === '--minute') args.minute = Number.parseInt(argv[++index], 10);
    else if (arg === '--timezone') args.timezone = argv[++index];
    else if (arg === '--type') args.type = argv[++index];
    else throw new Error(`Unknown argument: ${arg}`);
  }
  return args;
}

function usage() {
  return 'Usage: node scripts/qimen-yhjs-chart.mjs --solar 2026-05-07 --hour 12 [--minute 0] [--type hour|day|month|year|minute]';
}

function parseSolarDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) throw new Error('Use --solar YYYY-MM-DD');
  const [year, month, day] = date.split('-').map(Number);
  return { year, month, day };
}

function buildDate(args) {
  if (!TYPE_LABELS[args.type]) throw new Error('Use --type hour|day|month|year|minute');
  const { year, month, day } = parseSolarDate(args.solar);
  if (!Number.isInteger(args.hour) || args.hour < 0 || args.hour > 23) throw new Error('Use --hour 0-23');
  if (!Number.isInteger(args.minute) || args.minute < 0 || args.minute > 59) throw new Error('Use --minute 0-59');
  process.env.TZ = args.timezone;
  return new Date(year, month - 1, day, args.hour, args.minute, 0);
}

function normalizePalaces(board) {
  const palaces = [];
  for (let index = 0; index < 9; index += 1) {
    const palace = board.palace(index);
    palaces.push({
      index: palace.index,
      number: String(palace.position),
      name: palace.name,
      earthStem: palace.groundGan || '',
      extraEarthStem: palace.groundExtraGan || '',
      heavenStem: palace.skyGan || '',
      extraHeavenStem: palace.skyExtraGan || '',
      star: palace.star?.name || '',
      gate: palace.door?.name || '',
      spirit: palace.god?.name || '',
      hiddenStem: palace.outGan || '',
      extraHiddenStem: palace.outExtraGan || '',
      outerGods: palace.outerGods || [],
    });
  }
  return palaces.sort((a, b) => Number(a.number) - Number(b.number));
}

function buildChart(args) {
  const date = buildDate(args);
  const board = TimeDunjia.create({ datetime: date, type: args.type });
  return {
    schemaVersion: 'fortune-divination.qimen.yhjs.v1',
    system: 'qimen-dunjia',
    engine: '@yhjs/dunjia',
    method: {
      id: `zhuanpan-${args.type}-yhjs`,
      family: args.type,
      label: TYPE_LABELS[args.type],
      plate: 'zhuanpan',
      source: '@yhjs/dunjia',
      sourceVersion: '1.0.1',
    },
    time: {
      askedAt: `${args.solar}T${String(args.hour).padStart(2, '0')}:${String(args.minute).padStart(2, '0')}:00`,
      timezone: args.timezone,
      solar: args.solar,
      hour: args.hour,
      minute: args.minute,
    },
    global: {
      type: board.meta.type,
      yinyang: board.meta.yinyang,
      juNumber: board.meta.juNumber,
      ju: `${board.meta.yinyang}遁${board.meta.juNumber}局`,
      xunHead: board.meta.xunHead,
      xunHeadGan: board.meta.xunHeadGan,
      ganZhi: board.meta.ganZhi,
      solarTerm: board.meta.solarTerm,
    },
    palaces: normalizePalaces(board),
    audit: {
      sourceLibrary: '@yhjs/dunjia',
      sourceVersion: '1.0.1',
      license: 'MIT',
      dependencyNotes: [
        '@yhjs/dunjia is used as an explicit cross-check engine for time-family Qimen charts.',
        'Its method family must be labeled independently and not merged into qfdk main chart evidence.',
      ],
    },
    raw: board.toJSON ? board.toJSON() : { meta: board.meta },
  };
}

try {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    process.stdout.write(`${usage()}\n`);
  } else {
    process.stdout.write(`${JSON.stringify(buildChart(args), null, 2)}\n`);
  }
} catch (error) {
  process.stdout.write(`${JSON.stringify({ error: 'qimen_yhjs_chart_error', message: error.message }, null, 2)}\n`);
  process.exitCode = 1;
}
