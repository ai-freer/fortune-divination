export const EVIDENCE_CARD_SCHEMA_VERSION = 'fortune-divination.evidence-card.v1';

const SYSTEMS = new Set(['liuyao-najia', 'qimen-dunjia', 'da-liu-ren', 'composite']);
const NODE_SYSTEMS = new Set(['liuyao-najia', 'qimen-dunjia', 'da-liu-ren', 'calendar', 'input', 'composite']);
const LAYERS = new Set(['input', 'calendar', 'chart', 'rule', 'cross-check', 'llm-synthesis']);
const POLARITIES = new Set(['support', 'challenge', 'neutral']);

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNumberInRange(value, min, max) {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}

function hasText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function addFinding(findings, path, message) {
  findings.push({ path, message });
}

function validateEvidenceNode(node, path, findings) {
  if (!isObject(node)) {
    addFinding(findings, path, 'expected object');
    return;
  }

  if (!hasText(node.id)) addFinding(findings, `${path}.id`, 'required non-empty string');
  if (!NODE_SYSTEMS.has(node.system)) addFinding(findings, `${path}.system`, 'unknown evidence system');
  if (!LAYERS.has(node.layer)) addFinding(findings, `${path}.layer`, 'unknown evidence layer');
  if (!hasText(node.fieldPath)) addFinding(findings, `${path}.fieldPath`, 'required field path');
  if (!POLARITIES.has(node.polarity)) addFinding(findings, `${path}.polarity`, 'expected support, challenge, or neutral');
  if (!isNumberInRange(node.weight, -1, 1)) addFinding(findings, `${path}.weight`, 'expected number between -1 and 1');
  if (!hasText(node.reason)) addFinding(findings, `${path}.reason`, 'required reason');
}

function validateCounterEvidence(item, path, findings) {
  if (!isObject(item)) {
    addFinding(findings, path, 'expected object');
    return;
  }

  if (!hasText(item.id)) addFinding(findings, `${path}.id`, 'required non-empty string');
  if (!hasText(item.reason)) addFinding(findings, `${path}.reason`, 'required reason');
  if (!hasText(item.impact)) addFinding(findings, `${path}.impact`, 'required impact');
}

function validateConfidenceBreakdown(confidence, path, findings) {
  if (!isObject(confidence)) {
    addFinding(findings, path, 'expected object');
    return;
  }

  if (!isNumberInRange(confidence.score, 0, 1)) addFinding(findings, `${path}.score`, 'expected number between 0 and 1');
  if (!Array.isArray(confidence.factors) || confidence.factors.length === 0) {
    addFinding(findings, `${path}.factors`, 'expected non-empty array');
    return;
  }

  confidence.factors.forEach((factor, index) => {
    const factorPath = `${path}.factors[${index}]`;
    if (!isObject(factor)) {
      addFinding(findings, factorPath, 'expected object');
      return;
    }
    if (!hasText(factor.name)) addFinding(findings, `${factorPath}.name`, 'required non-empty string');
    if (!isNumberInRange(factor.score, 0, 1)) addFinding(findings, `${factorPath}.score`, 'expected number between 0 and 1');
    if (!hasText(factor.reason)) addFinding(findings, `${factorPath}.reason`, 'required reason');
  });
}

function validateJudgment(judgment, path, findings) {
  if (!isObject(judgment)) {
    addFinding(findings, path, 'expected object');
    return;
  }

  if (!hasText(judgment.id)) addFinding(findings, `${path}.id`, 'required non-empty string');
  if (!hasText(judgment.topic)) addFinding(findings, `${path}.topic`, 'required topic');
  if (!hasText(judgment.summary)) addFinding(findings, `${path}.summary`, 'required summary');
  if (!hasText(judgment.riskBoundary)) addFinding(findings, `${path}.riskBoundary`, 'required risk boundary');

  if (!Array.isArray(judgment.evidenceNodes) || judgment.evidenceNodes.length === 0) {
    addFinding(findings, `${path}.evidenceNodes`, 'expected non-empty evidence node array');
  } else {
    judgment.evidenceNodes.forEach((node, index) => validateEvidenceNode(node, `${path}.evidenceNodes[${index}]`, findings));
  }

  if (!Array.isArray(judgment.counterEvidence)) {
    addFinding(findings, `${path}.counterEvidence`, 'expected array');
  } else {
    judgment.counterEvidence.forEach((item, index) => validateCounterEvidence(item, `${path}.counterEvidence[${index}]`, findings));
  }

  validateConfidenceBreakdown(judgment.confidenceBreakdown, `${path}.confidenceBreakdown`, findings);
}

export function validateEvidenceCard(card) {
  const findings = [];

  if (!isObject(card)) {
    return { ok: false, findings: [{ path: '$', message: 'expected object' }] };
  }

  if (card.schemaVersion !== EVIDENCE_CARD_SCHEMA_VERSION) {
    addFinding(findings, '$.schemaVersion', `expected ${EVIDENCE_CARD_SCHEMA_VERSION}`);
  }
  if (!SYSTEMS.has(card.system)) addFinding(findings, '$.system', 'unknown system');

  if (!isObject(card.question)) {
    addFinding(findings, '$.question', 'expected object');
  } else {
    if (!hasText(card.question.text)) addFinding(findings, '$.question.text', 'required question text');
    if (!hasText(card.question.askedAt)) addFinding(findings, '$.question.askedAt', 'required askedAt timestamp');
    if (!hasText(card.question.timezone)) addFinding(findings, '$.question.timezone', 'required timezone');
  }

  if (!Array.isArray(card.sourceCharts) || card.sourceCharts.length === 0) {
    addFinding(findings, '$.sourceCharts', 'expected non-empty array');
  }

  if (!Array.isArray(card.judgments) || card.judgments.length === 0) {
    addFinding(findings, '$.judgments', 'expected non-empty array');
  } else {
    card.judgments.forEach((judgment, index) => validateJudgment(judgment, `$.judgments[${index}]`, findings));
  }

  return {
    ok: findings.length === 0,
    findings,
    summary: {
      schemaVersion: card.schemaVersion,
      system: card.system,
      judgmentCount: Array.isArray(card.judgments) ? card.judgments.length : 0
    }
  };
}
