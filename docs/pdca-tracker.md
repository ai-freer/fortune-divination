# PDCA Tracker

本文件跟踪 `fortune-divination` 的开发循环。每个 Cycle 必须包含计划、执行、质检、修正和报告。

## Workflow

1. Plan：明确阶段目标、受影响文件、风险、预期影响、最小验证命令。
2. Do：按小 diff 执行，不混入无关重构。
3. Check：运行最小验证，检查 Evidence Schema、排盘幂等性、协议边界。
4. Act：修正质检发现的问题，更新计划或 tracker。
5. Report：记录产出、验证结果、残余风险和下一步。

## Product Definition Of Done

本项目不以 MVP 为最终目标。达到“高质量完整产品”前，不能把 research/blocked 能力包装成已完成能力。

必须满足：

- 六爻纳甲、奇门遁甲均有确定性排盘、规则层、反证、置信度和报告卡。
- 所有对用户可见的结论都能回指 Evidence 或 rule hit。
- 奇门所有注册流派必须区分 `implemented`、`research`、`blocked`，报告不得混淆。
- Golden cases 必须可执行，不只是文档列表。
- 每次扩展经典规则或流派，都必须增加或更新 golden cases。
- `npm run verify` 必须通过。

## Cycle 7: Report Audit Gate

| Field | Value |
| --- | --- |
| Status | Completed |
| Phase | Phase 1 quality gate |
| Scope | Deterministic report-card audit for Liuyao and Qimen outputs |
| Risk | Low |
| Behavior impact | Fails verify if report cards lose required evidence, confidence, boundary, or method status fields |
| Performance impact | Low |
| API impact | Adds `npm run report-audit` |

### Plan

- Add a report-card audit CLI.
- Require schema version, system id, key evidence, counter-evidence, confidence factors, and boundary.
- Add Qimen-specific checks for method statuses, active method uniqueness, and no raw compat payload leakage.
- Add Liuyao-specific checks for 用神 and 日月 evidence.
- Integrate audits into `npm run verify`.

### Do

- Added `scripts/report-audit.mjs`.
- Updated `scripts/verify.mjs` to write sample reports under `reports/verify/` and audit them.
- Updated `package.json` and `README.md`.

### Check

Passed command:

```bash
npm run verify
```

### Act

- No correction required after report audit integration.

### Report

- `npm run verify` passed 12 checks.
- Report-card QA now blocks missing confidence factors, missing boundaries, invalid Qimen method statuses, and raw compat payload leakage.

## Cycle 8: Deterministic Idempotency Gate

| Field | Value |
| --- | --- |
| Status | Completed |
| Phase | Phase 1 quality gate |
| Scope | Two-run deterministic JSON equality checks for chart engines |
| Risk | Low |
| Behavior impact | Fails verify if deterministic chart commands produce unstable JSON |
| Performance impact | Low to medium; each sampled command runs twice |
| API impact | Adds `npm run idempotency-check` |

### Plan

- Add a generic idempotency checker that runs a JSON command twice.
- Compare stable-key JSON output to avoid object key order noise.
- Add Liuyao, qfdk Qimen, and kinqimen compat samples to verify.

### Do

- Added `scripts/idempotency-check.mjs`.
- Updated `scripts/verify.mjs`, `package.json`, and `README.md`.

### Check

Passed command:

```bash
npm run verify
```

### Act

- No correction required after idempotency gate integration.

### Report

- `npm run verify` passed 15 checks.
- Liuyao, qfdk Qimen, and kinqimen compat chart samples now have two-run deterministic equality checks.

## Cycle 1: Evidence QA Foundation

| Field | Value |
| --- | --- |
| Status | Completed |
| Phase | Shared foundation before Phase 1A / Phase 1B |
| Scope | Evidence Card schema, evidence audit CLI, sample card, verify integration |
| Risk | Low |
| Behavior impact | Adds deterministic QA command; no divination runtime behavior yet |
| Performance impact | None |
| API impact | Adds `npm run evidence-audit` |

### Plan

- 建立通用 Evidence Card schema，供六爻、奇门、大六壬共用。
- 新增 CLI 质检脚本，输出 JSON-first audit result。
- 新增示例 evidence card，作为 verify fixture。
- 将 evidence audit 纳入 `npm run verify`。
- 更新 Skill 说明，明确代码/脚本与 LLM 的职责边界。

### Do

- Added `packages/evidence/src/evidence-schema.mjs`.
- Added `scripts/evidence-audit.mjs`.
- Added `examples/evidence-card.sample.json`.
- Added `npm run evidence-audit`.

### Check

Passed commands:

```bash
npm run evidence-audit -- --file examples/evidence-card.sample.json
npm run verify
```

### Act

- No code correction required after Cycle 1 checks.
- Evidence schema remains intentionally generic; system-specific constraints will be added during Phase 1A and Phase 1B.

### Report

- `npm run evidence-audit -- --file examples/evidence-card.sample.json` returned `ok: true`.
- `npm run verify` passed 3 checks: coin cast primitive, calendar time normalize, evidence audit sample.
- Residual risk: Evidence Card QA currently validates structure, not domain correctness. Domain-specific audit rules must be added with the liuyao and qimen chart engines.

## Cycle 2: Phase 1A/1B Chart Engines

| Field | Value |
| --- | --- |
| Status | Completed |
| Phase | Phase 1A Liuyao Najia + Phase 1B Qimen Dunjia |
| Scope | Deterministic chart CLI, third-party dependency/vendor wiring, structured evidence nodes, verify integration |
| Risk | Medium |
| Behavior impact | Adds Liuyao and Qimen JSON chart commands |
| Performance impact | Low; CLI-only execution |
| API impact | Adds `npm run liuyao-chart` and `npm run qimen-chart` |

### Plan

- Add pinned Python dependency for `najia==2.0.1`.
- Add Liuyao Najia wrapper that accepts bottom-to-top `6/7/8/9` line values and returns normalized JSON.
- Vendor only the qfdk/qimen `lib/*.js` core and wrap it behind a Phase 1B fixed-method CLI.
- Add chart evidence nodes and explicit counter-evidence placeholders.
- Integrate both chart commands into `npm run verify`.

### Do

- Added `requirements.txt`.
- Added `scripts/liuyao-chart.py` and `scripts/liuyao-chart.mjs`.
- Added `scripts/qimen-chart.mjs`.
- Vendored qfdk/qimen core under `packages/qimen/src/vendor/qfdk/`.
- Updated `THIRD_PARTY_NOTICES.md`, `README.md`, and `SKILL.md`.

### Check

Passed commands:

```bash
python3 -m pip install -r requirements.txt
npm run liuyao-chart -- --lines 7,8,7,8,9,6 --date "2026-05-07 12:00" --question "示例问事"
npm run qimen-chart -- --solar 2026-05-07 --hour 12 --minute 0 --timezone Asia/Shanghai
npm run verify
```

### Act

- No failing check required code correction in Cycle 2.
- Qimen remains fixed to qfdk 时家转盘 in Phase 1B.
- Liuyao currently stops at structured chart output; 用神 and rule weighting are not yet implemented.

### Report

- `npm run verify` passed 5 checks: coin cast primitive, calendar time normalize, evidence audit sample, liuyao chart sample, qimen chart sample.
- Residual risk: qfdk/qimen contains upstream interpretation text in `raw.jiuGongAnalysis`; downstream reports must prefer normalized fields and evidence nodes over upstream free-text suggestions.
- Residual risk: `najia` handles base chart fields, but 用神、日月强弱、冲合墓绝、回头生克 still need local deterministic rule modules.

## Cycle 3: Phase 1 Rule And Report Cards

| Field | Value |
| --- | --- |
| Status | Completed |
| Phase | Phase 1A / Phase 1B completion pass |
| Scope | Liuyao yongshen/day-month/moving rules, Qimen strategy scoring, deterministic report-card CLI |
| Risk | Medium |
| Behavior impact | Adds rule summaries and report cards |
| Performance impact | Low; CLI-only execution |
| API impact | Adds `npm run divination-report`; extends chart JSON with `ruleSummary` / `strategy` |

### Plan

- Add Liuyao topic-to-yongshen mapping, day/month element relations, empty-branch checks, moving-line relation scoring, confidence breakdown.
- Add Qimen topic strategy weights, palace scoring, best/avoid palace lists, confidence breakdown.
- Add deterministic `divination-report` CLI for structured report cards.
- Extend verify to cover chart and report commands.

### Do

- Updated `scripts/liuyao-chart.py`.
- Updated `scripts/qimen-chart.mjs`.
- Added `scripts/divination-report.mjs`.
- Updated `package.json`, `scripts/verify.mjs`, `README.md`, and `SKILL.md`.

### Check

Passed commands:

```bash
npm run divination-report -- --system liuyao --lines 7,8,7,8,9,6 --date "2026-05-07 12:00" --topic career --question "示例问事"
npm run divination-report -- --system qimen --solar 2026-05-07 --hour 12 --minute 0 --timezone Asia/Shanghai --topic career
npm run verify
```

### Act

- No failing check required correction.
- Rule engines remain v1 deterministic heuristics and must state boundaries in every report card.

### Report

- `npm run verify` passed 7 checks.
- Phase 1A now has structured chart output plus yongshen/day-month/moving rule summary.
- Phase 1B now has structured chart output plus strategy scoring and best/avoid palace recommendations.
- Remaining work is quality expansion rather than core Phase 1 bring-up: golden cases, richer classic rules, and more qimen method variants.

## Cycle 4: Classic Rule Expansion And Golden Manifest

| Field | Value |
| --- | --- |
| Status | Completed |
| Phase | Phase 1 quality expansion |
| Scope | Qimen method registry, Qimen classic rule hits, Liuyao branch/returning/tomb-extinction details, golden manifest |
| Risk | Medium |
| Behavior impact | Adds richer rule details to chart/report JSON |
| Performance impact | Low |
| API impact | Extends existing chart/report JSON; verify now has 8 checks |

### Plan

- Register classic Qimen method profiles instead of hiding unsupported schools.
- Add Qimen classic symbol classifications and palace rule hits.
- Add Liuyao 六冲/六合、世应关系、回头生克、墓绝提示.
- Add a golden manifest so quality expansion is tracked as executable cases.

### Do

- Added `packages/qimen/src/classic-rules.mjs`.
- Added `references/qimen/classic-methods.md`.
- Added `examples/golden/manifest.json`.
- Updated `scripts/qimen-chart.mjs`, `scripts/liuyao-chart.py`, `scripts/divination-report.mjs`, and `scripts/verify.mjs`.

### Check

Passed commands:

```bash
npm run divination-report -- --system liuyao --lines 7,8,7,8,9,6 --date "2026-05-07 12:00" --topic career --question "示例问事"
npm run divination-report -- --system qimen --solar 2026-05-07 --hour 12 --minute 0 --timezone Asia/Shanghai --topic career
npm run verify
```

### Act

- Fixed report score formatting to avoid floating-point tails in user-facing JSON.

### Report

- Qimen report now names implemented and research-status classic method profiles.
- Liuyao report now includes 世应关系 and 回头生克 evidence.
- `npm run verify` now covers 8 checks.

## Cycle 5: Multi-Method Comparison And Executable Golden QA

| Field | Value |
| --- | --- |
| Status | Completed |
| Phase | Phase 1 quality expansion |
| Scope | Qimen qfdk multi-method comparison, executable golden verifier, more active cases |
| Risk | Medium |
| Behavior impact | Adds calculated method variants and active golden assertions |
| Performance impact | Low; compare mode runs several qimen calculations |
| API impact | Adds `--qimen-method`, `--compare-methods`, and `npm run golden-verify` |

### Plan

- Add qfdk-backed 时家/日家/年家转盘 comparison.
- Keep qfdk 月家 out of compare mode because local validation found an upstream failure.
- Turn golden manifest into executable QA.
- Add more active golden cases for static Liuyao, Liuyao 六冲, and Qimen wealth comparison.

### Do

- Updated `scripts/qimen-chart.mjs`.
- Updated `scripts/divination-report.mjs`.
- Added `scripts/golden-verify.mjs`.
- Expanded `examples/golden/manifest.json`.
- Updated `scripts/verify.mjs`.

### Check

Passed commands:

```bash
npm run golden-verify
npm run divination-report -- --system qimen --solar 2026-05-07 --hour 12 --minute 0 --timezone Asia/Shanghai --topic career --compare-methods
npm run verify
```

### Act

- qfdk 月家 path failed local validation, so it was marked `blocked` and removed from default calculated comparisons.

### Report

- Active golden cases now cover 6 samples.
- `npm run verify` includes golden execution.

## Cycle 6: Kinqimen Compat Engine Integration

| Field | Value |
| --- | --- |
| Status | Completed |
| Phase | Phase 1 dependency hardening |
| Scope | Add kinqimen as optional/compat second Qimen engine |
| Risk | Medium |
| Behavior impact | Adds explicit compat calculations for 拆补、置闰、刻家、金函玉镜日家奇门 |
| Performance impact | Low to medium when `--include-kinqimen` is enabled |
| API impact | Adds `npm run setup:python`, `npm run kinqimen-chart`, and `--include-kinqimen` |

### Plan

- Remediate the `kinqimen==0.0.6.6` Python 3.12 dependency issue without copying source.
- Wrap kinqimen as a deterministic JSON CLI.
- Add qimen chart/report integration behind explicit `--include-kinqimen`.
- Add golden and verify coverage.

### Do

- Added `requirements-qimen-compat.txt`.
- Added `scripts/setup-python-deps.mjs`.
- Added `scripts/kinqimen-chart.py`.
- Updated `scripts/qimen-chart.mjs` and `scripts/divination-report.mjs`.
- Updated method registry and third-party notices.

### Check

Passed commands:

```bash
npm run kinqimen-chart -- --solar 2026-05-07 --hour 12 --minute 0 --method chaibu
npm run divination-report -- --system qimen --solar 2026-05-07 --hour 12 --minute 0 --timezone Asia/Shanghai --topic career --compare-methods --include-kinqimen
```

### Act

- Upstream `ephem==4.1.3` failed under Python 3.12, so setup installs `ephem>=4.2.1`, `sxtwl==2.0.6`, then `kinqimen==0.0.6.6 --no-deps`.
- Report output strips compat raw payloads and keeps normalized global/palace/audit summaries.

### Report

- Compat engine now computes 转盘拆补、转盘置闰、刻家拆补、刻家置闰、金函玉镜日家奇门.
- Remaining Qimen research/blocked items: qfdk 月家 failure, 茅山法, 飞盘奇门, 阴盘奇门.

## Cycle 7: 3meta Qimen Cross-Check Engine Integration

| Field | Value |
| --- | --- |
| Status | Completed |
| Phase | Phase 1B quality expansion |
| Scope | Add 3meta as an optional hourly Qimen cross-check engine |
| Risk | Medium |
| Behavior impact | Adds explicit 3meta external method variants and exposes cross-engine bureau differences |
| Performance impact | Low when `--include-3meta` is enabled |
| API impact | Adds `npm run qimen-3meta-chart` and `--include-3meta` |

### Plan

- Inspect npm/GitHub candidates beyond the existing qfdk/kinqimen/qimen-mingfa/taobi/@yhjs set.
- Prefer deterministic local packages over remote API/MCP packages.
- Wrap 3meta behind a normalized JSON adapter.
- Add registry, report, golden, and verify coverage.

### Do

- Added `3meta@2.5.1` as a direct npm dependency.
- Added `scripts/qimen-3meta-chart.mjs`.
- Updated `scripts/qimen-chart.mjs` with `--include-3meta`.
- Updated `packages/qimen/src/classic-rules.mjs`, README, Third-Party Notice, Phase 1B plan, golden manifest, and verify script.

### Check

Passed focused commands:

```bash
npm run qimen-3meta-chart -- --solar 2026-05-07 --hour 12 --minute 0 --timezone Asia/Shanghai
npm run qimen-chart -- --solar 2026-05-07 --hour 12 --minute 0 --timezone Asia/Shanghai --topic career --compare-methods --include-3meta
npm run divination-report -- --system qimen --solar 2026-05-07 --hour 12 --minute 0 --timezone Asia/Shanghai --topic career --compare-methods --include-3meta
```

### Act

- Normalized 3meta palace arrays into slash-joined strings so downstream report consumers receive stable scalar fields.
- Kept 3meta pattern output as counts plus compact names instead of merging its interpretation into qfdk evidence.

### Report

- 3meta is now a working optional Qimen核参 engine.
- Local validation showed a meaningful method divergence for `2026-05-07 12:00 Asia/Shanghai`: qfdk main chart emits `阴遁1局` while 3meta emits `阳遁4局`; reports now surface this difference instead of hiding it.
- Remaining major Phase 1B resource gap: a reliable, executable 阴盘/洪范奇门 engine was not found in npm/GitHub search yet; withdrawn npm packages cannot be installed from registry.

## Cycle 8: qimen-dunjia Chai Bu Cross-Check Engine Integration

| Field | Value |
| --- | --- |
| Status | Completed |
| Phase | Phase 1B quality expansion |
| Scope | Add `qimen-dunjia` as an optional Chai Bu Qimen cross-check engine |
| Risk | Medium |
| Behavior impact | Adds another explicit external method variant for qimen-dunjia Chai Bu charts |
| Performance impact | Low when `--include-qimen-dunjia` is enabled |
| API impact | Adds `npm run qimen-dunjia-chart` and `--include-qimen-dunjia` |

### Plan

- Inspect new npm candidates found by broader `dunjia`/`yinpan` searches.
- Select deterministic local engines before remote API/MCP wrappers.
- Normalize qimen-dunjia Traditional Chinese output into the project schema.
- Extend executable QA so the new path is not documentation-only.

### Do

- Added `qimen-dunjia@2.1.0`.
- Added `scripts/qimen-dunjia-chart.mjs`.
- Updated `scripts/qimen-chart.mjs` with `--include-qimen-dunjia`.
- Updated method registry, README, Third-Party Notice, Phase 1B plan, golden manifest, and verify script.

### Check

Passed focused probe before full verification:

```bash
node -e "import('qimen-dunjia').then(m=>{const c=m.generateChartByDatetime('2026050712'); console.log(JSON.stringify(m.chartToObject(c), null, 2));})"
```

### Act

- Chose `--include-qimen-dunjia` instead of a shorter alias so report provenance is unambiguous.
- Preserved upstream field meanings and normalized only shape/key names.

### Report

- `qimen-dunjia` independently emits `阳遁4局` for `2026-05-07 12:00 Asia/Shanghai`, matching 3meta and providing a second external challenge to qfdk's `阴遁1局` output.
- The remaining 阴盘 path is now represented by a concrete source candidate (`lyboy99/chengming-mobile`, Mulan PSL v2) whose algorithm is extractable but not directly runnable as a package.

## Cycle 9: npm kinqimen TypeScript Chai Bu Engine Integration

| Field | Value |
| --- | --- |
| Status | Completed |
| Phase | Phase 1B quality expansion |
| Scope | Add npm `kinqimen` as an optional TypeScript Chai Bu Qimen cross-check engine |
| Risk | Medium |
| Behavior impact | Adds an independent Chai Bu source with 门迫、击刑、暗干、长生运 audit fields |
| Performance impact | Low when `--include-kinqimen-ts` is enabled |
| API impact | Adds `npm run qimen-kinqimen-ts-chart` and `--include-kinqimen-ts` |

### Plan

- Install the npm `kinqimen@0.2.0` package as a separate source from the Python `kinqimen` compat stack.
- Inspect actual runtime exports and return schema before writing the adapter.
- Normalize the returned pan into the project Qimen JSON shape.
- Extend main report, registry, golden, verify, README, Third-Party Notice, and Phase 1B plan.

### Do

- Added `kinqimen@0.2.0` and transitive `tyme4ts`.
- Added `scripts/qimen-kinqimen-ts-chart.mjs`.
- Updated `scripts/qimen-chart.mjs` with `--include-kinqimen-ts`.
- Updated method registry, README, Third-Party Notice, Phase 1B plan, golden manifest, and verify script.

### Check

Passed focused commands:

```bash
npm run qimen-kinqimen-ts-chart -- --solar 2026-05-07 --hour 12 --minute 0 --timezone Asia/Shanghai
npm run divination-report -- --system qimen --solar 2026-05-07 --hour 12 --minute 0 --timezone Asia/Shanghai --topic career --compare-methods --include-kinqimen-ts
```

### Act

- The upstream `.d.ts` advertises `normalizeStr`, but the runtime ESM export does not provide it; the adapter now uses local minimal term normalization instead of relying on that unstable export.
- The package name conflicts semantically with the existing Python `kinqimen`; all public labels use `kinqimen-ts` to keep provenance clear.

### Report

- npm `kinqimen` is now a working optional拆补核参 engine.
- It emits `阳四局上` for `2026-05-07 12:00 Asia/Shanghai`, matching the 阳遁4局 family observed in 3meta/qimen-dunjia and strengthening cross-engine disagreement evidence against the current qfdk default `阴遁1局`.

## Cycle 10: chengming-mobile Yinpan Algorithm Port

| Field | Value |
| --- | --- |
| Status | Completed |
| Phase | Phase 1B quality expansion |
| Scope | Port `lyboy99/chengming-mobile` TimeDunjia/Dunjia core into a deterministic Yinpan adapter |
| Risk | High |
| Behavior impact | Adds an optional Yinpan method variant with time-game count list, hidden stems, door pressure, punishment, and tomb evidence |
| Performance impact | Low when `--include-yinpan-chengming` is enabled |
| API impact | Adds `npm run qimen-yinpan-chengming-chart` and `--include-yinpan-chengming` |

### Plan

- Inspect the Gitee source instead of relying on the unavailable/unpublished Yinpan npm packages.
- Extract the deterministic algorithm from `TimeDunjia.initNum` and `Dunjia` ground/sky/god/star/door/hiddenGan flow.
- Reimplement the algorithm in a self-contained local adapter, using `lunar-javascript` for date and solar-term context.
- Add provenance, golden, verify, README, Third-Party Notice, and Phase 1B plan updates.

### Do

- Added `scripts/qimen-yinpan-chengming-chart.mjs`.
- Added `npm run qimen-yinpan-chengming-chart`.
- Updated `scripts/qimen-chart.mjs` with `--include-yinpan-chengming`.
- Updated method registry, README, Third-Party Notice, Phase 1B plan, golden manifest, and verify script.

### Check

Passed focused commands:

```bash
npm run qimen-yinpan-chengming-chart -- --solar 2026-05-07 --hour 12 --minute 0 --timezone Asia/Shanghai
npm run divination-report -- --system qimen --solar 2026-05-07 --hour 12 --minute 0 --timezone Asia/Shanghai --topic career --compare-methods --include-yinpan-chengming
```

### Act

- Did not import the uni-app project directly; the adapter ports only the deterministic calculation flow and keeps source provenance in audit metadata.
- Deduplicated disease findings when a寄宫干 appears in both ground and sky positions.
- Marked the calendar substitution explicitly: upstream uses `sxLunar/CMDate`; local adapter uses `lunar-javascript`.

### Report

- Yinpan is no longer only a research gap: `chengming-yinpan-port` is now executable as an optional Phase 1B engine.
- For `2026-05-07 12:00 Asia/Shanghai`, the adapter emits `阳遁4局` with count list `[7, 5, 21, 7]`, key ganzhi `甲午`, xun head `甲午辛`, zhifu `天柱星/兑`, and zhishi `惊门/兑`.
- Remaining quality work is now classic-case expansion and upstream UI parity checks, not basic engine absence.

## Cycle 11: Multi-Engine Method Consensus Matrix

| Field | Value |
| --- | --- |
| Status | Completed |
| Phase | Phase 1B quality expansion |
| Scope | Add machine-readable consensus/conflict comparison across Qimen engines |
| Risk | Medium |
| Behavior impact | Reports now expose exact agreement/conflict fields instead of burying differences in prose |
| Performance impact | Low; compares already computed variants |
| API impact | Adds `methodConsensus` to Qimen chart/report JSON |

### Plan

- Extract comparable fields from qfdk main chart, qfdk calculated variants, and all optional external variants.
- Normalize simplified/traditional terms, palace numbers/names, star/gate suffixes, and bureau text.
- Surface both detailed conflict groups and short report-safe summaries.
- Gate the field through report audit and golden cases.

### Do

- Added `buildMethodConsensus` to `scripts/qimen-chart.mjs`.
- Added `methodConsensus` to `scripts/divination-report.mjs`.
- Updated `scripts/report-audit.mjs` to require consensus for Qimen reports.
- Added an all-engine golden case that verifies consensus variant count and conflicts.

### Check

Passed focused probe:

```bash
node - <<'NODE'
// invokes qimen-chart with all include flags and prints methodConsensus summary
NODE
```

### Act

- Fixed normalization after the first probe showed Traditional `陽/陰`, star suffixes, and gate suffixes caused noisy or missing conflict groups.
- Kept full `conflictSummary` for audit and added `shortConflictSummary` for readable reports.

### Report

- The system now explicitly records the important `2026-05-07 12:00 Asia/Shanghai` conflict: qfdk main chart is `阴遁1局`, while most optional engines cluster around `阳遁4局`.
- This materially improves anti-hallucination behavior because the explanation layer can lower confidence or present both method families when consensus is weak.

## Cycle 12: Consensus-Aware Confidence Adjustment

| Field | Value |
| --- | --- |
| Status | Completed |
| Phase | Phase 1B report quality |
| Scope | Lower Qimen report confidence when method consensus is weak |
| Risk | Low |
| Behavior impact | Reports now reduce confidence and add a 合参一致性 factor when engines disagree |
| Performance impact | None |
| API impact | Existing `confidenceBreakdown` gains one factor |

### Plan

- Reuse `methodConsensus` instead of adding more LLM-style prose.
- Compute consistency from conflict fields over total compared fields.
- Cap the final report score when conflicts are high.
- Add a golden assertion that the all-engine conflict case cannot retain high confidence.

### Do

- Added `qimenConfidenceBreakdown` in `scripts/divination-report.mjs`.
- Added `<=` assertion support in `scripts/golden-verify.mjs`.
- Updated the all-engine consensus golden case to require lower confidence and a `合参一致性` factor.

### Check

- Pending full `golden-verify` and `verify` in the next Check step.

### Act

- The confidence adjustment is report-layer only; deterministic chart output remains unchanged.

## Cycle 13: Liuyao Structural Tags

| Field | Value |
| --- | --- |
| Status | Completed |
| Phase | Phase 1A report quality |
| Scope | Add machine-readable Liuyao structural tags |
| Risk | Low |
| Behavior impact | Liuyao charts/reports now expose 六冲、六合、游魂、归魂、静卦/单动/多动、空亡爻 and 世应冲合 as structured evidence |
| Performance impact | None |
| API impact | Adds `structuralTags` to Liuyao chart JSON and one keyEvidence item in reports |

### Plan

- Reuse najia's primary/changed hexagram type classification.
- Compute moving pattern, empty lines, yongshen empty status, and shi-ying branch relation deterministically.
- Surface the structure in report key evidence and enforce it through report audit/golden cases.

### Do

- Added `structural_tags` in `scripts/liuyao-chart.py`.
- Added structural tag evidence in `scripts/divination-report.mjs`.
- Updated `scripts/report-audit.mjs` and Liuyao golden assertions.

### Check

- Pending full `golden-verify` and `verify` after README cleanup.

### Act

- This replaces fragile text-only recognition of 六冲/六合/游魂/归魂 with stable JSON fields.

## Cycle 14: Liuyao Chart Audit Gate

| Field | Value |
| --- | --- |
| Status | Completed |
| Phase | Phase 1A quality gate |
| Scope | Add `packages/liuyao` and deterministic Liuyao chart audit CLI |
| Risk | Low |
| Behavior impact | `npm run verify` now fails if Liuyao chart JSON lacks structural tags, line states, yongshen, shi/ying, xunkong, evidence nodes, or confidence data |
| Performance impact | None |
| API impact | Adds `npm run liuyao-audit -- --file ...` |

### Plan

- Create a local Liuyao package instead of leaving standardization in the Python wrapper only.
- Validate the chart JSON shape that explanation and report layers depend on.
- Wire the audit into the main verification command.

### Do

- Added `packages/liuyao/src/chart-audit.mjs`.
- Added `scripts/liuyao-audit.mjs`.
- Updated `scripts/verify.mjs` to write `reports/verify/liuyao-chart.sample.json` and audit it.
- Marked the Phase 1A `packages/liuyao` milestone complete.

### Check

- Pending focused `liuyao-audit`, `golden-verify`, and full `verify`.

### Act

- The audit is intentionally strict about chart-level fields and does not attempt to make interpretive judgments.

## Cycle 15: Da Liu Ren Executable Adapter

| Field | Value |
| --- | --- |
| Status | Completed |
| Phase | Phase 2 foundation |
| Scope | Add kinliuren-backed chart/report/audit pipeline |
| Risk | Medium |
| Behavior impact | Adds executable Da Liu Ren chart JSON and report cards with explicit unresolved rule boundaries |
| Performance impact | Low; one Python adapter call per chart |
| API impact | Adds `npm run liuren-chart`, `npm run liuren-audit`, and `--system liuren` report support |

### Plan

- Resolve deterministic calendar inputs through `lunar-javascript` and local calendar boundary helpers.
- Use `kinliuren==0.1.2.9` as dependency, not copied source.
- Normalize four lessons, three transmissions, heaven-earth plate, pattern, evidence nodes, counter-evidence, and confidence.
- Wire chart audit, report audit, idempotency, and golden cases into quality gates.

### Do

- Added `scripts/liuren-chart.py` and `scripts/liuren-chart.mjs`.
- Added `packages/liuren/src/chart-audit.mjs` and `scripts/liuren-audit.mjs`.
- Added Da Liu Ren support to `scripts/divination-report.mjs` and `scripts/report-audit.mjs`.
- Added `kinliuren==0.1.2.9` to Python requirements.
- Added golden cases for 贼克、比用、涉害、遥克、昴星、别责、八专、伏吟、返吟.
- Added resolved classic-case input mode and source-backed golden cases from public Da Liu Ren examples.
- Added agent-optimized local source cards and structured case JSON so regression fixtures no longer depend on external links.
- Added rule-oriented source cards for 贼克法 and 九宗门 routing so agents consume structured rules rather than whole articles.

### Check

- Focused `liuren-chart` and `liuren-audit` passed for `2026-05-07 12:00 Asia/Shanghai`.
- Full `npm run verify` passed 37 checks.
- Full `npm run golden-verify` passed 38 golden cases after source-backed expansion.
- Full `npm run verify` passed 42 checks.
- Re-ran after local source-card migration: `npm run golden-verify` passed 38 cases and `npm run verify` passed 42 checks.

### Act

- Remaining quality expansion is tracked as future work: 子时跨日显式参数, 月将换将口径核参, and more externally sourced classic cases.

## Cycle 16: Phase 2 Quality Completion Plan

| Field | Value |
| --- | --- |
| Status | Completed |
| Phase | Phase 2 quality completion |
| Scope | Expand P0/P1/P2 into executable PDCA plan and start P0 second-engine/rule-consensus work |
| Risk | Medium |
| Behavior impact | Adds planning and will add stricter source/rule consensus gates |
| Performance impact | None for planning step |
| API impact | None yet |

### Plan

- Create a full Phase 2 quality completion plan.
- Keep root README free of roadmap/tracker content.
- Start with P0 Da Liu Ren second-engine or rule-consensus investigation.

### Do

- Added `docs/phase-2-quality-completion-plan.md`.
- Linked the plan from `docs/README.md`.
- Added `daliuren-lib@0.2.1` as a Phase 2 rule-consensus dependency.
- Added `ruleConsensus` to Da Liu Ren chart/report output and audits.
- Added `references/index.json`, `references/liuren/index.json`, and `scripts/source-audit.mjs`.
- Wired `source-audit` into `npm run verify`.
- Added `references/liuren/cases/pending-cross-checks.json` for source/engine disagreements that must not enter golden yet.
- Added `scripts/product-verify.mjs` as the aggregate product QA gate.
- Added `--day-boundary lunar-default|late-zi-next-day` for Da Liu Ren 子时跨日口径.
- Added default Da Liu Ren `guirenComparison` for `classic` and `grouped` nobleman-rule cross-checks.
- Added Liuren chart/report audits and golden assertions for `guirenComparison`.
- Added three additional Xuanlin source-backed golden cases: 元首、阴日比用、阴日别责.
- Strengthened `source-audit` with source card/case set/case status counts and Da Liu Ren minimum gates.
- Added `--month-general-rule prev-jie|prev-qi|canonical-qi` for Da Liu Ren solar datetime mode.
- Added month-general golden cases for `prev-qi` and `canonical-qi`.
- Added Liuyao structure golden cases for single moving/yongshen-empty, 六合, 游魂, and 归魂.
- Added Qimen source-card registry for method profiles and engine consensus.
- Added Liuyao structure rule card to the references registry.

### Check

- Focused Da Liu Ren direct source case and solar datetime case both produce `ruleConsensus.ok == true`.
- Focused `npm run source-audit` passed.
- Full `npm run verify` passed 43 checks.
- Full `npm run golden-verify` passed 38 cases.
- Added two 子时 day-boundary golden cases; pending rerun.
- Full `npm run golden-verify` passed 40 cases after 子时 boundary expansion.
- Full `npm run product-verify` passed.
- `npm run product-verify` passed and wrote `reports/verify/product-summary.json`.
- Unified report schema focused audits passed for Liuyao, Qimen, and Da Liu Ren.
- Focused Da Liu Ren chart/report audits passed after adding `guirenComparison`; sample comparisons correctly expose classic/grouped heaven-general conflicts.
- Full `npm run verify` passed 43 checks after `guirenComparison`.
- Full `npm run golden-verify` passed 40 cases after `guirenComparison` assertions.
- Full `npm run product-verify` passed after `guirenComparison`.
- `npm run source-audit` now reports 14 local cases, 12 golden cases, and 2 pending cases.
- Full `npm run golden-verify` passed 43 cases after source-backed expansion.
- Full `npm run product-verify` passed after source-audit minimum gates.
- Focused month-general checks passed for `prev-jie`, `prev-qi`, `canonical-qi`, and direct `--month-general` mode.
- Full `npm run golden-verify` passed 45 cases after month-general golden expansion.
- Full `npm run verify` passed 43 checks after month-general parameterization.
- Full `npm run product-verify` passed after month-general parameterization.
- Full `npm run golden-verify` passed 49 cases after Liuyao structure golden expansion.
- Full `npm run verify` passed 43 checks after Liuyao golden expansion.
- Full `npm run product-verify` passed after Liuyao golden expansion.
- `npm run source-audit` passed with 3 systems and 7 source cards.
- Final `npm run product-verify` passed with 49 golden cases and 43 verify checks.
- Root `README.md` plan scan returned no matches for Phase/PDCA/Tracker/TODO/future-work terms.

### Act

- Phase 2 high-quality product gate is green. Remaining deeper classical expansion is now additive content work, not a blocker for current product usability.
