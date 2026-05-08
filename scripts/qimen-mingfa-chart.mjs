#!/usr/bin/env node

import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { paipan } = require('qimen-mingfa');

const DEFAULT_TIMEZONE = 'Asia/Shanghai';
const PALACE_KEY_ORDER = [
  ['kanGong', { number: '1', name: '坎', direction: '正北' }],
  ['kunGong', { number: '2', name: '坤', direction: '西南' }],
  ['zhenGong', { number: '3', name: '震', direction: '正东' }],
  ['xunGong', { number: '4', name: '巽', direction: '东南' }],
  ['zhongGong', { number: '5', name: '中', direction: '中宫' }],
  ['qianGong', { number: '6', name: '乾', direction: '西北' }],
  ['duiGong', { number: '7', name: '兑', direction: '正西' }],
  ['genGong', { number: '8', name: '艮', direction: '东北' }],
  ['liGong', { number: '9', name: '离', direction: '正南' }],
];

function parseArgs(argv) {
  const args = {
    minute: 0,
    timezone: DEFAULT_TIMEZONE,
    method: 'feipan-mingfa',
    chaiBu: true,
    traditionalCharacters: false,
    singleCharacter: false,
  };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--help' || arg === '-h') args.help = true;
    else if (arg === '--solar') args.solar = argv[++index];
    else if (arg === '--hour') args.hour = Number.parseInt(argv[++index], 10);
    else if (arg === '--minute') args.minute = Number.parseInt(argv[++index], 10);
    else if (arg === '--timezone') args.timezone = argv[++index];
    else if (arg === '--method') args.method = argv[++index];
    else if (arg === '--zhirun') args.chaiBu = false;
    else throw new Error(`Unknown argument: ${arg}`);
  }
  return args;
}

function usage() {
  return [
    'Usage:',
    '  node scripts/qimen-mingfa-chart.mjs --solar 2026-05-07 --hour 12 [--minute 0] [--timezone Asia/Shanghai]',
    '',
    'Wraps qimen-mingfa@1.0.28 as an explicit Feipan/Mingfa compat engine.'
  ].join('\n');
}

function parseSolarDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) throw new Error('Use --solar YYYY-MM-DD');
  const [year, month, day] = date.split('-').map(Number);
  return { year, month, day };
}

function buildTime(args) {
  const { year, month, day } = parseSolarDate(args.solar);
  if (!Number.isInteger(args.hour) || args.hour < 0 || args.hour > 23) throw new Error('Use --hour 0-23');
  if (!Number.isInteger(args.minute) || args.minute < 0 || args.minute > 59) throw new Error('Use --minute 0-59');
  process.env.TZ = args.timezone;
  return { year, month, day, hour: args.hour, minute: args.minute };
}

function normalizePalaces(raw) {
  const source = raw.huanJu || {};
  return PALACE_KEY_ORDER.map(([key, palace]) => {
    const row = source[key] || {};
    return {
      number: palace.number,
      name: palace.name,
      direction: palace.direction,
      sourceKey: key,
      baGua: row.baGua || palace.name,
      prosperity: row.gongWangShuai || '',
      horse: Boolean(row.maXing),
      void: Boolean(row.gongKong),
      tianPanVoid: Boolean(row.tianPanYiKong),
      diPanVoid: Boolean(row.diPanYiKong),
      heavenSpirit: row.tianPanShen || '',
      earthSpirit: row.diPanShen || '',
      star: row.xing || '',
      gate: row.men || '',
      heavenStem: row.tianPanGan || '',
      earthStem: row.diPanGan || '',
      hiddenStem: row.anGan || '',
      hiddenBranch: row.anZhi || '',
      patterns: row.zhengGe || [],
      hiddenPatterns: row.fuGe || {},
      sixKin: {
        heavenStem: row.tianPanGanLiuQin || '',
        earthStem: row.diPanGanLiuQin || '',
      },
      tenGods: {
        heavenStem: row.tianPanGanShiShen || '',
        earthStem: row.diPanGanShiShen || '',
      },
      shenSha: row.shenSha || [],
      longevity: {
        heavenStem: row.tianPanGanZhangSheng || '',
        earthStem: row.diPanGanZhangSheng || '',
      },
    };
  });
}

function buildChart(args) {
  const time = buildTime(args);
  const raw = paipan({
    paipanMethod: '飞盘',
    time,
    chaiBu: args.chaiBu,
    additionalSettings: {
      traditionalCharacters: args.traditionalCharacters,
      singleCharacter: args.singleCharacter,
    },
  });
  const info = raw.allTimeInformation || {};

  return {
    schemaVersion: 'fortune-divination.qimen.mingfa.v1',
    system: 'qimen-dunjia',
    engine: 'qimen-mingfa',
    method: {
      id: 'feipan-mingfa-qimen-mingfa',
      family: args.method,
      label: '飞盘奇门鸣法(qimen-mingfa)',
      plate: 'feipan',
      source: 'qimen-mingfa',
      sourceVersion: '1.0.28',
      chaiBu: args.chaiBu,
    },
    time: {
      askedAt: `${args.solar}T${String(args.hour).padStart(2, '0')}:${String(args.minute).padStart(2, '0')}:00`,
      timezone: args.timezone,
      solar: args.solar,
      hour: args.hour,
      minute: args.minute,
      siZhu: {
        year: info.nianzhu || '',
        month: info.yuezhu || '',
        day: info.rizhu || '',
        time: info.shizhu || '',
      },
      solarTerm: info.jieqi || '',
      dun: info.dun || '',
      ju: info.jushu ? `${info.dun || ''}遁${info.jushu}局` : '',
    },
    global: {
      xunshou: raw.xunShou || '',
      zhifu: raw.zhiFu || '',
      zhishi: raw.zhiShi || '',
      qiJuMethod: raw.qiJuMethod || '',
      qiJuNumber: raw.qiJuNumber || 0,
      choosenJuShu: raw.choosenJuShu || '',
    },
    palaces: normalizePalaces(raw),
    audit: {
      sourceLibrary: 'qimen-mingfa',
      sourceVersion: '1.0.28',
      license: 'MIT',
      dependencyNotes: [
        'qimen-mingfa is used as an explicit Feipan/Mingfa compat engine.',
        'Report layer must not mix Feipan/Mingfa conclusions into the default Zhuanpan main chart without labeling the method.',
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
  process.stdout.write(`${JSON.stringify({ error: 'qimen_mingfa_chart_error', message: error.message }, null, 2)}\n`);
  process.exitCode = 1;
}
