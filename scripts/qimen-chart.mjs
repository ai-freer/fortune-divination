#!/usr/bin/env node

import { spawnSync } from 'child_process';
import { createRequire } from 'module';
import { buildClassicRuleHits, buildMethodComparison } from '../packages/qimen/src/classic-rules.mjs';

const require = createRequire(import.meta.url);

const PALACE_ORDER = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
const PALACE_NAME_BY_NUMBER = {
  1: '坎',
  2: '坤',
  3: '震',
  4: '巽',
  5: '中',
  6: '乾',
  7: '兑',
  8: '艮',
  9: '离',
};
const DEFAULT_TIMEZONE = 'Asia/Shanghai';

const PURPOSE_WEIGHTS = {
  career: { palaces: ['1', '6', '9'], gates: ['开门', '生门', '景门'], stars: ['天心', '天辅', '天英'] },
  wealth: { palaces: ['1', '6', '7'], gates: ['生门', '开门'], stars: ['天心', '天任'] },
  relationship: { palaces: ['2', '7', '9'], gates: ['六合', '休门', '生门'], spirits: ['六合', '太阴'] },
  travel: { palaces: ['4', '6'], gates: ['开门', '休门'], spirits: ['九天'] },
  health: { palaces: ['3', '4', '9'], gates: ['休门', '生门'], stars: ['天芮', '天心'] },
  general: { palaces: ['1', '6', '9'], gates: ['开门', '生门', '休门'], stars: ['天心', '天辅', '天英'] }
};

const QIMEN_METHODS = {
  shijia: { cli: 'shijia', label: '时家转盘', qfdkMethod: '时家', registryId: 'zhuanpan-shijia-qfdk' },
  rijia: { cli: 'rijia', label: '日家转盘', qfdkMethod: '日家', registryId: 'zhuanpan-rijia-qfdk' },
  yuejia: { cli: 'yuejia', label: '月家转盘', qfdkMethod: '月家', registryId: 'zhuanpan-yuejia-qfdk' },
  nianjia: { cli: 'nianjia', label: '年家转盘', qfdkMethod: '年家', registryId: 'zhuanpan-nianjia-qfdk' },
};

const JIXIONG_SCORE = {
  da_ji: 2,
  xiao_ji: 1,
  ping: 0,
  xiao_xiong: -1,
  da_xiong: -2,
};

function roundScore(value) {
  return Number.parseFloat(Number(value).toFixed(2));
}

function parseArgs(argv) {
  const args = {
    minute: 0,
    timezone: DEFAULT_TIMEZONE,
    purpose: '综合',
    topic: 'general',
    location: '默认位置',
    qimenMethod: 'shijia',
    compareMethods: false,
    includeKinqimen: false,
    includeMingfa: false,
    includeTaobi: false,
    includeYhjs: false,
    include3meta: false,
    includeQimenDunjia: false,
    includeKinqimenTs: false,
    includeYinpanChengming: false
  };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--help' || arg === '-h') args.help = true;
    else if (arg === '--solar') args.solar = argv[++index];
    else if (arg === '--hour') args.hour = Number.parseInt(argv[++index], 10);
    else if (arg === '--minute') args.minute = Number.parseInt(argv[++index], 10);
    else if (arg === '--timezone') args.timezone = argv[++index];
    else if (arg === '--purpose') args.purpose = argv[++index];
    else if (arg === '--topic') args.topic = argv[++index];
    else if (arg === '--location') args.location = argv[++index];
    else if (arg === '--qimen-method') args.qimenMethod = argv[++index];
    else if (arg === '--compare-methods') args.compareMethods = true;
    else if (arg === '--include-kinqimen') args.includeKinqimen = true;
    else if (arg === '--include-mingfa') args.includeMingfa = true;
    else if (arg === '--include-taobi') args.includeTaobi = true;
    else if (arg === '--include-yhjs') args.includeYhjs = true;
    else if (arg === '--include-3meta') args.include3meta = true;
    else if (arg === '--include-qimen-dunjia') args.includeQimenDunjia = true;
    else if (arg === '--include-kinqimen-ts') args.includeKinqimenTs = true;
    else if (arg === '--include-yinpan-chengming') args.includeYinpanChengming = true;
    else throw new Error(`Unknown argument: ${arg}`);
  }
  return args;
}

function usage() {
  return [
    'Usage:',
    '  node scripts/qimen-chart.mjs --solar 2026-05-07 --hour 12 [--minute 0] [--timezone Asia/Shanghai] [--qimen-method shijia|rijia|yuejia|nianjia] [--compare-methods] [--include-kinqimen] [--include-mingfa] [--include-taobi] [--include-yhjs] [--include-3meta] [--include-qimen-dunjia] [--include-kinqimen-ts] [--include-yinpan-chengming]',
    '',
    'Phase 1B defaults: 时家奇门, 转盘, qfdk/qimen core.'
  ].join('\n');
}

function parseSolarDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) throw new Error('Use --solar YYYY-MM-DD');
  const [year, month, day] = date.split('-').map(Number);
  return { year, month, day };
}

function makeDate(args) {
  const { year, month, day } = parseSolarDate(args.solar);
  if (!Number.isInteger(args.hour) || args.hour < 0 || args.hour > 23) throw new Error('Use --hour 0-23');
  if (!Number.isInteger(args.minute) || args.minute < 0 || args.minute > 59) throw new Error('Use --minute 0-59');
  process.env.TZ = args.timezone;
  return new Date(year, month - 1, day, args.hour, args.minute, 0);
}

function normalizePalaces(raw) {
  return PALACE_ORDER.map(number => {
    const analysis = raw.jiuGongAnalysis?.[number] || {};
    const palace = {
      number,
      name: raw.constructor?.JIU_GONG?.[number]?.name || analysis.gongName || '',
      direction: analysis.direction || '',
      earthStem: raw.diPan?.[number] || '',
      heavenStem: raw.tianPan?.[number] || '',
      hiddenStem: raw.anGan?.[number] || '',
      gate: raw.baMen?.[number] || '',
      star: raw.jiuXing?.[number] || '',
      spirit: raw.baShen?.[number] || '',
      void: Array.isArray(raw.kongWangGong) ? raw.kongWangGong.includes(number) : false,
      horse: raw.maStar?.gong === number || raw.maStar?.gongNumber === number || false,
      sourceAnalysis: analysis,
    };
    palace.classicRuleHits = buildClassicRuleHits(palace, {
      zhifu: { palace: raw.zhiFuGong },
      zhishi: { palace: raw.zhiShiGong }
    });
    return palace;
  });
}

function evidenceNodes(palaces) {
  return palaces.flatMap(palace => [
    {
      id: `qimen-palace-${palace.number}-gate`,
      system: 'qimen-dunjia',
      layer: 'chart',
      fieldPath: `$.palaces[${Number(palace.number) - 1}].gate`,
      polarity: 'neutral',
      weight: 0,
      reason: '八门结构化节点；解释层需结合门、星、神、宫和问题类型定权重。'
    },
    {
      id: `qimen-palace-${palace.number}-star`,
      system: 'qimen-dunjia',
      layer: 'chart',
      fieldPath: `$.palaces[${Number(palace.number) - 1}].star`,
      polarity: 'neutral',
      weight: 0,
      reason: '九星结构化节点；解释层需结合宫位和用事场景定权重。'
    }
  ]);
}

function scorePalace(palace, topic) {
  const weights = PURPOSE_WEIGHTS[topic] || PURPOSE_WEIGHTS.general;
  let score = JIXIONG_SCORE[palace.sourceAnalysis?.jiXiong] ?? 0;
  const reasons = [`上游结构评分 ${score}`];

  if (weights.palaces.includes(palace.number)) {
    score += 1;
    reasons.push('宫位匹配问题类型');
  }
  if (weights.gates.includes(palace.gate)) {
    score += 1;
    reasons.push('八门匹配问题类型');
  }
  if (weights.stars?.includes(palace.star)) {
    score += 0.5;
    reasons.push('九星匹配问题类型');
  }
  if (weights.spirits?.includes(palace.spirit)) {
    score += 0.5;
    reasons.push('八神匹配问题类型');
  }
  if (palace.void) {
    score -= 1;
    reasons.push('逢空亡，降低可用度');
  }
  if (palace.horse) {
    score += topic === 'travel' ? 1 : 0.25;
    reasons.push('临马星，主变动');
  }
  const classicScore = (palace.classicRuleHits || []).reduce((total, hit) => total + (hit.weight || 0), 0);
  score += classicScore;
  reasons.push(`经典规则命中合计 ${Number(classicScore.toFixed(2))}`);

  return { palaceNumber: palace.number, score: roundScore(score), reasons };
}

function buildStrategy(palaces, raw, topic) {
  const scored = palaces
    .map(palace => ({ ...scorePalace(palace, topic), direction: palace.direction, palaceName: palace.name }))
    .sort((a, b) => b.score - a.score);
  const best = scored[0];
  const avoid = [...scored].sort((a, b) => a.score - b.score)[0];
  const confidenceScore = Math.max(0.2, Math.min(0.85, 0.45 + (best?.score || 0) * 0.08));

  return {
    topic,
    bestPalaces: scored.slice(0, 3),
    avoidPalaces: scored.slice(-3).reverse(),
    summary: best
      ? `当前 ${best.direction}${best.palaceName}宫 可用度最高；${avoid.direction}${avoid.palaceName}宫 约束较多。`
      : '未能生成宫位策略。',
    confidenceBreakdown: {
      score: confidenceScore,
      factors: [
        {
          name: '排盘可靠度',
          score: 0.75,
          reason: '九宫、门星神和值符值使由 qfdk/qimen core 生成。',
        },
        {
          name: '问题映射清晰度',
          score: PURPOSE_WEIGHTS[topic] ? 0.75 : 0.45,
          reason: PURPOSE_WEIGHTS[topic] ? 'topic 命中内置奇门策略映射。' : 'topic 未命中专用映射，使用 general 规则。',
        },
        {
          name: '最佳宫位优势',
          score: roundScore(Math.max(0, Math.min(1, 0.5 + ((scored[0]?.score || 0) - (scored[1]?.score || 0)) * 0.15))),
          reason: '根据宫位、门、星、神、空亡和马星的综合分差计算。',
        },
      ],
    },
    boundary: 'Phase 1B 固定为时家转盘口径；方位和时机建议只能作为传统文化参考，需结合现实条件。',
    rawOverall: raw.analysis,
  };
}

function calculateRaw(qimen, date, args, methodProfile) {
  return qimen.calculate(date, {
    method: methodProfile.qfdkMethod,
    purpose: args.purpose,
    location: args.location,
  });
}

function buildVariantSummary(qimen, date, args, methodProfile) {
  const raw = calculateRaw(qimen, date, args, methodProfile);
  if (raw.error) {
    return {
      method: methodProfile.cli,
      label: methodProfile.label,
      ok: false,
      error: raw.message || 'qimen calculation failed'
    };
  }
  const palaces = normalizePalaces(raw);
  const strategy = buildStrategy(palaces, raw, args.topic);
  return {
    method: methodProfile.cli,
    label: methodProfile.label,
    ok: true,
    ju: raw.juShu?.fullName || '',
    solarTerm: raw.juShu?.jieQiName || '',
    zhifu: {
      palace: raw.zhiFuGong,
      star: raw.zhiFuXing,
    },
    zhishi: {
      palace: raw.zhiShiGong,
      gate: raw.zhiShiMen,
    },
    bestPalaces: strategy.bestPalaces.slice(0, 2),
    avoidPalaces: strategy.avoidPalaces.slice(0, 2),
    summary: strategy.summary,
  };
}

function runKinqimenVariant(args, method) {
  const result = spawnSync('python3', [
    'scripts/kinqimen-chart.py',
    '--solar', args.solar,
    '--hour', String(args.hour),
    '--minute', String(args.minute),
    '--method', method,
  ], { encoding: 'utf8' });

  if (result.status !== 0) {
    return {
      method,
      ok: false,
      engine: 'kinqimen',
      error: result.stderr || result.stdout || 'kinqimen variant failed',
    };
  }

  const chart = JSON.parse(result.stdout);
  return {
    method,
    ok: true,
    engine: 'kinqimen',
    id: chart.method.id,
    label: chart.method.label,
    rawKeys: chart.rawKeys,
    time: chart.time,
    global: chart.global,
    palaces: chart.palaces,
    audit: chart.audit,
    raw: chart.raw,
    summary: `${chart.method.label} 已计算；${chart.global?.bureau || '局数未标注'}，节气 ${chart.global?.solarTerm || '未标注'}。`,
  };
}

function buildExternalMethodVariants(args) {
  const variants = [];
  if (args.includeKinqimen) {
    variants.push(...['chaibu', 'zhirun', 'kejia-chaibu', 'kejia-zhirun', 'jinghan']
      .map(method => runKinqimenVariant(args, method)));
  }
  if (args.includeMingfa) {
    variants.push(runMingfaVariant(args));
  }
  if (args.includeTaobi) {
    variants.push(runTaobiVariant(args, 'maoshan'));
  }
  if (args.includeYhjs) {
    variants.push(...['hour', 'day', 'month', 'year', 'minute'].map(type => runYhjsVariant(args, type)));
  }
  if (args.include3meta) {
    variants.push(run3metaVariant(args));
  }
  if (args.includeQimenDunjia) {
    variants.push(runQimenDunjiaVariant(args));
  }
  if (args.includeKinqimenTs) {
    variants.push(runKinqimenTsVariant(args));
  }
  if (args.includeYinpanChengming) {
    variants.push(runYinpanChengmingVariant(args));
  }
  return variants;
}

function normalizeJuText(value) {
  const numberMap = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
  let text = String(value || '')
    .replaceAll('陽', '阳')
    .replaceAll('陰', '阴')
    .replace(/\s+/g, '')
    .replace(/[()（）]/g, '')
    .replace(/[上中下]元/g, '');
  text = text.replace(/([阴阳])遁?([一二三四五六七八九])局/g, (_, yy, number) => `${yy}遁${numberMap[number]}局`);
  text = text.replace(/([阴阳])([1-9])局/g, (_, yy, number) => `${yy}遁${number}局`);
  return text;
}

function normalizeYinyang(value) {
  const text = normalizeJuText(value);
  if (text.includes('阳') || /yang/i.test(text)) return '阳';
  if (text.includes('阴') || /yin/i.test(text)) return '阴';
  return '';
}

function normalizeJuNumber(value) {
  if (Number.isInteger(value)) return value;
  const text = normalizeJuText(value);
  const digit = text.match(/([1-9])局/);
  if (digit) return Number.parseInt(digit[1], 10);
  const chinese = text.match(/([一二三四五六七八九])局/);
  if (!chinese) return null;
  return { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 }[chinese[1]] || null;
}

function normalizeSymbol(value) {
  if (Array.isArray(value)) return value.filter(Boolean).map(normalizeSymbol).join('/');
  if (value && typeof value === 'object') return Object.values(value).filter(Boolean).map(normalizeSymbol).join('/');
  let text = String(value || '')
    .replaceAll('兌', '兑')
    .replaceAll('離', '离')
    .replaceAll('門', '门')
    .replace(/^天(?=[蓬任冲辅英芮柱心禽])/, '')
    .replace(/星$/, '')
    .replace(/门$/, '');
  if (PALACE_NAME_BY_NUMBER[text]) text = PALACE_NAME_BY_NUMBER[text];
  return text;
}

function variantComparable(variant) {
  if (!variant?.ok) return null;
  const global = variant.global || {};
  const time = variant.time || {};
  const ju = global.ju || global.bureau || time.ju || '';
  return {
    id: variant.id || variant.method,
    label: variant.label || variant.method,
    engine: variant.engine || 'qfdk/qimen',
    method: variant.method,
    plate: variant.id?.startsWith('yinpan') ? 'yinpan' : undefined,
    ju: normalizeJuText(ju),
    yinyang: normalizeYinyang(global.yinyang || global.yinYang || time.yinYang || ju),
    juNumber: normalizeJuNumber(global.juNumber ?? global.bureauNumber ?? ju),
    solarTerm: time.solarTerm || global.solarTerm || time.prevSolarTerm || '',
    zhifu: {
      star: normalizeSymbol(global.zhifu?.star || global.zhifu?.starPalace?.[0] || global.zhifu?.[0] || variant.zhifu?.star),
      palace: normalizeSymbol(global.zhifu?.palace || global.zhifu?.starPalace?.[1] || variant.zhifu?.palace),
    },
    zhishi: {
      gate: normalizeSymbol(global.zhishi?.gate || global.zhishi?.gatePalace?.[0] || variant.zhishi?.gate),
      palace: normalizeSymbol(global.zhishi?.palace || global.zhishi?.gatePalace?.[1] || variant.zhishi?.palace),
    },
  };
}

function buildMethodConsensus(chart) {
  const baseline = {
    ok: true,
    id: chart.method.source,
    label: chart.method.label,
    engine: chart.method.source,
    method: chart.method.family,
    global: {
      ju: chart.time.ju,
      yinyang: chart.time.yinYang,
      zhifu: chart.global.zhifu,
      zhishi: chart.global.zhishi,
    },
    time: chart.time,
  };
  const variants = [
    baseline,
    ...(chart.calculatedMethodVariants || []),
    ...(chart.externalMethodVariants || []),
  ].map(variantComparable).filter(Boolean);

  const fields = ['ju', 'yinyang', 'juNumber', 'solarTerm', 'zhifu.star', 'zhifu.palace', 'zhishi.gate', 'zhishi.palace'];
  const comparisons = fields.map(field => {
    const values = new Map();
    for (const variant of variants) {
      const value = field.split('.').reduce((current, key) => current?.[key], variant);
      const normalized = value === null || value === undefined ? '' : String(value);
      if (!values.has(normalized)) values.set(normalized, []);
      values.get(normalized).push(variant.label);
    }
    const groups = [...values.entries()]
      .filter(([value]) => value !== '')
      .map(([value, labels]) => ({ value, labels }));
    return {
      field,
      status: groups.length <= 1 ? 'agree' : 'conflict',
      groups,
    };
  });
  const conflicts = comparisons.filter(item => item.status === 'conflict');
  const shortConflictSummary = conflicts.slice(0, 4).map(item => {
    const values = item.groups.map(group => `${group.value}×${group.labels.length}`).join(' / ');
    return `${item.field}=${values}`;
  });
  return {
    schemaVersion: 'fortune-divination.qimen.method-consensus.v1',
    baseline: {
      label: chart.method.label,
      engine: chart.method.source,
      ju: normalizeJuText(chart.time.ju),
    },
    variantCount: variants.length,
    conflictCount: conflicts.length,
    agreementCount: comparisons.length - conflicts.length,
    fields: comparisons,
    shortConflictSummary,
    conflictSummary: conflicts.map(item => `${item.field}: ${item.groups.map(group => `${group.value}(${group.labels.join('/')})`).join(' vs ')}`),
  };
}

function runYinpanChengmingVariant(args) {
  const result = spawnSync(process.execPath, [
    'scripts/qimen-yinpan-chengming-chart.mjs',
    '--solar', args.solar,
    '--hour', String(args.hour),
    '--minute', String(args.minute),
    '--timezone', args.timezone,
  ], { encoding: 'utf8' });

  if (result.status !== 0) {
    return {
      method: 'yinpan-chengming',
      ok: false,
      engine: 'chengming-yinpan-port',
      error: result.stderr || result.stdout || 'chengming yinpan variant failed',
    };
  }

  const chart = JSON.parse(result.stdout);
  return {
    method: 'yinpan-chengming',
    ok: true,
    engine: 'chengming-yinpan-port',
    id: chart.method.id,
    label: chart.method.label,
    global: chart.global,
    palaces: chart.palaces,
    time: chart.time,
    audit: chart.audit,
    raw: chart.raw,
    summary: `${chart.method.label} 已计算；${chart.global?.ju || '局数未标注'}，前一节气 ${chart.time?.prevSolarTerm || '未标注'}。`,
  };
}

function runKinqimenTsVariant(args) {
  const result = spawnSync(process.execPath, [
    'scripts/qimen-kinqimen-ts-chart.mjs',
    '--solar', args.solar,
    '--hour', String(args.hour),
    '--minute', String(args.minute),
    '--timezone', args.timezone,
  ], { encoding: 'utf8' });

  if (result.status !== 0) {
    return {
      method: 'chaibu-kinqimen-ts',
      ok: false,
      engine: 'kinqimen-ts',
      error: result.stderr || result.stdout || 'kinqimen-ts variant failed',
    };
  }

  const chart = JSON.parse(result.stdout);
  return {
    method: 'chaibu-kinqimen-ts',
    ok: true,
    engine: 'kinqimen-ts',
    id: chart.method.id,
    label: chart.method.label,
    global: chart.global,
    palaces: chart.palaces,
    time: chart.time,
    audit: chart.audit,
    raw: chart.raw,
    summary: `${chart.method.label} 已计算；${chart.global?.ju || '局数未标注'}，节气 ${chart.time?.solarTerm || '未标注'}。`,
  };
}

function runQimenDunjiaVariant(args) {
  const result = spawnSync(process.execPath, [
    'scripts/qimen-dunjia-chart.mjs',
    '--solar', args.solar,
    '--hour', String(args.hour),
    '--minute', String(args.minute),
    '--timezone', args.timezone,
  ], { encoding: 'utf8' });

  if (result.status !== 0) {
    return {
      method: 'chaibu-qimen-dunjia',
      ok: false,
      engine: 'qimen-dunjia',
      error: result.stderr || result.stdout || 'qimen-dunjia variant failed',
    };
  }

  const chart = JSON.parse(result.stdout);
  return {
    method: 'chaibu-qimen-dunjia',
    ok: true,
    engine: 'qimen-dunjia',
    id: chart.method.id,
    label: chart.method.label,
    global: chart.global,
    palaces: chart.palaces,
    time: chart.time,
    audit: chart.audit,
    raw: chart.raw,
    summary: `${chart.method.label} 已计算；${chart.global?.ju || '局数未标注'}，节气 ${chart.time?.solarTerm || '未标注'}。`,
  };
}

function run3metaVariant(args) {
  const result = spawnSync(process.execPath, [
    'scripts/qimen-3meta-chart.mjs',
    '--solar', args.solar,
    '--hour', String(args.hour),
    '--minute', String(args.minute),
    '--timezone', args.timezone,
  ], { encoding: 'utf8' });

  if (result.status !== 0) {
    return {
      method: 'shijia-3meta',
      ok: false,
      engine: '3meta',
      error: result.stderr || result.stdout || '3meta variant failed',
    };
  }

  const chart = JSON.parse(result.stdout);
  return {
    method: 'shijia-3meta',
    ok: true,
    engine: '3meta',
    id: chart.method.id,
    label: chart.method.label,
    global: chart.global,
    palaces: chart.palaces,
    time: chart.time,
    audit: chart.audit,
    raw: chart.raw,
    summary: `${chart.method.label} 已计算；${chart.global?.ju || '局数未标注'}，节气 ${chart.time?.solarTerm || '未标注'}。`,
  };
}

function runMingfaVariant(args) {
  const result = spawnSync(process.execPath, [
    'scripts/qimen-mingfa-chart.mjs',
    '--solar', args.solar,
    '--hour', String(args.hour),
    '--minute', String(args.minute),
    '--timezone', args.timezone,
  ], { encoding: 'utf8' });

  if (result.status !== 0) {
    return {
      method: 'feipan-mingfa',
      ok: false,
      engine: 'qimen-mingfa',
      error: result.stderr || result.stdout || 'qimen-mingfa variant failed',
    };
  }

  const chart = JSON.parse(result.stdout);
  return {
    method: 'feipan-mingfa',
    ok: true,
    engine: 'qimen-mingfa',
    id: chart.method.id,
    label: chart.method.label,
    global: chart.global,
    palaces: chart.palaces,
    time: chart.time,
    audit: chart.audit,
    raw: chart.raw,
    summary: `${chart.method.label} 已计算；${chart.time.ju || '局数未标注'}，节气 ${chart.time.solarTerm || '未标注'}。`,
  };
}

function runYhjsVariant(args, type) {
  const result = spawnSync(process.execPath, [
    'scripts/qimen-yhjs-chart.mjs',
    '--solar', args.solar,
    '--hour', String(args.hour),
    '--minute', String(args.minute),
    '--timezone', args.timezone,
    '--type', type,
  ], { encoding: 'utf8' });

  if (result.status !== 0) {
    return {
      method: type,
      ok: false,
      engine: '@yhjs/dunjia',
      error: result.stderr || result.stdout || '@yhjs/dunjia variant failed',
    };
  }

  const chart = JSON.parse(result.stdout);
  return {
    method: type,
    ok: true,
    engine: '@yhjs/dunjia',
    id: chart.method.id,
    label: chart.method.label,
    global: chart.global,
    palaces: chart.palaces,
    time: chart.time,
    audit: chart.audit,
    raw: chart.raw,
    summary: `${chart.method.label} 已计算；${chart.global?.ju || '局数未标注'}，节气 ${chart.global?.solarTerm || '未标注'}。`,
  };
}

function runTaobiVariant(args, method) {
  const result = spawnSync(process.execPath, [
    'scripts/qimen-taobi-chart.mjs',
    '--solar', args.solar,
    '--hour', String(args.hour),
    '--minute', String(args.minute),
    '--timezone', args.timezone,
    '--method', method,
  ], { encoding: 'utf8' });

  if (result.status !== 0) {
    return {
      method,
      ok: false,
      engine: 'taobi',
      error: result.stderr || result.stdout || 'taobi variant failed',
    };
  }

  const chart = JSON.parse(result.stdout);
  return {
    method,
    ok: true,
    engine: 'taobi',
    id: chart.method.id,
    label: chart.method.label,
    global: chart.global,
    palaces: chart.palaces,
    time: chart.time,
    audit: chart.audit,
    raw: chart.raw,
    summary: `${chart.method.label} 已计算；${chart.global?.ju || '局数未标注'}。`,
  };
}

function buildChart(args) {
  const date = makeDate(args);
  const qimen = require('../packages/qimen/src/vendor/qfdk/qimen.js');
  const methodProfile = QIMEN_METHODS[args.qimenMethod] || QIMEN_METHODS.shijia;
  const raw = calculateRaw(qimen, date, args, methodProfile);
  if (raw.error) throw new Error(raw.message || 'qimen calculation failed');

  const palaces = normalizePalaces(raw);
  const strategy = buildStrategy(palaces, raw, args.topic);
  const variantSummaries = args.compareMethods
    ? Object.values(QIMEN_METHODS).map(profile => buildVariantSummary(qimen, date, args, profile))
    : [];
  const externalMethodVariants = buildExternalMethodVariants(args);
  const chart = {
    schemaVersion: 'fortune-divination.qimen.v1',
    system: 'qimen-dunjia',
    method: {
      family: methodProfile.cli,
      plate: 'zhuanpan',
      label: methodProfile.label,
      qfdkMethod: methodProfile.qfdkMethod,
      source: 'qfdk/qimen',
      sourceCommit: 'ce7208db9ab73f10a8d4e81c580d0745df4c5608',
    },
    methodComparison: buildMethodComparison(methodProfile.registryId),
    calculatedMethodVariants: variantSummaries,
    externalMethodVariants,
    question: {
      topic: args.topic,
      purpose: args.purpose,
    },
    time: {
      askedAt: `${args.solar}T${String(args.hour).padStart(2, '0')}:${String(args.minute).padStart(2, '0')}:00`,
      timezone: args.timezone,
      solarTerm: raw.juShu?.jieQiName || '',
      ju: raw.juShu?.fullName || '',
      yinYang: raw.juShu?.type || '',
      siZhu: raw.siZhu,
    },
    global: {
      zhifu: {
        palace: raw.zhiFuGong,
        originalPalace: raw.zhiFuYuanGong,
        star: raw.zhiFuXing,
      },
      zhishi: {
        palace: raw.zhiShiGong,
        gate: raw.zhiShiMen,
      },
      xunkong: {
        branches: raw.kongWangZhi,
        palaces: raw.kongWangGong,
      },
      horse: raw.maStar,
    },
    palaces,
    strategy,
    evidenceNodes: evidenceNodes(palaces),
    counterEvidence: [
      {
        id: 'qimen-method-limited',
        reason: args.includeKinqimen || args.includeMingfa || args.includeTaobi || args.includeYhjs || args.include3meta || args.includeQimenDunjia || args.includeKinqimenTs || args.includeYinpanChengming
          ? '当前已支持 qfdk 同引擎下的时家/日家/月家/年家转盘对照，并可选接入 kinqimen、qimen-mingfa、taobi、@yhjs/dunjia、3meta、qimen-dunjia、kinqimen-ts、chengming-yinpan 多引擎核参。阴盘已接入澄明算法移植，但仍需更多经典盘校验。'
          : '当前默认支持 qfdk 同引擎下的时家/日家/月家/年家转盘对照；传入 --include-kinqimen、--include-mingfa、--include-taobi、--include-yhjs、--include-3meta、--include-qimen-dunjia、--include-kinqimen-ts、--include-yinpan-chengming 可启用兼容引擎核参。',
        impact: '解释报告必须区分“已计算对照”“兼容引擎对照”和“研究注册流派”，不可把 research 状态流派当成已排盘结果。',
      }
    ],
    audit: {
      sourceLibrary: 'qfdk/qimen',
      sourceCommit: 'ce7208db9ab73f10a8d4e81c580d0745df4c5608',
      warnings: [],
    },
    raw,
  };
  return {
    ...chart,
    methodConsensus: buildMethodConsensus(chart),
  };
}

try {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    process.stdout.write(`${usage()}\n`);
  } else {
    const chart = buildChart(args);
    process.stdout.write(`${JSON.stringify(chart, null, 2)}\n`);
  }
} catch (error) {
  process.stdout.write(`${JSON.stringify({ error: 'qimen_chart_error', message: error.message }, null, 2)}\n`);
  process.exitCode = 1;
}
