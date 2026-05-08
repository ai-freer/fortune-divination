#!/usr/bin/env node

import { existsSync, readFileSync } from 'fs';

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function add(errors, path, message) {
  errors.push({ path, message });
}

function assertFile(path, errors) {
  if (!existsSync(path)) add(errors, path, 'file does not exist');
}

function auditSourceCard(item, errors) {
  if (!item.id) add(errors, '$.sourceCards[].id', 'source card id is required');
  if (!item.path) add(errors, `$.sourceCards[${item.id || '?'}].path`, 'source card path is required');
  if (item.path) {
    assertFile(item.path, errors);
    if (existsSync(item.path)) {
      const text = readFileSync(item.path, 'utf8');
      if (!text.includes('Agent-Optimized')) add(errors, item.path, 'source card must include Agent-Optimized section');
      if (!text.includes('Redistribution status')) add(errors, item.path, 'source card must include redistribution status');
    }
  }
}

function auditCaseSet(item, sourceIds, errors) {
  const stats = { cases: 0, goldenCases: 0, pendingCases: 0, rejectedCases: 0 };
  if (!item.id) add(errors, '$.caseSets[].id', 'case set id is required');
  if (!item.path) add(errors, `$.caseSets[${item.id || '?'}].path`, 'case set path is required');
  if (item.sourceId && !sourceIds.has(item.sourceId)) add(errors, `$.caseSets[${item.id}].sourceId`, 'sourceId must reference a source card');
  if (!item.path) return stats;
  assertFile(item.path, errors);
  if (!existsSync(item.path)) return stats;
  const caseSet = readJson(item.path);
  if (caseSet.schemaVersion !== 'fortune-divination.liuren.source-cases.v1') {
    add(errors, item.path, 'invalid source case schemaVersion');
  }
  if (!sourceIds.has(caseSet.sourceId)) add(errors, `${item.path}#sourceId`, 'case set sourceId must reference a source card');
  if (!caseSet.sourceCard) add(errors, `${item.path}#sourceCard`, 'case set sourceCard is required');
  if (caseSet.sourceCard) assertFile(caseSet.sourceCard, errors);
  if (!Array.isArray(caseSet.cases) || caseSet.cases.length === 0) add(errors, `${item.path}#cases`, 'cases must be non-empty');
  for (const [index, sourceCase] of (caseSet.cases || []).entries()) {
    const base = `${item.path}#cases[${index}]`;
    stats.cases += 1;
    if (sourceCase.status === 'golden') stats.goldenCases += 1;
    else if (sourceCase.status === 'pending') stats.pendingCases += 1;
    else if (sourceCase.status === 'rejected') stats.rejectedCases += 1;
    if (!sourceCase.id) add(errors, `${base}.id`, 'case id is required');
    if (!sourceCase.sourceCase) add(errors, `${base}.sourceCase`, 'sourceCase is required');
    if (!sourceCase.input?.monthGeneral) add(errors, `${base}.input.monthGeneral`, 'monthGeneral is required');
    if (!sourceCase.input?.dayGanzhi) add(errors, `${base}.input.dayGanzhi`, 'dayGanzhi is required');
    if (!sourceCase.input?.hourBranch) add(errors, `${base}.input.hourBranch`, 'hourBranch is required');
    if (!sourceCase.expected?.category) add(errors, `${base}.expected.category`, 'expected category is required');
    if (!['golden', 'pending', 'rejected'].includes(sourceCase.status)) add(errors, `${base}.status`, 'status must be golden, pending, or rejected');
  }
  return stats;
}

function auditSystemIndex(systemIndexPath, errors) {
  assertFile(systemIndexPath, errors);
  if (!existsSync(systemIndexPath)) return null;
  const index = readJson(systemIndexPath);
  if (index.schemaVersion !== 'fortune-divination.references.system-index.v1') add(errors, `${systemIndexPath}#schemaVersion`, 'invalid system index schemaVersion');
  if (!index.system) add(errors, `${systemIndexPath}#system`, 'system is required');
  const sourceCards = index.sourceCards || [];
  if (!Array.isArray(sourceCards) || sourceCards.length === 0) add(errors, `${systemIndexPath}#sourceCards`, 'sourceCards must be non-empty');
  sourceCards.forEach(item => auditSourceCard(item, errors));
  const sourceIds = new Set(sourceCards.map(item => item.id));
  const caseStats = { cases: 0, goldenCases: 0, pendingCases: 0, rejectedCases: 0 };
  for (const caseSet of index.caseSets || []) {
    const stats = auditCaseSet(caseSet, sourceIds, errors);
    caseStats.cases += stats.cases;
    caseStats.goldenCases += stats.goldenCases;
    caseStats.pendingCases += stats.pendingCases;
    caseStats.rejectedCases += stats.rejectedCases;
  }
  if (index.system === 'da-liu-ren') {
    if (caseStats.cases < 10) add(errors, `${systemIndexPath}#caseSets`, 'da-liu-ren requires at least 10 local source cases');
    if (caseStats.goldenCases < 5) add(errors, `${systemIndexPath}#caseSets`, 'da-liu-ren requires at least 5 source-backed golden cases');
  }
  for (const registry of index.registries || []) {
    if (registry.path) assertFile(registry.path, errors);
  }
  return {
    id: index.system,
    sourceCards: sourceCards.length,
    caseSets: (index.caseSets || []).length,
    registries: (index.registries || []).length,
    ...caseStats,
  };
}

function auditReferences() {
  const errors = [];
  const warnings = [];
  const rootPath = 'references/index.json';
  assertFile(rootPath, errors);
  if (!existsSync(rootPath)) return { ok: false, errors, warnings };
  const root = readJson(rootPath);
  if (root.schemaVersion !== 'fortune-divination.references.index.v1') add(errors, '$.schemaVersion', 'invalid root references schemaVersion');
  if (!Array.isArray(root.systems) || root.systems.length === 0) add(errors, '$.systems', 'systems must be non-empty');
  const systemSummaries = [];
  for (const system of root.systems || []) {
    if (!system.id) add(errors, '$.systems[].id', 'system id is required');
    if (!system.index) add(errors, `$.systems[${system.id || '?'}].index`, 'system index path is required');
    if (system.index) {
      const summary = auditSystemIndex(system.index, errors);
      if (summary) systemSummaries.push(summary);
    }
  }
  const aggregate = systemSummaries.reduce((acc, item) => {
    acc.sourceCards += item.sourceCards;
    acc.caseSets += item.caseSets;
    acc.cases += item.cases;
    acc.goldenCases += item.goldenCases;
    acc.pendingCases += item.pendingCases;
    acc.rejectedCases += item.rejectedCases;
    return acc;
  }, { sourceCards: 0, caseSets: 0, cases: 0, goldenCases: 0, pendingCases: 0, rejectedCases: 0 });
  return {
    ok: errors.length === 0,
    errors,
    warnings,
    summary: {
      systems: root.systems?.length || 0,
      ...aggregate,
      bySystem: systemSummaries,
    },
  };
}

try {
  const result = auditReferences();
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  if (!result.ok) process.exitCode = 1;
} catch (error) {
  process.stdout.write(`${JSON.stringify({ ok: false, errors: [{ path: '$', message: error.message }], warnings: [] }, null, 2)}\n`);
  process.exitCode = 1;
}
