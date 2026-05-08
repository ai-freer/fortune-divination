#!/usr/bin/env node

import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { QimenChart } = require('3meta');

const DEFAULT_TIMEZONE = 'Asia/Shanghai';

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
  return 'Usage: node scripts/qimen-3meta-chart.mjs --solar 2026-05-07 --hour 12 [--minute 0] [--timezone Asia/Shanghai]';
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

function patternNames(patterns) {
  return (patterns || [])
    .slice(0, 5)
    .map(pattern => [pattern.name, pattern.type].filter(Boolean).join(':'))
    .filter(Boolean);
}

function textValue(value) {
  if (Array.isArray(value)) return value.join('/');
  return value || '';
}

function normalizePalace(palace) {
  return {
    number: String(palace.position),
    name: palace.trigram || '',
    earthStem: textValue(palace.earthlyStem),
    heavenStem: textValue(palace.heavenlyStem),
    earthBranch: textValue(palace.earthBranch),
    gate: palace.gate || '',
    star: textValue(palace.star),
    spirit: palace.deity || '',
    isZhifu: Boolean(palace.isZhiFu),
    isZhishi: Boolean(palace.isZhiShi),
    void: Boolean(palace.voidness?.hasVoidness),
    horse: Boolean(palace.isPostHorse),
    status: palace.status || {},
    gatePressure: palace.gatePressure || '',
    tombInfo: palace.tombInfo || {},
    growthInfo: palace.growthInfo || {},
    patternSummary: {
      auspiciousCount: (palace.auspiciousPatterns || []).length,
      inauspiciousCount: (palace.inauspiciousPatterns || []).length,
      auspicious: patternNames(palace.auspiciousPatterns),
      inauspicious: patternNames(palace.inauspiciousPatterns),
    },
  };
}

function buildChart(args) {
  const { year, month, day } = parseSolarDate(args.solar);
  validateTime(args);
  process.env.TZ = args.timezone;

  const chart = QimenChart.fromSolar(year, month, day, args.hour, args.minute, 0);
  const json = chart.toJSON();
  const ju = json.ju || {};
  return {
    schemaVersion: 'fortune-divination.qimen.3meta.v1',
    system: 'qimen-dunjia',
    engine: '3meta',
    method: {
      id: 'zhuanpan-shijia-3meta',
      family: 'shijia',
      label: '时家转盘核参(3meta)',
      plate: 'zhuanpan',
      source: '3meta',
      sourceVersion: '2.5.1',
    },
    time: {
      askedAt: `${args.solar}T${String(args.hour).padStart(2, '0')}:${String(args.minute).padStart(2, '0')}:00`,
      timezone: args.timezone,
      solar: args.solar,
      hour: args.hour,
      minute: args.minute,
      solarTerm: json.timeInfo?.solarTerm || '',
      fourPillars: json.fourPillars || {},
    },
    global: {
      ju: `${ju.type || ''}${ju.number || ''}局`,
      yinyang: ju.type || '',
      juNumber: ju.number || null,
      yuan: json.yuan || '',
      xunHead: json.timeInfo?.xunShou || '',
      voidness: json.timeInfo?.voidness || [],
      zhifu: json.zhiFu || {},
      zhishi: json.zhiShi || {},
      postHorse: json.postHorse || {},
    },
    palaces: (json.palaces || []).map(normalizePalace).sort((a, b) => Number(a.number) - Number(b.number)),
    audit: {
      sourceLibrary: '3meta',
      sourceVersion: '2.5.1',
      license: 'MIT',
      dependencyNotes: [
        '3meta is used as an explicit optional cross-check engine for hourly turntable Qimen.',
        'The wrapper keeps pattern counts and compact pattern names for audit without merging 3meta interpretations into qfdk main evidence.',
      ],
    },
    raw: {
      version: json.version,
      timeInfo: json.timeInfo,
      ju: json.ju,
      yuan: json.yuan,
      zhiFu: json.zhiFu,
      zhiShi: json.zhiShi,
      postHorse: json.postHorse,
    },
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
  process.stdout.write(`${JSON.stringify({ error: 'qimen_3meta_chart_error', message: error.message }, null, 2)}\n`);
  process.exitCode = 1;
}
