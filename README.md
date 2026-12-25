# Fortune Divination

Fortune Divination 是一个面向 agent 的“狭义算卦 / 问事”Skill。它服务于具体问题的起卦、排盘、证据抽取、反证检查、置信度边界和结构化报告生成；不负责八字、紫微、本命盘、大运流年等“算命 / 看盘”任务。

本仓库按 [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE) 发布（`SPDX-License-Identifier: LicenseRef-MITNC-1.0`）。许可证全文见仓库根目录 [LICENSE](LICENSE)，亦可对照 [MITNC v1.0](https://github.com/the-shop/mitnc/blob/v1.0/LICENSE)。第三方依赖、vendored 代码和算法移植说明见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

> 隐私说明：用户本地生成的问事报告默认放在 `reports/`，该目录已被 `.gitignore` 忽略。README、示例和验证命令中的日期、问题和盘例均为演示数据，不对应真实个案。

---

## 30 秒上手

```bash
git clone https://github.com/ai-freer/fortune-divination.git
cd fortune-divination
npm ci
npm run setup:python
npm run verify
```

`setup:python` 会安装六爻纳甲所需的 `najia`、大六壬所需的 `kinliuren`，以及奇门兼容引擎需要的 Python 依赖。只运行 Node.js 奇门主引擎时可以先跳过它，但完整验证需要 Python 依赖。

---

## 项目概述

本项目的目标是为 Codex、Claude Code、Cursor、OpenClaw 等 agent 提供可执行、可审计、JSON-first 的问事排盘能力。

核心原则：

- 排盘和历法计算由脚本完成，LLM 不心算盘面。
- 脚本 stdout 输出结构化 JSON，stderr 用于日志或错误。
- 解释层必须基于 Evidence Card、Report Card、反证和置信度字段生成。
- 使用面向问事场景的独立证据与报告结构，保证证据节点、反证、置信度和现实边界可追溯。
- 重大现实决策只给传统文化研究和娱乐参考，不构成法律、医疗、财务、投资或婚姻建议。

当前运行时能力包括六爻纳甲、奇门遁甲与大六壬。开发文档见 [docs/](docs/README.md)。

---

## 核心能力

| 能力 | 命令 | 说明 |
| --- | --- | --- |
| 三枚铜钱起卦 | `npm run coin-cast` | 生成自下而上的六爻值，支持 6/7/8/9 与动爻标记 |
| 六爻纳甲排盘 | `npm run liuyao-chart -- ...` | 调用 Python `najia`，输出六爻 JSON 盘 |
| 奇门遁甲排盘 | `npm run qimen-chart -- ...` | 默认使用 vendored `qfdk/qimen` 时家转盘核心 |
| 奇门多方法对照 | `npm run qimen-chart -- --compare-methods ...` | 输出 `methodComparison` 和 `methodConsensus`，帮助发现口径冲突 |
| 大六壬排盘 | `npm run liuren-chart -- ...` | 调用 Python `kinliuren`，输出四课、三传、天地盘、天将 JSON 盘 |
| 兼容引擎抽检 | `qimen-*` 系列脚本 | 接入或移植 kinqimen、qimen-mingfa、taobi、@yhjs/dunjia、3meta 等用于 cross-check |
| Evidence Card QA | `npm run evidence-audit -- ...` | 校验证据卡字段、证据节点、反证、置信度结构 |
| Report Card QA | `npm run report-audit -- ...` | 校验结构化报告卡的证据、边界和置信度 |
| 幂等性检查 | `npm run idempotency-check -- -- ...` | 同一命令运行两次并比较 JSON，防止隐藏非确定性 |
| 报告卡生成 | `npm run divination-report -- ...` | 将六爻、奇门或大六壬 chart JSON 转成 deterministic report card |

---

## 架构

```text
fortune-divination/
├── SKILL.md                         # Agent 触发词、边界和工作流
├── package.json                     # npm 命令和 Node.js 依赖
├── requirements.txt                 # 六爻纳甲 / 大六壬 Python 依赖
├── requirements-qimen-compat.txt    # 奇门兼容引擎 Python 依赖
├── docs/                            # 开发文档、依赖策略和工程记录
├── examples/                        # 示例 evidence card 和 golden fixtures
├── packages/
│   ├── calendar/                    # 城市、时区、真太阳时、节气边界 helper
│   ├── coin/                        # 三枚铜钱起卦 primitive
│   ├── evidence/                    # Divination 专属 Evidence Card schema
│   ├── liuyao/                      # 六爻 chart audit helper
│   ├── liuren/                      # 大六壬 chart audit helper
│   └── qimen/                       # 奇门规则与 vendored qfdk core
├── references/                      # 公开参考资料；本地 fortune-skill reference 被忽略
├── reports/                         # 本地私有报告输出，默认不提交
└── scripts/
    ├── liuyao-chart.mjs/.py         # 六爻纳甲 wrapper
    ├── liuren-chart.mjs/.py         # 大六壬 wrapper
    ├── qimen-chart.mjs              # 奇门主入口与多方法对照
    ├── qimen-*.mjs / *.py           # 奇门兼容和 cross-check wrappers
    ├── divination-report.mjs        # deterministic report card
    ├── evidence-audit.mjs           # Evidence Card QA
    ├── liuyao-audit.mjs             # 六爻 Chart QA
    ├── liuren-audit.mjs             # 大六壬 Chart QA
    ├── report-audit.mjs             # Report Card QA
    ├── idempotency-check.mjs        # JSON 幂等性检查
    └── verify.mjs                   # 综合自检
```

### 三层计算模型

```text
Layer 1: Deterministic Chart
  历法、真太阳时、节气、六爻、奇门局、宫门星神等由脚本生成 JSON。

Layer 2: Evidence / QA
  将盘面字段整理成 evidence nodes、counterEvidence、confidenceBreakdown，
  并通过 audit 和 idempotency 检查。

Layer 3: LLM Synthesis
  Agent 只负责合参、解释、报告组织和现实边界表达，不补造排盘字段。
```

---

## 安装

环境要求：

- Node.js 18+ 或更高版本
- npm
- Python 3
- 可访问 PyPI 和 npm registry

安装 Node.js 依赖：

```bash
npm ci
```

安装 Python 依赖：

```bash
npm run setup:python
```

等价手动命令：

```bash
python3 -m pip install -r requirements.txt
python3 -m pip install -r requirements-qimen-compat.txt
python3 -m pip install kinqimen==0.0.6.6 --no-deps
```

---

## 使用方法

### 三枚铜钱起卦

面向用户的详细说明见 [三枚铜钱起卦使用说明](references/liuyao/three-coin-cast-guide.md)。

用户不需要自行换算 6/7/8/9，只要按第 1 次到第 6 次记录投掷结果，例如“三正、两正一反、一正两反、三反”。起卦时间以开始正式摇动并准备投掷第一爻的时间为准。

### 六爻纳甲

`--lines` 为自下而上的六爻值：`6` 老阴、`7` 少阳、`8` 少阴、`9` 老阳。

```bash
npm run liuyao-chart -- \
  --lines 7,8,7,8,9,6 \
  --date "2026-05-07 12:00" \
  --question "示例问事"
```

### 奇门遁甲

默认入口使用时家转盘口径：

```bash
npm run qimen-chart -- \
  --solar 2026-05-07 \
  --hour 12 \
  --minute 0 \
  --timezone Asia/Shanghai \
  --topic career
```

指定日家、月家或年家：

```bash
npm run qimen-chart -- \
  --solar 2026-05-07 \
  --hour 12 \
  --minute 0 \
  --timezone Asia/Shanghai \
  --qimen-method yuejia
```

开启多方法对照：

```bash
npm run qimen-chart -- \
  --solar 2026-05-07 \
  --hour 12 \
  --minute 0 \
  --timezone Asia/Shanghai \
  --compare-methods \
  --include-kinqimen \
  --include-mingfa \
  --include-taobi \
  --include-yhjs \
  --include-3meta \
  --include-qimen-dunjia \
  --include-kinqimen-ts \
  --include-yinpan-chengming
```

`methodConsensus` 会记录局数、阴阳遁、节气、值符、值使等字段在不同引擎之间是否一致，供 QA 在解释前发现盘法冲突。

### 报告卡

```bash
npm run divination-report -- \
  --system liuyao \
  --lines 7,8,7,8,9,6 \
  --date "2026-05-07 12:00" \
  --topic career \
  --question "示例问事"
```

```bash
npm run divination-report -- \
  --system qimen \
  --solar 2026-05-07 \
  --hour 12 \
  --minute 0 \
  --timezone Asia/Shanghai \
  --topic career
```

### 大六壬

```bash
npm run liuren-chart -- \
  --solar 2026-05-07 \
  --hour 12 \
  --minute 0 \
  --timezone Asia/Shanghai \
  --topic career \
  --question "示例问事"
```

```bash
npm run divination-report -- \
  --system liuren \
  --solar 2026-05-07 \
  --hour 12 \
  --minute 0 \
  --timezone Asia/Shanghai \
  --topic career \
  --question "示例问事"
```

报告卡输出的是结构化结论、关键证据、反证、置信度和边界；自然语言长报告应基于这些字段改写。

---

## 验证与 QA

完整自检：

```bash
npm run verify
```

单项 QA：

```bash
npm run evidence-audit -- --file examples/evidence-card.sample.json
npm run liuyao-audit -- --file .tmp/verify/liuyao-chart.sample.json
npm run liuren-audit -- --file .tmp/verify/liuren-chart.sample.json
npm run report-audit -- --file .tmp/verify/qimen-report.sample.json
npm run report-audit -- --file .tmp/verify/liuren-report.sample.json
npm run idempotency-check -- -- node scripts/qimen-chart.mjs --solar 2026-05-07 --hour 12 --minute 0 --timezone Asia/Shanghai
```

Golden fixtures：

```bash
npm run golden-verify
```

`npm run verify` 会在 `.tmp/verify/` 生成本地验证报告样例。`reports/` 已被忽略，不会进入远程仓库。

---

## Agent 使用原则

正式问事至少需要：

- 具体问题。
- 起卦方式，例如三枚铜钱、手动六爻值、时间起局。
- 起卦时间或用户手动提供的卦。
- 必要时提供地点或时区，用于时间、节气、日月建等计算。

凡是涉及排盘、历法、干支、节气、旬空、动爻、世应、宫位、门星神等数算内容，必须优先由脚本或确定性代码生成。LLM 不应自行心算盘面，也不应补造缺失字段。

---

## 与 Fortune Skill 的边界

`fortune-divination` 和 `fortune-skill` 是两个独立 Skill：

- `fortune-divination`：问事、起卦、六爻、奇门、大六壬。
- `fortune-skill`：八字、紫微、本命盘、大运流年、长期命理报告。

本仓库拥有自己的 calendar helpers 和 Divination schema。`references/fortune-skill-reference/` 可以作为本地开发参考，但该目录被 `.gitignore` 忽略，不是运行时依赖，也不是 public release 的一部分。

---

## 开发文档

开发文档记录在 [docs/](docs/README.md)。根 README 只保留项目描述、安装、运行、验证和安全边界。

第三方依赖、vendored 代码或算法移植的声明记录在 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)；只有用户可见命令、安装方式或项目描述变化时才需要更新根 README。

新增第三方依赖、vendored 代码或算法移植时，至少同步检查：

- [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)
- `package.json`
- `requirements*.txt`
- 对应的 `docs/` 阶段文档
- 本 README 中的安装、使用和验证命令是否仍准确

---

## 安全边界

- 不提交 `reports/` 中的私有报告。
- 不在日志或报告中输出 token、API key、私钥等秘密。
- 不把问事结论写成保证式预测。
- 医疗、法律、财务、投资、婚姻等高风险问题必须提示专业意见优先。
- 证据不足、盘法冲突或方法口径不一致时，应降低置信度或拒绝给出确定判断。
