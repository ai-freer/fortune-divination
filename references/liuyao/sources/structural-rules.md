# Source Card: liuyao-structural-rules

## Identity

- Topic: 六爻纳甲结构标签与报告证据
- Local source: `scripts/liuyao-chart.py`, `packages/liuyao/src/chart-audit.mjs`
- Runtime report: `scripts/divination-report.mjs --system liuyao`
- Accessed: 2026-05-08
- Redistribution status: local engineering summary; no external classical prose copied

## Local Boundary

This card records implemented deterministic rules and QA coverage. It does not replace full classical rule cards for all细则.

## Agent-Optimized Rule Fields

The chart must expose `structuralTags`:

- `primaryType`: 六冲、六合、游魂、归魂, or empty.
- `changedType`: changed-hexagram structural type.
- `movingPattern`: `static`, `single_moving`, `few_moving`, `many_moving`.
- `emptyLines`: line numbers falling into旬空.
- `yongshenEmpty`: whether the selected 用神 line is空亡.
- `shiYingBranchRelation`: 世应地支六合/六冲/neutral relation.

## Interpretation Rule

1. Use deterministic chart fields before prose interpretation.
2. A report must mention the primary/changed hexagram, moving lines, 用神, 月建/日辰, 世应, and空亡.
3. If `yongshenEmpty` is true, confidence must be treated as constrained.
4. 六冲、六合、游魂、归魂 are structure evidence, not standalone final judgment.

## Local Golden Coverage

Existing golden cases cover:

- 静卦: `liuyao-static-qian-general-20260115`
- 六冲: `liuyao-liuchong-zhen-general-20260115`
- 单动 + 用神空亡: `liuyao-single-moving-yongshen-empty-20260115`
- 六合: `liuyao-liuhe-tai-20260115`
- 游魂: `liuyao-youhun-jin-20260115`
- 归魂: `liuyao-guihun-dayou-20260115`
- 多动: `liuyao-sample-career-20260507`

## Agent Warning

This card covers the currently implemented structure layer. Deeper classical details such as伏神、入墓、化进化退、绝处逢生 should be added as separate rule cards only after deterministic fields exist in chart JSON.
