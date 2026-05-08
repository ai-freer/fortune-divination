# Source Card: qimen-method-profiles

## Identity

- Topic: 奇门遁甲主流流派与本地 adapter 对照
- Local source: `packages/qimen/src/classic-rules.mjs`
- Runtime entry: `scripts/qimen-chart.mjs`
- Accessed: 2026-05-08
- Redistribution status: local engineering summary; external library metadata is tracked in `docs/third-party-dependency-plan.md`

## Local Boundary

This card is an agent-optimized registry for local Qimen method coverage. It does not copy upstream documentation or full source text.

## Agent-Optimized Coverage

| Classical family | Local method/profile | Engine | Local QA status |
| --- | --- | --- | --- |
| 时家转盘 | `zhuanpan-shijia-qfdk` | vendored `qfdk/qimen` | default chart/report/golden |
| 日家转盘 | `zhuanpan-rijia-qfdk` | vendored `qfdk/qimen` | golden |
| 月家转盘 | `zhuanpan-yuejia-qfdk` | vendored `qfdk/qimen` | golden |
| 年家转盘 | `zhuanpan-nianjia-qfdk` | vendored `qfdk/qimen` | golden via wealth compare |
| 转盘拆补 | `zhuanpan-chaibu-kinqimen`, `zhuanpan-chaibu-qimen-dunjia`, `zhuanpan-chaibu-kinqimen-ts` | Python `kinqimen`, npm `qimen-dunjia`, npm `kinqimen` | golden |
| 转盘置闰 | `zhuanpan-zhirun-kinqimen` | Python `kinqimen` | golden through `--include-kinqimen` |
| 刻家奇门 | `kejia-chaibu-kinqimen`, `kejia-zhirun-kinqimen` | Python `kinqimen` | golden through `--include-kinqimen` |
| 金函玉镜日家 | `jinghan-yujing-kinqimen` | Python `kinqimen` | golden through `--include-kinqimen` |
| 飞盘奇门 | `feipan-mingfa-qimen-mingfa` | npm `qimen-mingfa` | golden |
| 茅山法 | `zhuanpan-maoshan-taobi` | npm `taobi` | golden |
| 时日月年分家 | `zhuanpan-time-family-yhjs` | npm `@yhjs/dunjia` | golden |
| 阴盘遁甲 | `yinpan-time-chengming` | local Chengming algorithm port | golden |

## Agent-Optimized Usage

1. Use `qfdk` 时家转盘 as the default active method unless the user explicitly names another流派.
2. Use `--compare-methods` plus optional `--include-*` flags when a question benefits from合参.
3. Treat cross-engine differences as evidence boundaries, not as a prompt to merge incompatible rules.
4. Do not promote a method to "classical consensus" just because one adapter returns a chart.

## Golden Coverage

Existing golden cases cover:

- `qimen-mingfa-feipan-20260507`
- `qimen-taobi-maoshan-20260507`
- `qimen-kinqimen-classic-compare-20260507`
- `qimen-yhjs-family-20260507`
- `qimen-dunjia-chaibu-20260507`
- `qimen-kinqimen-ts-chaibu-20260507`
- `qimen-yinpan-chengming-20260507`
- `qimen-all-engine-consensus-20260507`

