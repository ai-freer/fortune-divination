const LIUREN_SCHEMA_VERSION = 'fortune-divination.liuren.v1';

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function hasText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function addFinding(findings, path, message) {
  findings.push({ path, message });
}

function validateTransmission(item, index, findings) {
  const path = `$.chart.threeTransmissions[${index}]`;
  if (!isObject(item)) {
    addFinding(findings, path, 'expected transmission object');
    return;
  }
  if (!['initial', 'middle', 'final'].includes(item.stage)) addFinding(findings, `${path}.stage`, 'invalid transmission stage');
  if (!hasText(item.branch)) addFinding(findings, `${path}.branch`, 'branch is required');
  if (!hasText(item.heavenGeneral)) addFinding(findings, `${path}.heavenGeneral`, 'heavenGeneral is required');
}

function validateLesson(item, index, findings) {
  const path = `$.chart.fourLessons[${index}]`;
  if (!isObject(item)) {
    addFinding(findings, path, 'expected lesson object');
    return;
  }
  if (!['first', 'second', 'third', 'fourth'].includes(item.stage)) addFinding(findings, `${path}.stage`, 'invalid lesson stage');
  if (!isObject(item.pair) || !hasText(item.pair.raw)) addFinding(findings, `${path}.pair`, 'lesson pair is required');
  if (!hasText(item.heavenGeneral)) addFinding(findings, `${path}.heavenGeneral`, 'heavenGeneral is required');
}

export function auditLiurenChart(chart) {
  const findings = [];
  const warnings = [];

  if (!isObject(chart)) {
    return { ok: false, findings: [{ path: '$', message: 'expected object' }], warnings };
  }

  if (chart.schemaVersion !== LIUREN_SCHEMA_VERSION) addFinding(findings, '$.schemaVersion', `expected ${LIUREN_SCHEMA_VERSION}`);
  if (chart.system !== 'da-liu-ren') addFinding(findings, '$.system', 'expected da-liu-ren');
  if (!isObject(chart.question)) addFinding(findings, '$.question', 'question object is required');
  if (chart.method?.source !== 'kinliuren') addFinding(findings, '$.method.source', 'expected kinliuren source');
  if (!hasText(chart.method?.sourceVersion)) addFinding(findings, '$.method.sourceVersion', 'sourceVersion is required');
  if (!['classic', 'grouped'].includes(chart.method?.guirenRule)) addFinding(findings, '$.method.guirenRule', 'invalid guiren rule');
  if (!['prev-jie', 'prev-qi', 'canonical-qi', 'month-general-direct'].includes(chart.method?.monthGeneralRule)) {
    addFinding(findings, '$.method.monthGeneralRule', 'invalid monthGeneralRule');
  }
  if (!['solar-datetime', 'resolved-classic-case'].includes(chart.time?.inputMode)) {
    addFinding(findings, '$.time.inputMode', 'inputMode must be solar-datetime or resolved-classic-case');
  }

  if (chart.time?.inputMode === 'solar-datetime' && !hasText(chart.time?.solar)) addFinding(findings, '$.time.solar', 'solar date is required');
  if (chart.time?.inputMode === 'resolved-classic-case' && !hasText(chart.time?.sourceCase)) {
    addFinding(findings, '$.time.sourceCase', 'sourceCase is required for external classic cases');
  }
  if (chart.time?.inputMode === 'resolved-classic-case' && !hasText(chart.time?.sourceId)) {
    addFinding(findings, '$.time.sourceId', 'sourceId is required for external classic cases');
  }
  if (chart.time?.inputMode === 'resolved-classic-case' && !hasText(chart.time?.sourceCard)) {
    addFinding(findings, '$.time.sourceCard', 'sourceCard is required for external classic cases');
  }
  if (!hasText(chart.time?.solarTerm)) addFinding(findings, '$.time.solarTerm', 'solarTerm is required');
  if (!hasText(chart.time?.dayGanzhi)) addFinding(findings, '$.time.dayGanzhi', 'dayGanzhi is required');
  if (!hasText(chart.time?.hourGanzhi)) addFinding(findings, '$.time.hourGanzhi', 'hourGanzhi is required');
  if (!['昼', '夜'].includes(chart.time?.dayNight)) addFinding(findings, '$.time.dayNight', 'dayNight must be 昼 or 夜');

  const transmissions = chart.chart?.threeTransmissions;
  if (!Array.isArray(transmissions) || transmissions.length !== 3) {
    addFinding(findings, '$.chart.threeTransmissions', 'exactly three transmissions are required');
  } else {
    transmissions.forEach((item, index) => validateTransmission(item, index, findings));
  }

  const lessons = chart.chart?.fourLessons;
  if (!Array.isArray(lessons) || lessons.length !== 4) {
    addFinding(findings, '$.chart.fourLessons', 'exactly four lessons are required');
  } else {
    lessons.forEach((item, index) => validateLesson(item, index, findings));
  }

  if (!Array.isArray(chart.chart?.heavenEarthPlate?.cells) || chart.chart.heavenEarthPlate.cells.length !== 12) {
    addFinding(findings, '$.chart.heavenEarthPlate.cells', 'twelve heaven-earth plate cells are required');
  }
  if (!Array.isArray(chart.chart?.patterns) || chart.chart.patterns.length === 0) {
    addFinding(findings, '$.chart.patterns', 'at least one pattern is required');
  }
  if (!Array.isArray(chart.evidenceNodes) || chart.evidenceNodes.length < 19) {
    addFinding(findings, '$.evidenceNodes', 'three transmissions, four lessons, and twelve plate evidence nodes are required');
  }
  if (!Array.isArray(chart.counterEvidence) || chart.counterEvidence.length === 0) {
    addFinding(findings, '$.counterEvidence', 'counterEvidence is required');
  }
  if (!isObject(chart.confidenceBreakdown) || !Number.isFinite(chart.confidenceBreakdown.score)) {
    addFinding(findings, '$.confidenceBreakdown', 'confidence breakdown is required');
  }
  if (!Array.isArray(chart.audit?.unresolvedRules) || chart.audit.unresolvedRules.length === 0) {
    addFinding(findings, '$.audit.unresolvedRules', 'unresolvedRules must be explicit for liuren phase 2');
  }
  if (!isObject(chart.ruleConsensus)) {
    addFinding(findings, '$.ruleConsensus', 'ruleConsensus is required');
  } else {
    if (chart.ruleConsensus.schemaVersion !== 'fortune-divination.liuren.rule-consensus.v1') {
      addFinding(findings, '$.ruleConsensus.schemaVersion', 'invalid ruleConsensus schema version');
    }
    if (chart.ruleConsensus.engine !== 'daliuren-lib') addFinding(findings, '$.ruleConsensus.engine', 'expected daliuren-lib rule consensus engine');
    if (!Array.isArray(chart.ruleConsensus.checkedFields)) addFinding(findings, '$.ruleConsensus.checkedFields', 'checkedFields array is required');
    if (!Array.isArray(chart.ruleConsensus.conflicts)) addFinding(findings, '$.ruleConsensus.conflicts', 'conflicts array is required');
    if (!hasText(chart.ruleConsensus.summary)) addFinding(findings, '$.ruleConsensus.summary', 'summary is required');
  }
  if (!isObject(chart.guirenComparison)) {
    addFinding(findings, '$.guirenComparison', 'guirenComparison is required');
  } else {
    if (chart.guirenComparison.schemaVersion !== 'fortune-divination.liuren.guiren-comparison.v1') {
      addFinding(findings, '$.guirenComparison.schemaVersion', 'invalid guirenComparison schema version');
    }
    if (!['classic', 'grouped'].includes(chart.guirenComparison.activeRule)) {
      addFinding(findings, '$.guirenComparison.activeRule', 'activeRule must be classic or grouped');
    }
    if (!Array.isArray(chart.guirenComparison.variants) || chart.guirenComparison.variants.length !== 2) {
      addFinding(findings, '$.guirenComparison.variants', 'classic and grouped variants are required');
    }
    if (!Array.isArray(chart.guirenComparison.checkedFields) || chart.guirenComparison.checkedFields.length === 0) {
      addFinding(findings, '$.guirenComparison.checkedFields', 'checkedFields array is required');
    }
    if (!Array.isArray(chart.guirenComparison.conflicts)) {
      addFinding(findings, '$.guirenComparison.conflicts', 'conflicts array is required');
    }
    if (!hasText(chart.guirenComparison.summary)) addFinding(findings, '$.guirenComparison.summary', 'summary is required');
  }
  if (JSON.stringify(chart).match(/\b(undefined|NaN|Infinity)\b/)) {
    addFinding(findings, '$', 'chart contains undefined/NaN/Infinity token');
  }
  if (chart.time?.boundary?.near) {
    warnings.push({ path: '$.time.boundary', message: 'near solar term boundary; report should lower confidence' });
  }

  return {
    ok: findings.length === 0,
    findings,
    warnings,
    summary: {
      schemaVersion: chart.schemaVersion,
      system: chart.system,
      pattern: chart.chart?.patterns?.[0]?.name || '',
      initialTransmission: chart.chart?.threeTransmissions?.[0]?.branch || '',
      dayGanzhi: chart.time?.dayGanzhi || '',
      hourGanzhi: chart.time?.hourGanzhi || '',
      ruleConsensusOk: chart.ruleConsensus?.ok ?? false,
      guirenComparisonOk: chart.guirenComparison?.ok ?? false,
    },
  };
}
