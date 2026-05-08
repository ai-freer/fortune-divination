#!/usr/bin/env node

import { spawnSync } from 'child_process';

function parseArgs(argv) {
  const args = { system: null, passthrough: [] };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--system') args.system = argv[++index];
    else if (arg === '--help' || arg === '-h') args.help = true;
    else {
      args.passthrough.push(arg);
      if (arg.startsWith('--') && argv[index + 1] && !argv[index + 1].startsWith('--')) {
        args.passthrough.push(argv[++index]);
      }
    }
  }
  return args;
}

function usage() {
  return [
    'Usage:',
    '  node scripts/divination-report.mjs --system liuyao --lines 7,8,7,8,9,6 --date "2026-05-07 12:00" --topic career --question "..."',
    '  node scripts/divination-report.mjs --system qimen --solar 2026-05-07 --hour 12 --topic career',
    '  node scripts/divination-report.mjs --system liuren --solar 2026-05-07 --hour 12 --topic career --question "..."',
  ].join('\n');
}

function runChart(system, passthrough) {
  const script = system === 'liuyao'
    ? 'scripts/liuyao-chart.mjs'
    : system === 'qimen'
      ? 'scripts/qimen-chart.mjs'
      : system === 'liuren'
        ? 'scripts/liuren-chart.mjs'
        : null;
  if (!script) throw new Error('Use --system liuyao, qimen, or liuren');
  const result = spawnSync(process.execPath, [script, ...passthrough], { encoding: 'utf8' });
  if (result.status !== 0) throw new Error(result.stderr || result.stdout || `${system} chart failed`);
  return JSON.parse(result.stdout);
}

function liuyaoReport(chart) {
  const rule = chart.ruleSummary;
  const returning = rule.returningRelations
    .map(item => `${item.lineIndex}爻${item.relation.text}`)
    .join('；') || '无';
  const shiYing = rule.shiYingRelation
    ? `世应五行：${rule.shiYingRelation.element.text}；世应地支：${rule.shiYingRelation.branch.text}`
    : '世应关系未定位';
  const keyEvidence = [
    `本卦 ${chart.hexagrams.primary.name}，变卦 ${chart.hexagrams.changed?.name || '无'}`,
    `结构标签 ${chart.structuralTags?.primaryType || '未标注'}；${chart.structuralTags?.movingPattern || 'unknown'}；空亡爻 ${chart.structuralTags?.emptyLines?.join(',') || '无'}`,
    `世爻 ${chart.relations.shi}，应爻 ${chart.relations.ying}，动爻 ${chart.relations.movingLines.join(',') || '无'}`,
    `用神目标 ${rule.yongshen.target}，候选爻 ${rule.yongshen.candidateLines.join(',') || '无'}`,
    `月建 ${rule.month.branch}${rule.month.relationToYongshen.text}，日辰 ${rule.day.branch}${rule.day.relationToYongshen.text}`,
    shiYing,
    `回头生克：${returning}`,
  ];
  const boundary = '六爻 v1 报告基于结构化规则生成，不输出绝对应期或保证式结论。';
  return {
    schemaVersion: 'fortune-divination.report-card.v1',
    system: chart.system,
    question: chart.question,
    summary: rule.summary,
    keyEvidence,
    chartFacts: {
      primaryHexagram: chart.hexagrams.primary.name,
      changedHexagram: chart.hexagrams.changed?.name || '',
      movingLines: chart.relations.movingLines,
      structuralTags: chart.structuralTags,
    },
    interpretationBasis: keyEvidence,
    counterEvidence: chart.counterEvidence,
    confidenceBreakdown: rule.confidenceBreakdown,
    confidence: rule.confidenceBreakdown,
    boundary,
    realityBoundary: boundary,
  };
}

function roundScore(value) {
  return Number.parseFloat(Number(value).toFixed(2));
}

function qimenConfidenceBreakdown(strategy, consensus) {
  const base = strategy.confidenceBreakdown || { score: 0.5, factors: [] };
  if (!consensus || !Array.isArray(consensus.fields) || consensus.fields.length === 0) return base;
  const consistency = Math.max(0, 1 - (consensus.conflictCount / consensus.fields.length));
  const adjustedScore = Math.min(base.score, 0.45 + consistency * 0.35);
  return {
    score: roundScore(adjustedScore),
    factors: [
      ...base.factors,
      {
        name: '合参一致性',
        score: roundScore(consistency),
        reason: consensus.conflictCount > 0
          ? `多引擎合参存在 ${consensus.conflictCount} 个核心字段冲突，报告需降低断语强度。`
          : '已启用的合参字段未发现核心冲突。',
      },
    ],
  };
}

function qimenReport(chart) {
  const strategy = chart.strategy;
  const activeMethod = (chart.methodComparison || []).find(item => item.active);
  const researchMethods = (chart.methodComparison || [])
    .filter(item => !['implemented', 'implemented_optional'].includes(item.status))
    .map(item => item.label)
    .join('、');
  const calculatedVariants = (chart.calculatedMethodVariants || [])
    .filter(item => item.ok)
    .map(item => `${item.label}: ${item.summary}`)
    .join('；');
  const externalVariants = (chart.externalMethodVariants || [])
    .filter(item => item.ok)
    .map(item => `${item.label}: ${item.summary}`)
    .join('；');
  const failedExternalVariants = (chart.externalMethodVariants || [])
    .filter(item => !item.ok)
    .map(item => `${item.method}: ${item.error}`)
    .join('；');
  const externalVariantSummaries = (chart.externalMethodVariants || []).map(item => {
    if (!item.ok) return item;
    return {
      method: item.method,
      ok: true,
      engine: item.engine,
      id: item.id,
      label: item.label,
      global: item.global,
      palaces: item.palaces,
      audit: item.audit,
      summary: item.summary,
    };
  });
  const consensusEvidence = chart.methodConsensus
    ? `合参差异：${chart.methodConsensus.conflictCount} 个冲突字段；${chart.methodConsensus.shortConflictSummary?.join('；') || '核心字段一致'}`
    : '合参差异：未生成';
  const keyEvidence = [
    `局数 ${chart.time.ju}，节气 ${chart.time.solarTerm}`,
    `值符 ${chart.global.zhifu.star} 落 ${chart.global.zhifu.palace} 宫，值使 ${chart.global.zhishi.gate} 落 ${chart.global.zhishi.palace} 宫`,
    `优先宫位 ${strategy.bestPalaces.map(item => `${item.direction}${item.palaceName}(${item.score})`).join('、')}`,
    `谨慎宫位 ${strategy.avoidPalaces.map(item => `${item.direction}${item.palaceName}(${item.score})`).join('、')}`,
    calculatedVariants ? `已计算盘法对照：${calculatedVariants}` : '未启用已计算盘法对照',
    externalVariants ? `兼容引擎经典流派对照：${externalVariants}` : '未启用兼容引擎经典流派对照',
    consensusEvidence,
    failedExternalVariants ? `兼容引擎失败项：${failedExternalVariants}` : '兼容引擎失败项：无',
    `当前启用流派 ${activeMethod?.label || chart.method.label || '时家转盘'}；待合参经典流派：${researchMethods || '无'}`,
  ];
  const confidenceBreakdown = qimenConfidenceBreakdown(strategy, chart.methodConsensus);
  return {
    schemaVersion: 'fortune-divination.report-card.v1',
    system: chart.system,
    question: chart.question,
    summary: strategy.summary,
    keyEvidence,
    chartFacts: {
      ju: chart.time.ju,
      solarTerm: chart.time.solarTerm,
      zhifu: chart.global.zhifu,
      zhishi: chart.global.zhishi,
      method: chart.method,
    },
    interpretationBasis: keyEvidence,
    methodComparison: chart.methodComparison,
    methodConsensus: chart.methodConsensus,
    calculatedMethodVariants: chart.calculatedMethodVariants,
    externalMethodVariants: externalVariantSummaries,
    counterEvidence: chart.counterEvidence,
    confidenceBreakdown,
    confidence: confidenceBreakdown,
    boundary: strategy.boundary,
    realityBoundary: strategy.boundary,
  };
}

function liurenReport(chart) {
  const pattern = chart.chart.patterns[0] || {};
  const transmissions = chart.chart.threeTransmissions
    .map(item => `${item.name}${item.branch}${item.heavenGeneral}(${item.sixRelation || '未标'})`)
    .join('；');
  const lessons = chart.chart.fourLessons
    .map(item => `${item.name}${item.pair.raw}${item.heavenGeneral}`)
    .join('；');
  const plateFocus = chart.chart.heavenEarthPlate.cells
    .slice(0, 4)
    .map(item => `${item.earthBranch}:${item.skyBranch}/${item.heavenGeneral}`)
    .join('、');
  const keyEvidence = [
    `课式 ${pattern.category || '未标'}，格局 ${pattern.name || '未标'}`,
    `三传：${transmissions}`,
    `四课：${lessons}`,
    `天地盘摘录：${plateFocus}`,
    `日马 ${chart.chart.dayHorse || '未标'}，昼夜 ${chart.time.dayNight}`,
    `历法输入：节气 ${chart.time.solarTerm}，农历月 ${chart.time.lunarMonth}，日干支 ${chart.time.dayGanzhi}，时干支 ${chart.time.hourGanzhi}`,
    `贵人口径：${chart.method.guirenRuleLabel}`,
    `贵人口径合参：${chart.guirenComparison?.summary || '未生成'}`,
    `规则核参：${chart.ruleConsensus?.summary || '未生成'}`,
    chart.time.inputMode === 'resolved-classic-case'
      ? `外部盘例：${chart.time.sourceCase}；本地来源 ${chart.time.sourceId || '未标'}`
      : `起课时间：${chart.time.solar} ${chart.time.hour}:${String(chart.time.minute).padStart(2, '0')} ${chart.time.timezone}`,
  ];
  const boundary = '大六壬 Phase 2 报告基于结构化课传证据生成；月将、贵人、子时跨日等口径会显式列入反证边界。';
  return {
    schemaVersion: 'fortune-divination.report-card.v1',
    system: chart.system,
    question: chart.question,
    summary: `大六壬 ${chart.time.dayGanzhi}日${chart.time.hourGanzhi}时，${pattern.category || '未标课类'}-${pattern.name || '未标格局'}；初传${chart.chart.threeTransmissions[0]?.branch || '未定'}。`,
    keyEvidence,
    chartFacts: {
      pattern,
      threeTransmissions: chart.chart.threeTransmissions,
      fourLessons: chart.chart.fourLessons,
      dayHorse: chart.chart.dayHorse,
      time: chart.time,
    },
    interpretationBasis: keyEvidence,
    counterEvidence: chart.counterEvidence,
    ruleConsensus: chart.ruleConsensus,
    guirenComparison: chart.guirenComparison,
    confidenceBreakdown: chart.confidenceBreakdown,
    confidence: chart.confidenceBreakdown,
    boundary,
    realityBoundary: boundary,
  };
}

try {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    process.stdout.write(`${usage()}\n`);
  } else {
    const chart = runChart(args.system, args.passthrough);
    const report = args.system === 'liuyao'
      ? liuyaoReport(chart)
      : args.system === 'qimen'
        ? qimenReport(chart)
        : liurenReport(chart);
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  }
} catch (error) {
  process.stdout.write(`${JSON.stringify({ error: 'divination_report_error', message: error.message }, null, 2)}\n`);
  process.exitCode = 1;
}
