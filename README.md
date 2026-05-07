# Fortune Divination

狭义算卦 / 问事 Skill。它和命理看盘 Skill 分离：本 Skill 面向具体问题的
起卦、卦象、变化点、用神、世应、应期与风险边界；不负责八字、紫微、本命
盘或长期命运报告。

## Current Scope

Phase 0 establishes a self-contained project shape for gua-based divination.

Implemented:

- `packages/calendar`: local calendar, city, true-solar-time, and solar-term helpers copied from `fortune-skill`.
- `packages/coin`: three-coin cast primitive for future liuyao work.
- `scripts/coin-cast.mjs`: three-coin cast primitive.

Planned:

- 六爻纳甲排盘。
- 用神、世应、六亲、六神、日月建、旬空、动爻、变卦证据链。
- 结构化问事判断卡片与 audit。

## Verify

```bash
npm run verify
```

## Calendar

This repo owns its own copy of the calendar helpers:

```text
packages/calendar/
```

They are intentionally copied into this repository instead of imported from
another local project. If a calendar bug is fixed in one skill, copy the small
patch to the other skill explicitly and rerun verification.

## Development References

Optional local references from `fortune-skill` can be placed under:

```text
references/fortune-skill-reference/
```

That directory is ignored by Git. It is for local design learning only, not a
runtime dependency and not part of public release.
