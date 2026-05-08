const LIUYAO_SCHEMA_VERSION = 'fortune-divination.liuyao.v1';
const LINE_VALUES = new Set([6, 7, 8, 9]);
const STRUCTURE_TYPES = new Set(['六冲', '六合', '游魂', '归魂', '']);
const MOVING_PATTERNS = new Set(['static', 'single_moving', 'multi_moving']);

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function hasText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function addFinding(findings, path, message) {
  findings.push({ path, message });
}

function validateLine(line, index, findings) {
  const path = `$.lines[${index}]`;
  if (!isObject(line)) {
    addFinding(findings, path, 'expected line object');
    return;
  }
  if (line.index !== index + 1) addFinding(findings, `${path}.index`, 'line index must be 1..6');
  if (!LINE_VALUES.has(line.value)) addFinding(findings, `${path}.value`, 'line value must be 6, 7, 8, or 9');
  if (!['yin', 'yang'].includes(line.yinYang)) addFinding(findings, `${path}.yinYang`, 'expected yin or yang');
  if (typeof line.moving !== 'boolean') addFinding(findings, `${path}.moving`, 'moving must be boolean');
  if (!hasText(line.sixKin)) addFinding(findings, `${path}.sixKin`, 'sixKin is required');
  if (!hasText(line.sixGod)) addFinding(findings, `${path}.sixGod`, 'sixGod is required');
  if (!hasText(line.naJia)) addFinding(findings, `${path}.naJia`, 'naJia is required');
  if (!hasText(line.element)) addFinding(findings, `${path}.element`, 'element is required');
}

function validateStructuralTags(tags, findings) {
  if (!isObject(tags)) {
    addFinding(findings, '$.structuralTags', 'structuralTags object is required');
    return;
  }
  if (!STRUCTURE_TYPES.has(tags.primaryType)) addFinding(findings, '$.structuralTags.primaryType', 'invalid primary structure type');
  if (!STRUCTURE_TYPES.has(tags.changedType)) addFinding(findings, '$.structuralTags.changedType', 'invalid changed structure type');
  if (!MOVING_PATTERNS.has(tags.movingPattern)) addFinding(findings, '$.structuralTags.movingPattern', 'invalid moving pattern');
  if (!Number.isInteger(tags.movingCount) || tags.movingCount < 0 || tags.movingCount > 6) {
    addFinding(findings, '$.structuralTags.movingCount', 'movingCount must be 0..6');
  }
  if (!Array.isArray(tags.emptyLines)) addFinding(findings, '$.structuralTags.emptyLines', 'emptyLines array is required');
  if (!isObject(tags.shiYingBranchRelation)) {
    addFinding(findings, '$.structuralTags.shiYingBranchRelation', 'shi-ying branch relation is required');
  }
  const expectedPattern = tags.movingCount === 0 ? 'static' : tags.movingCount === 1 ? 'single_moving' : 'multi_moving';
  if (tags.movingPattern !== expectedPattern) {
    addFinding(findings, '$.structuralTags.movingPattern', `expected ${expectedPattern} for movingCount ${tags.movingCount}`);
  }
}

function validateEvidenceNodes(chart, findings) {
  if (!Array.isArray(chart.evidenceNodes) || chart.evidenceNodes.length < 6) {
    addFinding(findings, '$.evidenceNodes', 'at least six line evidence nodes are required');
    return;
  }
  for (let index = 0; index < 6; index += 1) {
    const node = chart.evidenceNodes[index];
    if (!isObject(node)) {
      addFinding(findings, `$.evidenceNodes[${index}]`, 'expected evidence node object');
      continue;
    }
    if (node.system !== 'liuyao-najia') addFinding(findings, `$.evidenceNodes[${index}].system`, 'expected liuyao-najia');
    if (node.layer !== 'chart') addFinding(findings, `$.evidenceNodes[${index}].layer`, 'expected chart layer');
    if (node.lineIndex !== index + 1) addFinding(findings, `$.evidenceNodes[${index}].lineIndex`, 'lineIndex must match line');
    if (!hasText(node.fieldPath)) addFinding(findings, `$.evidenceNodes[${index}].fieldPath`, 'fieldPath is required');
  }
}

export function auditLiuyaoChart(chart) {
  const findings = [];
  const warnings = [];

  if (!isObject(chart)) {
    return { ok: false, findings: [{ path: '$', message: 'expected object' }], warnings };
  }

  if (chart.schemaVersion !== LIUYAO_SCHEMA_VERSION) addFinding(findings, '$.schemaVersion', `expected ${LIUYAO_SCHEMA_VERSION}`);
  if (chart.system !== 'liuyao-najia') addFinding(findings, '$.system', 'expected liuyao-najia');
  if (!isObject(chart.question)) addFinding(findings, '$.question', 'question object is required');
  if (!isObject(chart.cast)) addFinding(findings, '$.cast', 'cast object is required');
  if (!Array.isArray(chart.cast?.lines) || chart.cast.lines.length !== 6) addFinding(findings, '$.cast.lines', 'exactly six cast lines are required');
  if (!isObject(chart.calendar?.ganzhi)) addFinding(findings, '$.calendar.ganzhi', 'calendar ganzhi is required');
  if (!hasText(chart.calendar?.xunkong)) addFinding(findings, '$.calendar.xunkong', 'xunkong is required');
  if (!hasText(chart.hexagrams?.primary?.name)) addFinding(findings, '$.hexagrams.primary.name', 'primary hexagram name is required');
  if (!hasText(chart.hexagrams?.primary?.mark)) addFinding(findings, '$.hexagrams.primary.mark', 'primary hexagram mark is required');

  if (!Array.isArray(chart.lines) || chart.lines.length !== 6) {
    addFinding(findings, '$.lines', 'exactly six lines are required');
  } else {
    chart.lines.forEach((line, index) => validateLine(line, index, findings));
  }

  if (!Number.isInteger(chart.relations?.shi) || !Number.isInteger(chart.relations?.ying)) {
    addFinding(findings, '$.relations', 'shi and ying line numbers are required');
  }
  if (!Array.isArray(chart.relations?.movingLines)) addFinding(findings, '$.relations.movingLines', 'movingLines array is required');

  const yongshen = chart.ruleSummary?.yongshen;
  if (!isObject(yongshen)) addFinding(findings, '$.ruleSummary.yongshen', 'yongshen summary is required');
  if (!isObject(chart.ruleSummary?.month) || !isObject(chart.ruleSummary?.day)) {
    addFinding(findings, '$.ruleSummary', 'month/day rule summaries are required');
  }
  if (!Array.isArray(chart.ruleSummary?.lineStates) || chart.ruleSummary.lineStates.length !== 6) {
    addFinding(findings, '$.ruleSummary.lineStates', 'six line states are required');
  }
  if (!Array.isArray(chart.ruleSummary?.tombExtinction) || chart.ruleSummary.tombExtinction.length !== 6) {
    addFinding(findings, '$.ruleSummary.tombExtinction', 'six tomb/extinction states are required');
  }
  if (!isObject(chart.ruleSummary?.confidenceBreakdown)) {
    addFinding(findings, '$.ruleSummary.confidenceBreakdown', 'confidence breakdown is required');
  }

  validateStructuralTags(chart.structuralTags, findings);
  validateEvidenceNodes(chart, findings);

  if (!Array.isArray(chart.counterEvidence) || chart.counterEvidence.length === 0) {
    addFinding(findings, '$.counterEvidence', 'counterEvidence is required');
  }

  if (JSON.stringify(chart).match(/\b(undefined|NaN|Infinity)\b/)) {
    addFinding(findings, '$', 'chart contains undefined/NaN/Infinity token');
  }

  const movingCount = Array.isArray(chart.relations?.movingLines) ? chart.relations.movingLines.length : null;
  if (movingCount !== null && chart.structuralTags?.movingCount !== movingCount) {
    addFinding(findings, '$.structuralTags.movingCount', 'movingCount must match relations.movingLines length');
  }

  if (chart.structuralTags?.yongshenEmpty) {
    warnings.push({ path: '$.structuralTags.yongshenEmpty', message: 'yongshen is empty; explanation must lower confidence' });
  }

  return {
    ok: findings.length === 0,
    findings,
    warnings,
    summary: {
      schemaVersion: chart.schemaVersion,
      system: chart.system,
      primaryHexagram: chart.hexagrams?.primary?.name || '',
      primaryType: chart.structuralTags?.primaryType || '',
      movingPattern: chart.structuralTags?.movingPattern || '',
      yongshenTarget: yongshen?.target || '',
    },
  };
}
