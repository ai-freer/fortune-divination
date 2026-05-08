# Source Card: qimen-engine-consensus

## Identity

- Topic: 奇门多引擎合参质量门
- Local source: `scripts/qimen-chart.mjs`, `packages/qimen/src/classic-rules.mjs`
- Runtime report: `scripts/divination-report.mjs --system qimen --compare-methods`
- Accessed: 2026-05-08
- Redistribution status: local engineering summary; no external prose copied

## Local Boundary

This card describes how local deterministic adapters are compared. It is not a classical text excerpt.

## Agent-Optimized Consensus Fields

The Qimen report uses `methodConsensus` to compare enabled variants over stable fields:

- `yinyang`
- `ju`
- `solarTerm`
- `zhifu`
- `zhishi`

When all optional engines are enabled, `qimen-all-engine-consensus-20260507` requires:

- `methodConsensus.schemaVersion == fortune-divination.qimen.method-consensus.v1`
- `variantCount >= 20`
- at least one conflict field
- confidence includes the `合参一致性` factor

## Interpretation Rule

If method consensus contains conflicts:

1. Keep each method result separate.
2. Mention the conflict field in `keyEvidence`.
3. Lower confidence through `confidenceBreakdown`.
4. Avoid absolute recommendations based on a field that disagrees across engines.

## Agent Warning

Qimen流派差异 is expected. A conflict is not a runtime failure; it is an evidence boundary that the final report must preserve.
