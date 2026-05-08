#!/usr/bin/env node

import { Qimen } from 'kinqimen';

const DEFAULT_TIMEZONE = 'Asia/Shanghai';
const PALACE_META = {
  坎: { number: '1', direction: '正北' },
  坤: { number: '2', direction: '西南' },
  震: { number: '3', direction: '正东' },
  巽: { number: '4', direction: '东南' },
  中: { number: '5', direction: '中宫' },
  乾: { number: '6', direction: '西北' },
  兑: { number: '7', direction: '正西' },
  艮: { number: '8', direction: '东北' },
  离: { number: '9', direction: '正南' },
};

const CHINESE_NUMBERS = {
  一: 1,
  二: 2,
  三: 3,
  四: 4,
  五: 5,
  六: 6,
  七: 7,
  八: 8,
  九: 9,
};
const TERM_REPLACEMENTS = [
  ['陽', '阳'],
  ['陰', '阴'],
  ['門', '门'],
  ['驚', '惊'],
  ['開', '开'],
  ['傷', '伤'],
  ['輔', '辅'],
  ['沖', '冲'],
  ['兌', '兑'],
  ['離', '离'],
  ['節', '节'],
  ['氣', '气'],
  ['時', '时'],
  ['長', '长'],
  ['運', '运'],
  ['擊', '击'],
  ['盤', '盘'],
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
  return 'Usage: node scripts/qimen-kinqimen-ts-chart.mjs --solar 2026-05-07 --hour 12 [--minute 0] [--timezone Asia/Shanghai]';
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

function normalizeValue(value) {
  if (Array.isArray(value)) return value.map(normalizeValue);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [normalizeText(key), normalizeValue(item)]));
  }
  if (typeof value === 'string') return normalizeText(value);
  return value;
}

function normalizeText(value) {
  return TERM_REPLACEMENTS.reduce((text, [from, to]) => text.replaceAll(from, to), value);
}

function parseBureau(value) {
  const text = normalizeText(value || '');
  const match = text.match(/([阴阳])([一二三四五六七八九])局(.*)?/);
  return {
    ju: text,
    yinyang: match?.[1] || '',
    juNumber: match ? CHINESE_NUMBERS[match[2]] : null,
    yuan: match?.[3] || '',
  };
}

function normalizePalaces(pan) {
  const normalizedPan = normalizeValue(pan);
  return Object.entries(PALACE_META)
    .map(([name, meta]) => ({
      number: meta.number,
      name,
      direction: meta.direction,
      earthStem: normalizedPan['地盘']?.[name] || '',
      heavenStem: normalizedPan['天盘']?.[name] || '',
      hiddenStem: normalizedPan['暗干']?.[name] || '',
      gate: normalizedPan['门']?.[name] || '',
      star: normalizedPan['星']?.[name] || '',
      spirit: normalizedPan['神']?.[name] || '',
      growth: normalizedPan['长生运']?.['天盘']?.[name] || null,
      gatePressure: (normalizedPan['门迫'] || []).includes(name),
      punishment: (normalizedPan['击刑'] || []).includes(name),
    }))
    .sort((a, b) => Number(a.number) - Number(b.number));
}

function buildChart(args) {
  const { year, month, day } = parseSolarDate(args.solar);
  validateTime(args);
  process.env.TZ = args.timezone;

  const pan = new Qimen({ year, month, day, hour: args.hour, minute: args.minute }).pan();
  const normalizedPan = normalizeValue(pan);
  const bureau = parseBureau(normalizedPan['排局']);
  return {
    schemaVersion: 'fortune-divination.qimen.kinqimen-ts.v1',
    system: 'qimen-dunjia',
    engine: 'kinqimen-ts',
    method: {
      id: 'zhuanpan-chaibu-kinqimen-ts',
      family: 'chaibu',
      label: '转盘拆补核参(kinqimen-ts)',
      plate: 'zhuanpan',
      source: 'kinqimen',
      sourceVersion: '0.2.0',
    },
    time: {
      askedAt: `${args.solar}T${String(args.hour).padStart(2, '0')}:${String(args.minute).padStart(2, '0')}:00`,
      timezone: args.timezone,
      solar: args.solar,
      hour: args.hour,
      minute: args.minute,
      solarTerm: normalizedPan['节气'] || '',
      fourPillars: normalizedPan['干支'] || '',
    },
    global: {
      ...bureau,
      xunHead: normalizedPan['旬首'] || '',
      voidness: normalizedPan['旬空'] || {},
      zhifu: {
        stem: normalizedPan['值符值使']?.['值符天干'] || [],
        starPalace: normalizedPan['值符值使']?.['值符星宫'] || [],
      },
      zhishi: {
        gatePalace: normalizedPan['值符值使']?.['值使门宫'] || [],
      },
      tianyi: normalizedPan['天乙'] || '',
      horse: normalizedPan['马星'] || {},
      gatePressure: normalizedPan['门迫'] || [],
      punishment: normalizedPan['击刑'] || [],
    },
    palaces: normalizePalaces(pan),
    audit: {
      sourceLibrary: 'kinqimen',
      sourceVersion: '0.2.0',
      license: 'MIT',
      dependencyNotes: [
        'The npm kinqimen package is a TypeScript Chai Bu engine and is kept separate from the Python kinqimen compatibility wrapper.',
        'The wrapper preserves door pressure, punishment, hidden stems, and growth fields for audit.',
      ],
    },
    raw: normalizedPan,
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
  process.stdout.write(`${JSON.stringify({ error: 'qimen_kinqimen_ts_chart_error', message: error.message }, null, 2)}\n`);
  process.exitCode = 1;
}
