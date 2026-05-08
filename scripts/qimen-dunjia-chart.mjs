#!/usr/bin/env node

import { chartToObject, generateChartByDatetime } from 'qimen-dunjia';

const DEFAULT_TIMEZONE = 'Asia/Shanghai';
const PALACE_GRID = [
  { number: '4', name: '巽', direction: '东南' },
  { number: '9', name: '离', direction: '正南' },
  { number: '2', name: '坤', direction: '西南' },
  { number: '3', name: '震', direction: '正东' },
  { number: '5', name: '中', direction: '中宫' },
  { number: '7', name: '兑', direction: '正西' },
  { number: '8', name: '艮', direction: '东北' },
  { number: '1', name: '坎', direction: '正北' },
  { number: '6', name: '乾', direction: '西北' },
];
const TERM_REPLACEMENTS = [
  ['陽', '阳'],
  ['陰', '阴'],
  ['門', '门'],
  ['驚', '惊'],
  ['開', '开'],
  ['傷', '伤'],
  ['輔', '辅'],
  ['沖', '冲'],
  ['貪', '贪'],
  ['祿', '禄'],
  ['貞', '贞'],
  ['陰', '阴'],
  ['陳', '陈'],
  ['兌', '兑'],
  ['離', '离'],
  ['東', '东'],
  ['南南西', '南南西'],
  ['西南西', '西南西'],
  ['東北東', '东北东'],
];

function parseArgs(argv) {
  const args = { minute: 0, timezone: DEFAULT_TIMEZONE };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--help' || arg === '-h') args.help = true;
    else if (arg === '--solar') args.solar = argv[++index];
    else if (arg === '--hour') args.hour = Number.parseInt(argv[++index], 10);
    else if (arg === '--minute') args.minute = Number.parseInt(argv[++index], 10);
    else if (arg === '--timezone') args.timezone = argv[++index];
    else throw new Error(`Unknown argument: ${arg}`);
  }
  return args;
}

function usage() {
  return 'Usage: node scripts/qimen-dunjia-chart.mjs --solar 2026-05-07 --hour 12 [--minute 0] [--timezone Asia/Shanghai]';
}

function parseSolarDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) throw new Error('Use --solar YYYY-MM-DD');
  const [year, month, day] = date.split('-').map(Number);
  return { year, month, day };
}

function validateTime(args) {
  if (!Number.isInteger(args.hour) || args.hour < 0 || args.hour > 23) throw new Error('Use --hour 0-23');
  if (!Number.isInteger(args.minute) || args.minute < 0 || args.minute > 59) throw new Error('Use --minute 0-59');
}

function datetimeKey(args) {
  const { year, month, day } = parseSolarDate(args.solar);
  return `${year}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}${String(args.hour).padStart(2, '0')}`;
}

function normalizeText(value) {
  if (Array.isArray(value)) return value.map(normalizeText);
  if (typeof value !== 'string') return value;
  return TERM_REPLACEMENTS.reduce((text, [from, to]) => text.replaceAll(from, to), value);
}

function normalizePalaces(raw) {
  return PALACE_GRID
    .map((palace, index) => ({
      ...palace,
      earthStem: normalizeText(raw['地盤']?.[index] || ''),
      heavenStem: normalizeText(raw['天盤']?.[index] || ''),
      earthGate: normalizeText(raw['地門']?.[index] || ''),
      gate: normalizeText(raw['天門']?.[index] || raw['地門']?.[index] || ''),
      originalStar: normalizeText(raw['原星']?.[index] || ''),
      star: normalizeText(raw['九星']?.[index] || ''),
      spirit: normalizeText(raw['八神']?.[index] || ''),
      riverMap: normalizeText(raw['河圖']?.[index] || ''),
      flyingStep: raw['飛步'] ?? null,
    }))
    .sort((a, b) => Number(a.number) - Number(b.number));
}

function buildChart(args) {
  validateTime(args);
  process.env.TZ = args.timezone;
  const raw = chartToObject(generateChartByDatetime(datetimeKey(args)));
  return {
    schemaVersion: 'fortune-divination.qimen.qimen-dunjia.v1',
    system: 'qimen-dunjia',
    engine: 'qimen-dunjia',
    method: {
      id: 'zhuanpan-chaibu-qimen-dunjia',
      family: 'chaibu',
      label: '转盘拆补核参(qimen-dunjia)',
      plate: 'zhuanpan',
      source: 'qimen-dunjia',
      sourceVersion: '2.1.0',
    },
    time: {
      askedAt: `${args.solar}T${String(args.hour).padStart(2, '0')}:${String(args.minute).padStart(2, '0')}:00`,
      timezone: args.timezone,
      solar: args.solar,
      hour: args.hour,
      minute: args.minute,
      solarTerm: raw['節氣'] || '',
      fourPillars: {
        year: raw['年柱'] || '',
        month: raw['月柱'] || '',
        day: raw['日柱'] || '',
        hour: raw['時柱'] || '',
      },
    },
    global: {
      ju: `${normalizeText(raw['陰陽'] || '')}遁${raw['局數'] || ''}局`,
      yinyang: normalizeText(raw['陰陽'] || ''),
      juNumber: raw['局數'] || null,
      yuan: raw['三元'] || '',
      daysAfterSolarTerm: raw['節後天數'] ?? null,
      xunHead: raw['旬首'] || '',
      fuHead: raw['符首'] || '',
      zhifu: {
        star: normalizeText(raw['值符'] || ''),
        palace: normalizeText(raw['值符落宮'] || ''),
      },
      zhishi: {
        gate: normalizeText(raw['值使'] || ''),
        palace: normalizeText(raw['值使落宮'] || ''),
      },
      voidness: {
        year: normalizeText(raw['年孤虛'] || []),
        month: normalizeText(raw['月孤虛'] || []),
        day: normalizeText(raw['日孤虛'] || []),
        hour: normalizeText(raw['時孤虛'] || []),
      },
    },
    palaces: normalizePalaces(raw),
    audit: {
      sourceLibrary: 'qimen-dunjia',
      sourceVersion: '2.1.0',
      license: 'MIT',
      dependencyNotes: [
        'qimen-dunjia is used as an explicit optional Chai Bu cross-check engine.',
        'Its Traditional Chinese field names are normalized without changing the upstream calculation.',
      ],
    },
    raw,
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
  process.stdout.write(`${JSON.stringify({ error: 'qimen_dunjia_chart_error', message: error.message }, null, 2)}\n`);
  process.exitCode = 1;
}
