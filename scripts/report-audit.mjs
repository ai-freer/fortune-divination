#!/usr/bin/env node

import { readFileSync } from 'fs';

const VALID_SYSTEMS = new Set(['liuyao-najia', 'qimen-dunjia', 'da-liu-ren']);
const VALID_QIMEN_STATUSES = new Set(['implemented', 'implemented_optional', 'research', 'blocked']);

function parseArgs(argv) {
  const args = {};
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--file') args.file = argv[++index];
    else if (arg === '--help' || arg === '-h') args.help = true;
    else throw new Error(`Unknown argument: ${arg}`);
  }
  return args;
}

function usage() {
  return 'Usage: node scripts/report-audit.mjs --file reports/report-card.json';
}

function assertField(condition, path, message, errors) {
  if (!condition) errors.push({ path, message });
}

function includesBadToken(value) {
  return JSON.stringify(value).match(/\b(undefined|NaN|Infinity)\b/);
}

function auditReport(report) {
  const errors = [];
  const warnings = [];

  assertField(report.schemaVersion === 'fortune-divination.report-card.v1', '$.schemaVersion', 'invalid report schema version', errors);
  assertField(VALID_SYSTEMS.has(report.system), '$.system', 'unsupported system', errors);
  assertField(typeof report.summary === 'string' && report.summary.length > 0, '$.summary', 'summary is required', errors);
  assertField(Array.isArray(report.keyEvidence) && report.keyEvidence.length >= 5, '$.keyEvidence', 'at least five key evidence items are required', errors);
  assertField(Array.isArray(report.counterEvidence), '$.counterEvidence', 'counterEvidence array is required', errors);
  assertField(typeof report.boundary === 'string' && report.boundary.length > 0, '$.boundary', 'boundary is required', errors);
  assertField(report.confidenceBreakdown && typeof report.confidenceBreakdown === 'object', '$.confidenceBreakdown', 'confidence breakdown is required', errors);
  assertField(report.chartFacts && typeof report.chartFacts === 'object', '$.chartFacts', 'unified chartFacts are required', errors);
  assertField(Array.isArray(report.interpretationBasis) && report.interpretationBasis.length >= 3, '$.interpretationBasis', 'unified interpretationBasis is required', errors);
  assertField(report.confidence && typeof report.confidence === 'object', '$.confidence', 'unified confidence is required', errors);
  assertField(typeof report.realityBoundary === 'string' && report.realityBoundary.length > 0, '$.realityBoundary', 'unified realityBoundary is required', errors);

  const score = report.confidenceBreakdown?.score;
  assertField(Number.isFinite(score) && score >= 0 && score <= 1, '$.confidenceBreakdown.score', 'confidence score must be 0..1', errors);
  assertField(Array.isArray(report.confidenceBreakdown?.factors) && report.confidenceBreakdown.factors.length > 0, '$.confidenceBreakdown.factors', 'confidence factors are required', errors);

  if (includesBadToken(report)) {
    errors.push({ path: '$', message: 'report contains undefined/NaN/Infinity token' });
  }

  if (report.system === 'qimen-dunjia') {
    const methods = report.methodComparison || [];
    assertField(Array.isArray(methods) && methods.length > 0, '$.methodComparison', 'qimen method comparison is required', errors);
    assertField(report.methodConsensus && typeof report.methodConsensus === 'object', '$.methodConsensus', 'qimen method consensus is required', errors);
    assertField(Number.isInteger(report.methodConsensus?.variantCount) && report.methodConsensus.variantCount >= 1, '$.methodConsensus.variantCount', 'qimen consensus variant count is required', errors);
    assertField(Array.isArray(report.methodConsensus?.fields) && report.methodConsensus.fields.length > 0, '$.methodConsensus.fields', 'qimen consensus fields are required', errors);
    assertField(methods.filter(item => item.active).length === 1, '$.methodComparison', 'exactly one qimen method must be active', errors);
    for (const [index, method] of methods.entries()) {
      assertField(VALID_QIMEN_STATUSES.has(method.status), `$.methodComparison[${index}].status`, 'invalid qimen method status', errors);
      assertField(method.id && method.label && method.engine, `$.methodComparison[${index}]`, 'qimen method id/label/engine are required', errors);
    }

    for (const [index, variant] of (report.externalMethodVariants || []).entries()) {
      assertField(!Object.hasOwn(variant, 'raw'), `$.externalMethodVariants[${index}].raw`, 'report must not expose raw compat payloads', errors);
      if (variant.ok) {
        assertField(variant.global && typeof variant.global === 'object', `$.externalMethodVariants[${index}].global`, 'compat variant global summary is required', errors);
        assertField(Array.isArray(variant.palaces), `$.externalMethodVariants[${index}].palaces`, 'compat variant palaces are required', errors);
      }
    }
  }

  if (report.system === 'liuyao-najia') {
    assertField(report.keyEvidence.some(item => String(item).includes('用神')), '$.keyEvidence', 'liuyao report must include yongshen evidence', errors);
    assertField(report.keyEvidence.some(item => String(item).includes('月建')), '$.keyEvidence', 'liuyao report must include month/day evidence', errors);
    assertField(report.keyEvidence.some(item => String(item).includes('结构标签')), '$.keyEvidence', 'liuyao report must include structural tags', errors);
  }

  if (report.system === 'da-liu-ren') {
    assertField(report.keyEvidence.some(item => String(item).includes('三传')), '$.keyEvidence', 'liuren report must include three transmissions', errors);
    assertField(report.keyEvidence.some(item => String(item).includes('四课')), '$.keyEvidence', 'liuren report must include four lessons', errors);
    assertField(report.keyEvidence.some(item => String(item).includes('贵人')), '$.keyEvidence', 'liuren report must include guiren method', errors);
    assertField(report.keyEvidence.some(item => String(item).includes('规则核参')), '$.keyEvidence', 'liuren report must include rule consensus evidence', errors);
    assertField(report.ruleConsensus && typeof report.ruleConsensus === 'object', '$.ruleConsensus', 'liuren rule consensus is required', errors);
    assertField(report.guirenComparison && typeof report.guirenComparison === 'object', '$.guirenComparison', 'liuren guiren comparison is required', errors);
  }

  if (report.counterEvidence.length === 0) {
    warnings.push({ path: '$.counterEvidence', message: 'no counter-evidence recorded' });
  }

  return { ok: errors.length === 0, errors, warnings };
}

try {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    process.stdout.write(`${usage()}\n`);
  } else {
    if (!args.file) throw new Error('Use --file');
    const report = JSON.parse(readFileSync(args.file, 'utf8'));
    const result = auditReport(report);
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    if (!result.ok) process.exitCode = 1;
  }
} catch (error) {
  process.stdout.write(`${JSON.stringify({ ok: false, errors: [{ path: '$', message: error.message }], warnings: [] }, null, 2)}\n`);
  process.exitCode = 1;
}
