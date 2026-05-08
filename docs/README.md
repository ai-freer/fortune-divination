# Fortune Divination Planning Docs

本目录记录 `fortune-divination` 的架构设计、阶段计划、推进事项、PDCA 跟踪、第三方依赖与协议边界。根目录 README 只保留项目描述、安装、运行、验证和安全边界，不承载开发计划。

## Phase Documents

- [Phase 1A: 六爻纳甲架构与计划](phase-1a-liuyao-architecture-plan.md)
- [Phase 1B: 奇门遁甲架构与计划](phase-1b-qimen-architecture-plan.md)
- [Phase 2: 大六壬架构与计划](phase-2-liuren-architecture-plan.md)
- [Phase 2 高质量完整产品推进计划](phase-2-quality-completion-plan.md)
- [第三方依赖、代码拷贝与协议计划](third-party-dependency-plan.md)

## Current Direction

- Phase 1 同步启动六爻纳甲与奇门遁甲。
- Phase 1A 六爻纳甲负责可审计的单事占断主线。
- Phase 1B 奇门遁甲负责时机、方位、局势盘面主线。
- Phase 2 大六壬作为高阶精密问事系统，已启动 kinliuren adapter、chart audit 和 report card 骨架，后续继续补典籍盘例与多口径核参。
- 梅花易数暂不进入当前路线。

## PDCA / Tracker

- [PDCA Tracker](pdca-tracker.md)

## Runtime Inventory

当前已落地的运行时模块和脚本清单记录在这里，避免把开发清单塞回根目录 README：

- `packages/calendar`: local calendar, city, true-solar-time, and solar-term helpers copied from `fortune-skill`.
- `packages/coin`: three-coin cast primitive for Liuyao work.
- `packages/evidence`: shared Evidence Card schema and deterministic audit helpers.
- `packages/liuyao`: Liuyao chart audit helpers and structured rule QA.
- `packages/liuren`: Da Liu Ren chart audit helpers and structured lesson/transmission QA.
- `packages/qimen`: Qimen rules and vendored qfdk core.
- `scripts/coin-cast.mjs`: three-coin cast primitive.
- `scripts/evidence-audit.mjs`: JSON-first Evidence Card QA command.
- `scripts/source-audit.mjs`: local references/source-card/case-set QA command.
- `scripts/liuyao-audit.mjs`: deterministic Liuyao chart QA command.
- `scripts/liuren-audit.mjs`: deterministic Da Liu Ren chart QA command.
- `scripts/report-audit.mjs`: deterministic report-card QA command.
- `scripts/idempotency-check.mjs`: deterministic two-run JSON equality check for chart/report commands.
- `scripts/product-verify.mjs`: aggregate product QA command that writes `reports/verify/product-summary.json`.
- `scripts/liuyao-chart.mjs` / `scripts/liuyao-chart.py`: Phase 1A Liuyao Najia JSON chart wrapper backed by `najia`.
- `scripts/liuren-chart.mjs` / `scripts/liuren-chart.py`: Phase 2 Da Liu Ren JSON chart wrapper backed by `kinliuren`.
- `scripts/qimen-chart.mjs`: Phase 1B Qimen Dunjia JSON chart wrapper backed by vendored `qfdk/qimen` core.
- `scripts/kinqimen-chart.py`: optional/compat Qimen engine wrapper for 拆补、置闰、刻家、金函玉镜日家奇门.
- `scripts/qimen-mingfa-chart.mjs`: optional/compat Qimen engine wrapper for 飞盘奇门鸣法.
- `scripts/qimen-taobi-chart.mjs`: optional/compat Qimen engine wrapper for 转盘茅山法.
- `scripts/qimen-yhjs-chart.mjs`: optional/compat Qimen cross-check wrapper for hour/day/month/year/minute families.
- `scripts/qimen-3meta-chart.mjs`: optional/compat Qimen cross-check wrapper for 3meta hourly turntable charts and pattern counts.
- `scripts/qimen-dunjia-chart.mjs`: optional/compat Qimen cross-check wrapper for `qimen-dunjia` Chai Bu charts.
- `scripts/qimen-kinqimen-ts-chart.mjs`: optional/compat Qimen cross-check wrapper for npm `kinqimen` TypeScript Chai Bu charts.
- `scripts/qimen-yinpan-chengming-chart.mjs`: optional/compat Qimen cross-check wrapper for a deterministic chengming-mobile Yinpan algorithm port.
- `scripts/divination-report.mjs`: deterministic report-card generator for Liuyao/Qimen/Da Liu Ren chart JSON.
- `references/liuren/classic-cases.md`: public Da Liu Ren case source registry and source-backed golden mapping.
- `references/liuren/sources/*.md`: agent-optimized Da Liu Ren source cards and rule cards.
- `references/liuren/cases/*.json`: structured source-derived case tables for local QA.

Qimen reports include `methodConsensus`, a machine-readable multi-engine comparison matrix for ju, yin/yang, bureau number, solar term, zhifu, and zhishi fields. This is intentionally separate from prose so QA can catch hidden method conflicts before the explanation layer speaks too confidently.

## Verification Entrypoints

```bash
npm run verify
npm run product-verify
npm run golden-verify
npm run evidence-audit -- --file examples/evidence-card.sample.json
npm run source-audit
npm run liuyao-audit -- --file reports/verify/liuyao-chart.sample.json
npm run liuren-audit -- --file reports/verify/liuren-chart.sample.json
npm run report-audit -- --file reports/verify/qimen-report.sample.json
npm run report-audit -- --file reports/verify/liuren-report.sample.json
npm run idempotency-check -- -- node scripts/qimen-chart.mjs --solar 2026-05-07 --hour 12 --minute 0 --timezone Asia/Shanghai
```

Python dependencies:

```bash
npm run setup:python
```

`setup:python` installs `najia`, `kinliuren`, plus the optional `kinqimen` compat stack. The compat path installs `ephem>=4.2.1` and `kinqimen==0.0.6.6 --no-deps` because the upstream `ephem==4.1.3` pin failed to build under the local Python 3.12 validation environment.

## Calendar Ownership

This repo owns its own copy of the calendar helpers:

```text
packages/calendar/
```

They are intentionally copied into this repository instead of imported from another local project. If a calendar bug is fixed in one skill, copy the small patch to the other skill explicitly and rerun verification.

## Development References

Optional local references from `fortune-skill` can be placed under:

```text
references/fortune-skill-reference/
```

That directory is ignored by Git. It is for local design learning only, not a runtime dependency and not part of public release.

## Implementation Boundary

这些文档是开发前计划，不代表候选依赖已经安装或候选第三方代码已经进入本仓库。实际引入依赖或拷贝代码时，必须同步更新：

- 对应 phase 文档
- [PDCA Tracker](pdca-tracker.md)
- `docs/third-party-dependency-plan.md`
- `THIRD_PARTY_NOTICES.md`

只有用户可见命令、安装方式、项目描述或验证入口变化时，才更新根目录 `README.md`。
