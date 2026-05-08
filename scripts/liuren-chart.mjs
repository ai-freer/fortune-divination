#!/usr/bin/env node

import { spawnSync } from 'child_process';
import { createRequire } from 'module';
import { computeFullPan } from 'daliuren-lib/dist/src/index.js';
import { solarTermBoundaryInfo } from '../packages/calendar/src/solar-term-boundary.mjs';

const require = createRequire(import.meta.url);
const { Solar } = require('lunar-javascript');

const DEFAULT_TIMEZONE = 'Asia/Shanghai';
const DAY_BRANCHES = new Set(['卯', '辰', '巳', '午', '未', '申']);
const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const GUIREN_RULES = {
  classic: {
    num: 1,
    label: '日贵人口诀分干',
    note: 'kinliuren option 1; source comment maps 甲昼未夜丑、戊庚昼丑夜未等。',
  },
  grouped: {
    num: 0,
    label: '日贵人合并分组',
    note: 'kinliuren option 0; 甲戊庚、乙己等合并分组。',
  },
};
const MONTH_GENERAL_TO_JIEQI = {
  亥: '雨水',
  戌: '春分',
  酉: '穀雨',
  申: '小滿',
  未: '夏至',
  午: '大暑',
  巳: '處暑',
  辰: '秋分',
  卯: '霜降',
  寅: '小雪',
  丑: '冬至',
  子: '大寒',
};
const JIEQI_TO_MONTH_GENERAL = Object.fromEntries(Object.entries(MONTH_GENERAL_TO_JIEQI).map(([key, value]) => [value, key]));
const SOLAR_TERM_TO_MONTH_GENERAL = {
  雨水: '亥',
  驚蟄: '亥',
  春分: '戌',
  清明: '戌',
  穀雨: '酉',
  立夏: '酉',
  小滿: '申',
  芒種: '申',
  夏至: '未',
  小暑: '未',
  大暑: '午',
  立秋: '午',
  處暑: '巳',
  白露: '巳',
  秋分: '辰',
  寒露: '辰',
  霜降: '卯',
  立冬: '卯',
  小雪: '寅',
  大雪: '寅',
  冬至: '丑',
  小寒: '丑',
  大寒: '子',
  立春: '子',
};
const JIEQI_ALIASES = {
  惊蛰: '驚蟄',
  谷雨: '穀雨',
  小满: '小滿',
  处暑: '處暑',
};
const RULE_FAMILY_ALIASES = [
  ['賊尅', ['賊尅', '贼克', '重审', '重審', '元首']],
  ['比用', ['比用', '知一']],
  ['涉害', ['涉害']],
  ['遙尅', ['遙尅', '遥克', '蒿矢', '彈射', '弹射']],
  ['昴星', ['昴星', '昂星', '虎視', '虎视']],
  ['別責', ['別責', '别责']],
  ['八專', ['八專', '八专']],
  ['伏吟', ['伏吟']],
  ['返吟', ['返吟', '反吟']],
];

function parseArgs(argv) {
  const args = {
    minute: 0,
    timezone: DEFAULT_TIMEZONE,
    topic: 'general',
    guirenRule: 'classic',
    compareGuirenRules: true,
    monthGeneralRule: 'prev-jie',
    dayBoundary: 'lunar-default',
  };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--help' || arg === '-h') args.help = true;
    else if (arg === '--solar') args.solar = argv[++index];
    else if (arg === '--hour') args.hour = Number.parseInt(argv[++index], 10);
    else if (arg === '--minute') args.minute = Number.parseInt(argv[++index], 10);
    else if (arg === '--timezone') args.timezone = argv[++index];
    else if (arg === '--topic') args.topic = argv[++index];
    else if (arg === '--question') args.question = argv[++index];
    else if (arg === '--guiren-rule') args.guirenRule = argv[++index];
    else if (arg === '--compare-guiren-rules') args.compareGuirenRules = true;
    else if (arg === '--no-compare-guiren-rules') args.compareGuirenRules = false;
    else if (arg === '--month-general-rule') args.monthGeneralRule = argv[++index];
    else if (arg === '--day-boundary') args.dayBoundary = argv[++index];
    else if (arg === '--jieqi') args.jieqi = argv[++index];
    else if (arg === '--cmonth') args.cmonth = argv[++index];
    else if (arg === '--month-general') args.monthGeneral = argv[++index];
    else if (arg === '--day-ganzhi') args.dayGanzhi = argv[++index];
    else if (arg === '--hour-ganzhi') args.hourGanzhi = argv[++index];
    else if (arg === '--hour-branch') args.hourBranch = argv[++index];
    else if (arg === '--source-id') args.sourceId = argv[++index];
    else if (arg === '--source-card') args.sourceCard = argv[++index];
    else if (arg === '--source-case') args.sourceCase = argv[++index];
    else if (arg === '--source-url') args.sourceUrl = argv[++index];
    else throw new Error(`Unknown argument: ${arg}`);
  }
  return args;
}

function usage() {
  return [
    'Usage:',
    '  node scripts/liuren-chart.mjs --solar 2026-05-07 --hour 12 --minute 0 --timezone Asia/Shanghai --topic career --question "..."',
    '  node scripts/liuren-chart.mjs --month-general 子 --day-ganzhi 丙戌 --hour-branch 酉 --source-id xuanlin-nine-methods --source-case "..."',
    '',
    'Options:',
    '  --guiren-rule classic|grouped',
    '  --compare-guiren-rules / --no-compare-guiren-rules',
    '  --month-general-rule prev-jie|prev-qi|canonical-qi',
    '  --day-boundary lunar-default|late-zi-next-day',
    '  --jieqi <节气> --cmonth <农历月> --day-ganzhi <干支> --hour-ganzhi <干支>',
    '  --month-general <子..亥> can derive a canonical jieqi for external classic cases.',
    '  --source-id and --source-card point to local self-contained reference notes.',
  ].join('\n');
}

function parseSolarDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) throw new Error('Use --solar YYYY-MM-DD');
  const [year, month, day] = date.split('-').map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));
  if (utc.getUTCFullYear() !== year || utc.getUTCMonth() !== month - 1 || utc.getUTCDate() !== day) {
    throw new Error('Invalid solar date');
  }
  return { year, month, day };
}

function validateTime(args) {
  if (!args.dayGanzhi && (!Number.isInteger(args.hour) || args.hour < 0 || args.hour > 23)) throw new Error('Use --hour 0-23');
  if (!Number.isInteger(args.minute) || args.minute < 0 || args.minute > 59) throw new Error('Use --minute 0-59');
  if (!GUIREN_RULES[args.guirenRule]) throw new Error('Use --guiren-rule classic or grouped');
  if (!['prev-jie', 'prev-qi', 'canonical-qi'].includes(args.monthGeneralRule)) {
    throw new Error('Use --month-general-rule prev-jie, prev-qi, or canonical-qi');
  }
  if (!['lunar-default', 'late-zi-next-day'].includes(args.dayBoundary)) throw new Error('Use --day-boundary lunar-default or late-zi-next-day');
}

function solarTermSnapshot(jieQi) {
  if (!jieQi) return null;
  return {
    name: jieQi.getName(),
    solar: jieQi.getSolar().toYmdHms(),
    isJie: jieQi.isJie(),
    isQi: jieQi.isQi(),
  };
}

function normalizeJieqi(value) {
  return JIEQI_ALIASES[value] || value;
}

function familyOf(text) {
  const value = String(text || '');
  const match = RULE_FAMILY_ALIASES.find(([, aliases]) => aliases.some(alias => value.includes(alias)));
  return match?.[0] || value;
}

function monthGeneralFromSolarTerm(solarTerm) {
  const normalized = normalizeJieqi(solarTerm);
  return JIEQI_TO_MONTH_GENERAL[normalized] || SOLAR_TERM_TO_MONTH_GENERAL[normalized] || '';
}

function deriveHourGanzhi(dayGanzhi, hourBranch) {
  if (!/^[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]$/.test(dayGanzhi || '')) {
    throw new Error('Use --day-ganzhi like 丙戌');
  }
  if (!BRANCHES.includes(hourBranch)) throw new Error('Use --hour-branch 子..亥');
  const dayStem = dayGanzhi.slice(0, 1);
  const startStemByDayStem = {
    甲: '甲',
    己: '甲',
    乙: '丙',
    庚: '丙',
    丙: '戊',
    辛: '戊',
    丁: '庚',
    壬: '庚',
    戊: '壬',
    癸: '壬',
  };
  const startIndex = STEMS.indexOf(startStemByDayStem[dayStem]);
  const branchIndex = BRANCHES.indexOf(hourBranch);
  return `${STEMS[(startIndex + branchIndex) % STEMS.length]}${hourBranch}`;
}

function resolveDirectCalendar(args) {
  validateTime(args);
  const inferredJieqi = args.monthGeneral ? MONTH_GENERAL_TO_JIEQI[args.monthGeneral] : null;
  if (args.monthGeneral && !inferredJieqi) throw new Error('Use --month-general 子..亥');
  const solarTerm = normalizeJieqi(args.jieqi || inferredJieqi || '');
  if (!solarTerm) throw new Error('Direct Liuren mode requires --jieqi or --month-general');
  const hourGanzhi = args.hourGanzhi || deriveHourGanzhi(args.dayGanzhi, args.hourBranch);
  const hourBranch = hourGanzhi.slice(1);
  return {
    inputMode: 'resolved-classic-case',
    sourceId: args.sourceId || '',
    sourceCard: args.sourceCard || '',
    sourceCase: args.sourceCase || '',
    sourceUrl: args.sourceUrl || '',
    askedAt: '',
    timezone: args.timezone,
    solar: '',
    hour: null,
    minute: args.minute,
    lunarMonth: args.cmonth || '未指定',
    solarTerm,
    solarTermRule: args.monthGeneral ? 'month-general-to-canonical-qi' : 'direct-jieqi',
    monthGeneral: args.monthGeneral || '',
    dayGanzhi: args.dayGanzhi,
    hourGanzhi,
    dayNight: DAY_BRANCHES.has(hourBranch) ? '昼' : '夜',
    hourBranch,
    prevJie: null,
    nextJie: null,
    prevQi: null,
    nextQi: null,
    boundary: {
      checked: false,
      thresholdMinutes: 30,
      near: false,
      nearest: null,
      note: '外部盘例直输模式未进行公历节气边界检查。',
    },
    dayBoundaryRule: 'explicit-day-ganzhi',
  };
}

function resolveDayGanzhi(lunar, args) {
  if (args.dayBoundary === 'late-zi-next-day') {
    return typeof lunar.getDayInGanZhiExact === 'function' ? lunar.getDayInGanZhiExact() : lunar.getDayInGanZhi();
  }
  return lunar.getDayInGanZhi();
}

function resolveSolarTermByMonthGeneralRule(args, lunar, prevJie, prevQi) {
  const prevJieName = solarTermSnapshot(prevJie)?.name || lunar.getJieQi() || '';
  const prevQiName = solarTermSnapshot(prevQi)?.name || prevJieName;
  if (args.monthGeneralRule === 'prev-qi') {
    const normalizedPrevQi = normalizeJieqi(prevQiName);
    return {
      solarTerm: normalizedPrevQi,
      solarTermRule: 'prev-qi-by-lunar-javascript',
      monthGeneral: monthGeneralFromSolarTerm(normalizedPrevQi),
    };
  }
  if (args.monthGeneralRule === 'canonical-qi') {
    const monthGeneral = monthGeneralFromSolarTerm(prevQiName || prevJieName);
    return {
      solarTerm: MONTH_GENERAL_TO_JIEQI[monthGeneral] || prevQiName,
      solarTermRule: 'canonical-qi-from-month-general',
      monthGeneral,
    };
  }
  return {
    solarTerm: prevJieName,
    solarTermRule: 'prev-jie-by-lunar-javascript',
    monthGeneral: monthGeneralFromSolarTerm(prevJieName),
  };
}

function resolveCalendar(args) {
  if (args.dayGanzhi || args.monthGeneral || args.jieqi || args.hourGanzhi || args.hourBranch) {
    return resolveDirectCalendar(args);
  }
  validateTime(args);
  const { year, month, day } = parseSolarDate(args.solar);
  process.env.TZ = args.timezone;
  const solar = Solar.fromYmdHms(year, month, day, args.hour, args.minute, 0);
  const lunar = solar.getLunar();
  const prevJie = lunar.getPrevJie(false);
  const nextJie = lunar.getNextJie(false);
  const prevQi = lunar.getPrevQi(false);
  const nextQi = lunar.getNextQi(false);
  const hourGanzhi = lunar.getTimeInGanZhi();
  const dayGanzhi = resolveDayGanzhi(lunar, args);
  const hourBranch = hourGanzhi.slice(1);
  const solarTermInput = resolveSolarTermByMonthGeneralRule(args, lunar, prevJie, prevQi);
  return {
    inputMode: 'solar-datetime',
    sourceId: args.sourceId || '',
    sourceCard: args.sourceCard || '',
    sourceCase: args.sourceCase || '',
    sourceUrl: args.sourceUrl || '',
    askedAt: `${args.solar}T${String(args.hour).padStart(2, '0')}:${String(args.minute).padStart(2, '0')}:00`,
    timezone: args.timezone,
    solar: args.solar,
    hour: args.hour,
    minute: args.minute,
    lunarMonth: lunar.getMonthInChinese(),
    solarTerm: solarTermInput.solarTerm,
    solarTermRule: solarTermInput.solarTermRule,
    monthGeneral: solarTermInput.monthGeneral,
    dayGanzhi,
    hourGanzhi,
    dayNight: DAY_BRANCHES.has(hourBranch) ? '昼' : '夜',
    hourBranch,
    prevJie: solarTermSnapshot(prevJie),
    nextJie: solarTermSnapshot(nextJie),
    prevQi: solarTermSnapshot(prevQi),
    nextQi: solarTermSnapshot(nextQi),
    boundary: solarTermBoundaryInfo(args.solar, args.hour, args.minute, 30),
    dayBoundaryRule: args.dayBoundary,
  };
}

function runPythonAdapter(calendar, args, guirenRule = args.guirenRule) {
  const python = process.env.PYTHON || 'python3';
  const guiren = GUIREN_RULES[guirenRule];
  const result = spawnSync(python, [
    'scripts/liuren-chart.py',
    '--jieqi', calendar.solarTerm,
    '--cmonth', calendar.lunarMonth,
    '--day-ganzhi', calendar.dayGanzhi,
    '--hour-ganzhi', calendar.hourGanzhi,
    '--guiren-num', String(guiren.num),
  ], { encoding: 'utf8' });
  if (result.status !== 0) throw new Error(result.stderr || result.stdout || 'liuren python adapter failed');
  return JSON.parse(result.stdout);
}

function summarizeGuirenVariant(ruleKey, adapter) {
  const chart = adapter.chart;
  return {
    rule: ruleKey,
    label: GUIREN_RULES[ruleKey].label,
    source: 'kinliuren',
    sourceVersion: adapter.sourceVersion,
    patterns: chart.patterns,
    threeTransmissions: chart.threeTransmissions.map(item => ({
      stage: item.stage,
      branch: item.branch,
      heavenGeneral: item.heavenGeneral,
      sixRelation: item.sixRelation || '',
    })),
    fourLessons: chart.fourLessons.map(item => ({
      stage: item.stage,
      pair: item.pair.raw,
      heavenGeneral: item.heavenGeneral,
    })),
    heavenEarthPlate: chart.heavenEarthPlate.cells.map(item => ({
      earthBranch: item.earthBranch,
      skyBranch: item.skyBranch,
      heavenGeneral: item.heavenGeneral,
    })),
  };
}

function compareField(field, classicValue, groupedValue) {
  return {
    field,
    classic: classicValue,
    grouped: groupedValue,
    match: JSON.stringify(classicValue) === JSON.stringify(groupedValue),
  };
}

function buildGuirenComparison(calendar, args, adaptersByRule) {
  const classicAdapter = adaptersByRule.classic || runPythonAdapter(calendar, args, 'classic');
  const groupedAdapter = adaptersByRule.grouped || runPythonAdapter(calendar, args, 'grouped');
  const classic = summarizeGuirenVariant('classic', classicAdapter);
  const grouped = summarizeGuirenVariant('grouped', groupedAdapter);
  const checkedFields = [
    compareField(
      'threeTransmissions.branches',
      classic.threeTransmissions.map(item => item.branch),
      grouped.threeTransmissions.map(item => item.branch),
    ),
    compareField(
      'threeTransmissions.heavenGenerals',
      classic.threeTransmissions.map(item => item.heavenGeneral),
      grouped.threeTransmissions.map(item => item.heavenGeneral),
    ),
    compareField(
      'fourLessons.heavenGenerals',
      classic.fourLessons.map(item => item.heavenGeneral),
      grouped.fourLessons.map(item => item.heavenGeneral),
    ),
    compareField(
      'heavenEarthPlate.heavenGenerals',
      classic.heavenEarthPlate.map(item => item.heavenGeneral),
      grouped.heavenEarthPlate.map(item => item.heavenGeneral),
    ),
  ];
  const conflicts = checkedFields
    .filter(item => !item.match)
    .map(item => ({ field: item.field, classic: item.classic, grouped: item.grouped }));
  return {
    schemaVersion: 'fortune-divination.liuren.guiren-comparison.v1',
    ok: conflicts.length === 0,
    activeRule: args.guirenRule,
    input: {
      dayGanzhi: calendar.dayGanzhi,
      hourGanzhi: calendar.hourGanzhi,
      dayNight: calendar.dayNight,
    },
    variants: [classic, grouped],
    checkedFields,
    conflicts,
    summary: conflicts.length === 0
      ? 'classic 与 grouped 贵人口径在三传、四课天将和天地盘天将上未见差异。'
      : `classic 与 grouped 贵人口径存在 ${conflicts.length} 个天将/传课字段差异，报告需显式降低绝对断语。`,
  };
}

function buildEvidenceNodes(chart) {
  const nodes = [];
  for (const item of chart.threeTransmissions) {
    nodes.push({
      system: 'da-liu-ren',
      layer: 'threeTransmissions',
      stage: item.stage,
      fieldPath: `$.chart.threeTransmissions[${nodes.length}]`,
      text: `${item.name}${item.branch}${item.heavenGeneral}，六亲${item.sixRelation}，旬空${item.void}`,
    });
  }
  for (const [index, item] of chart.fourLessons.entries()) {
    nodes.push({
      system: 'da-liu-ren',
      layer: 'fourLessons',
      stage: item.stage,
      fieldPath: `$.chart.fourLessons[${index}]`,
      text: `${item.name}${item.pair.raw}，天将${item.heavenGeneral}`,
    });
  }
  for (const cell of chart.heavenEarthPlate.cells) {
    nodes.push({
      system: 'da-liu-ren',
      layer: 'heavenEarthPlate',
      index: cell.index,
      fieldPath: `$.chart.heavenEarthPlate.cells[${cell.index - 1}]`,
      text: `${cell.earthBranch}地临${cell.skyBranch}天，将${cell.heavenGeneral}`,
    });
  }
  return nodes;
}

function buildRuleConsensus(calendar, chart) {
  const monthGeneral = calendar.monthGeneral || monthGeneralFromSolarTerm(calendar.solarTerm);
  const dayGanzhi = calendar.dayGanzhi;
  const hourBranch = calendar.hourBranch;
  if (!monthGeneral || !dayGanzhi || !hourBranch) {
    return {
      schemaVersion: 'fortune-divination.liuren.rule-consensus.v1',
      ok: false,
      engine: 'daliuren-lib',
      sourceVersion: '0.2.1',
      checkedFields: [],
      conflicts: [{ field: 'input', message: 'monthGeneral/dayGanzhi/hourBranch are required' }],
      summary: '规则核参未执行：输入不足。',
    };
  }

  try {
    const external = computeFullPan({ dayGanzhi, shiZhi: hourBranch, yueJiang: monthGeneral });
    const primaryPattern = chart.patterns[0] || {};
    const primaryFamily = familyOf(`${primaryPattern.category}${primaryPattern.name}`);
    const externalFamily = familyOf(external.siKeSanZhuan?.kind || '');
    const primaryTransmissions = chart.threeTransmissions.map(item => item.branch);
    const externalTransmissions = external.siKeSanZhuan?.sanZhuan || [];
    const primaryLessons = chart.fourLessons.map(item => ({ up: item.pair.upper, down: item.pair.lower }));
    const externalLessons = external.siKePairs || [];
    const checkedFields = [
      {
        field: 'patternFamily',
        primary: primaryFamily,
        external: externalFamily,
        match: primaryFamily === externalFamily,
      },
      {
        field: 'threeTransmissions',
        primary: primaryTransmissions,
        external: externalTransmissions,
        match: JSON.stringify(primaryTransmissions) === JSON.stringify(externalTransmissions),
      },
      {
        field: 'fourLessons',
        primary: primaryLessons,
        external: externalLessons,
        match: JSON.stringify(primaryLessons) === JSON.stringify(externalLessons),
      },
    ];
    const conflicts = checkedFields
      .filter(item => !item.match)
      .map(item => ({ field: item.field, primary: item.primary, external: item.external }));
    return {
      schemaVersion: 'fortune-divination.liuren.rule-consensus.v1',
      ok: conflicts.length === 0,
      engine: 'daliuren-lib',
      sourceVersion: '0.2.1',
      input: { monthGeneral, dayGanzhi, hourBranch },
      checkedFields,
      conflicts,
      summary: conflicts.length === 0
        ? 'kinliuren 与 daliuren-lib 在课体族、三传、四课上核参一致。'
        : `kinliuren 与 daliuren-lib 存在 ${conflicts.length} 个规则核参差异。`,
      raw: external,
    };
  } catch (error) {
    return {
      schemaVersion: 'fortune-divination.liuren.rule-consensus.v1',
      ok: false,
      engine: 'daliuren-lib',
      sourceVersion: '0.2.1',
      checkedFields: [],
      conflicts: [{ field: 'engine', message: error.message }],
      summary: `规则核参失败：${error.message}`,
    };
  }
}

function buildConfidence(calendar, chart, guirenComparison = null) {
  const unresolvedPenalty = calendar.boundary.near ? 0.08 : 0;
  const directInputPenalty = calendar.inputMode === 'resolved-classic-case' ? 0.04 : 0;
  const guirenPenalty = guirenComparison && !guirenComparison.ok ? 0.06 : 0;
  const hasTransmissions = chart.threeTransmissions.every(item => item.branch && item.heavenGeneral);
  const score = Math.max(0.1, Number((0.68 - unresolvedPenalty - directInputPenalty - guirenPenalty - (hasTransmissions ? 0 : 0.18)).toFixed(2)));
  return {
    score,
    factors: [
      {
        name: '历法输入',
        score: calendar.inputMode === 'resolved-classic-case' ? 0.76 : calendar.boundary.near ? 0.72 : 0.86,
        reason: calendar.inputMode === 'resolved-classic-case'
          ? '外部盘例采用已给出的月将、日干支和时支，时干由五鼠遁确定性推导。'
          : calendar.boundary.near ? '起课时间接近节气边界，月将/节气需复核。' : '节气、日干支、时干支由 lunar-javascript 确定性计算。',
      },
      {
        name: '课传完整度',
        score: hasTransmissions ? 0.82 : 0.45,
        reason: hasTransmissions ? '三传、四课、天地盘均由 kinliuren 返回并标准化。' : '三传或天将存在缺项。',
      },
      {
        name: '口径透明度',
        score: guirenComparison && !guirenComparison.ok ? 0.54 : 0.72,
        reason: guirenComparison
          ? guirenComparison.summary
          : '贵人分法、月将换将、子时跨日仍作为显式口径记录，暂不输出绝对断语。',
      },
    ],
  };
}

function buildChart(args) {
  const calendar = resolveCalendar(args);
  const adapter = runPythonAdapter(calendar, args);
  const guiren = GUIREN_RULES[args.guirenRule];
  const chart = adapter.chart;
  const ruleConsensus = buildRuleConsensus(calendar, chart);
  const guirenComparison = args.compareGuirenRules
    ? buildGuirenComparison(calendar, args, { [args.guirenRule]: adapter })
    : null;
  const unresolvedRules = [
    calendar.inputMode === 'resolved-classic-case'
      ? '外部盘例直输模式使用来源给出的月将/日干支/时支；若来源未给完整公历时间，不进行节气边界复算。'
      : '月将当前采用 lunar-javascript prevJie 输入 kinliuren；可用 --month-general 录入外部盘例月将进行核参。',
    '子时跨日当前默认沿用 lunar-javascript dayGanzhi；外部盘例可用 --day-ganzhi 显式指定。',
    args.compareGuirenRules
      ? '已默认输出 classic/grouped 贵人口径合参；若天将字段冲突，报告必须列入反证边界。'
      : '贵人口径合参已关闭；可用 --compare-guiren-rules 同时输出 classic/grouped 对照。',
  ];
  const counterEvidence = [
    {
      type: 'method_scope',
      text: '本输出是大六壬结构化排盘，不直接给出健康、法律、财务等保证式结论。',
    },
    {
      type: 'unresolved_rule',
      text: unresolvedRules[0],
    },
    {
      type: 'unresolved_rule',
      text: unresolvedRules[1],
    },
  ];
  return {
    schemaVersion: 'fortune-divination.liuren.v1',
    system: 'da-liu-ren',
    question: {
      text: args.question || '',
      topic: args.topic,
    },
    method: {
      source: 'kinliuren',
      sourceVersion: adapter.sourceVersion,
      guirenRule: args.guirenRule,
      guirenRuleLabel: guiren.label,
      guirenRuleNote: guiren.note,
      compareGuirenRules: args.compareGuirenRules,
      monthGeneralRule: calendar.inputMode === 'resolved-classic-case' ? 'month-general-direct' : args.monthGeneralRule,
      solarTermRule: calendar.solarTermRule,
      dayBoundaryRule: calendar.dayBoundaryRule,
    },
    time: calendar,
    chart,
    ruleConsensus,
    guirenComparison,
    evidenceNodes: buildEvidenceNodes(chart),
    counterEvidence,
    confidenceBreakdown: buildConfidence(calendar, chart, guirenComparison),
    audit: {
      sourceLibrary: 'kinliuren',
      sourceVersion: adapter.sourceVersion,
      license: 'MIT',
      unresolvedRules,
      warnings: calendar.boundary.near ? [calendar.boundary.note] : [],
    },
    raw: adapter.raw,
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
  process.stdout.write(`${JSON.stringify({ error: 'liuren_chart_error', message: error.message }, null, 2)}\n`);
  process.exitCode = 1;
}
