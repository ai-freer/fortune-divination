#!/usr/bin/env node

import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { TheArtOfBecomingInvisible } = require('taobi');

const DEFAULT_TIMEZONE = 'Asia/Shanghai';
const METHOD_OPTIONS = {
  chaibu: { id: 'zhuanpan-chaibu-taobi', label: '转盘拆补法(taobi)', elements: 1 },
  maoshan: { id: 'zhuanpan-maoshan-taobi', label: '转盘茅山法(taobi)', elements: 2 },
  average: { id: 'zhuanpan-average-taobi', label: '转盘均分法(taobi)', elements: 0 },
};
const PALACE_GRID = [
  { number: '4', name: '巽', direction: '东南', row: 0, col: 0 },
  { number: '9', name: '离', direction: '正南', row: 0, col: 1 },
  { number: '2', name: '坤', direction: '西南', row: 0, col: 2 },
  { number: '3', name: '震', direction: '正东', row: 1, col: 0 },
  { number: '5', name: '中', direction: '中宫', row: 1, col: 1 },
  { number: '7', name: '兑', direction: '正西', row: 1, col: 2 },
  { number: '8', name: '艮', direction: '东北', row: 2, col: 0 },
  { number: '1', name: '坎', direction: '正北', row: 2, col: 1 },
  { number: '6', name: '乾', direction: '西北', row: 2, col: 2 },
];

function parseArgs(argv) {
  const args = { minute: 0, timezone: DEFAULT_TIMEZONE, method: 'maoshan' };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--help' || arg === '-h') args.help = true;
    else if (arg === '--solar') args.solar = argv[++index];
    else if (arg === '--hour') args.hour = Number.parseInt(argv[++index], 10);
    else if (arg === '--minute') args.minute = Number.parseInt(argv[++index], 10);
    else if (arg === '--timezone') args.timezone = argv[++index];
    else if (arg === '--method') args.method = argv[++index];
    else throw new Error(`Unknown argument: ${arg}`);
  }
  return args;
}

function usage() {
  return 'Usage: node scripts/qimen-taobi-chart.mjs --solar 2026-05-07 --hour 12 [--minute 0] [--method maoshan|chaibu|average]';
}

function parseSolarDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) throw new Error('Use --solar YYYY-MM-DD');
  const [year, month, day] = date.split('-').map(Number);
  return { year, month, day };
}

function buildDate(args) {
  const { year, month, day } = parseSolarDate(args.solar);
  if (!Number.isInteger(args.hour) || args.hour < 0 || args.hour > 23) throw new Error('Use --hour 0-23');
  if (!Number.isInteger(args.minute) || args.minute < 0 || args.minute > 59) throw new Error('Use --minute 0-59');
  process.env.TZ = args.timezone;
  return new Date(year, month - 1, day, args.hour, args.minute, 0);
}

function readCell(canvas, palace) {
  const cell = canvas?.[palace.row]?.[palace.col] || [];
  const spirit = cell[0] || [];
  const gate = cell[1] || [];
  const star = cell[2] || [];
  return {
    heavenSpirit: spirit[0] || '',
    gate: gate[0] || '',
    gateStem: gate[2] || '',
    star: star[0] || '',
    palaceLabel: star[1] || '',
    earthStem: star[2] || '',
  };
}

function normalizePalaces(canvas) {
  return PALACE_GRID
    .map(palace => ({ ...palace, ...readCell(canvas, palace) }))
    .sort((a, b) => Number(a.number) - Number(b.number));
}

function buildChart(args) {
  const profile = METHOD_OPTIONS[args.method] || METHOD_OPTIONS.maoshan;
  const date = buildDate(args);
  const chart = new TheArtOfBecomingInvisible(date, null, null, 0, { elements: profile.elements });
  const canvas = chart.getCanvas();
  return {
    schemaVersion: 'fortune-divination.qimen.taobi.v1',
    system: 'qimen-dunjia',
    engine: 'taobi',
    method: {
      id: profile.id,
      family: args.method,
      label: profile.label,
      plate: 'zhuanpan',
      source: 'taobi',
      sourceVersion: '0.4.5',
      elements: profile.elements,
    },
    time: {
      askedAt: `${args.solar}T${String(args.hour).padStart(2, '0')}:${String(args.minute).padStart(2, '0')}:00`,
      timezone: args.timezone,
      solar: args.solar,
      hour: args.hour,
      minute: args.minute,
    },
    global: {
      round: chart.round,
      ju: `${chart.round > 0 ? '阳' : '阴'}遁${Math.abs(chart.round)}局`,
      mandate: String(chart.mandate || ''),
      symbol: String(chart.symbol || ''),
      elements: chart.ELEMENTS || [],
    },
    palaces: normalizePalaces(canvas),
    audit: {
      sourceLibrary: 'taobi',
      sourceVersion: '0.4.5',
      license: 'MPL-2.0',
      dependencyNotes: [
        'taobi is used as an explicit optional engine for turntable method comparison.',
        'Current wrapper uses getCanvas() normalized fields and keeps taobi isolated behind an adapter.',
      ],
    },
    raw: { canvas },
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
  process.stdout.write(`${JSON.stringify({ error: 'qimen_taobi_chart_error', message: error.message }, null, 2)}\n`);
  process.exitCode = 1;
}
