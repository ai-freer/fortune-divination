# Phase 1A: 六爻纳甲架构与计划

## 目标

Phase 1A 建立六爻纳甲的可审计问事内核。系统必须先完成结构化排盘，再由 Skill 根据证据节点做判断，不允许让 LLM 自行推导基础盘面。

六爻纳甲在 Phase 1 中承担主线能力：

- 面向一个具体问题。
- 输出本卦、变卦、动爻、世应、用神、六亲、六神、纳甲、五行、月建、日辰、旬空。
- 每条判断都能落到具体爻位、用神、日月力量或冲合生克关系。
- 输出反证、边界条件、置信度来源，避免绝对断事。

## 参考库确认

| 项目 | 状态 | License | 计划用途 | 代码拷贝 |
| --- | --- | --- | --- | --- |
| [bopo/najia](https://github.com/bopo/najia) | GitHub 未归档；40 stars / 12 forks；PyPI `najia 2.0.1` | MIT | Phase 1A 主要排盘候选依赖 | 不拷贝，优先 `pip install najia==2.0.1` 调用 |
| [realzhangliu/liuyao](https://github.com/realzhangliu/liuyao) | 已归档；22 stars / 18 forks | GitHub 未声明 license | 历史行为参考、人工对照 | 不拷贝、不作为依赖 |

`bopo/najia` 的 PyPI 元数据声明 MIT，并列出依赖 `click`、`arrow`、`jinja2`、`lunar-python`。实际引入前需要把这些依赖及其 license 写入第三方 notice。

## 架构

```text
用户问题 + 起卦方式
  -> input-normalizer
  -> liuyao-chart adapter
  -> normalized liuyao JSON
  -> evidence builder
  -> audit rules
  -> Skill response
```

### 输入层

必须支持两类起卦输入：

- 手动输入六爻结果：用户给出六爻阴阳、动爻，系统只负责装卦。
- 三枚铜钱起卦：复用现有 `packages/coin` 和 `scripts/coin-cast.mjs`，记录每爻投掷结果。

后续可选支持时间起卦，但不放入 Phase 1A 的必需范围。

### 排盘层

建议新增 Python 包装脚本，保持现有 Node.js skill 通过 exec 调用：

```text
scripts/liuyao-chart.py
```

职责：

- 调用 `najia`。
- 接收标准输入参数。
- 输出 JSON 到 stdout。
- 日志和错误输出到 stderr。
- 不输出用户隐私原文。

建议后续新增 Node.js 入口：

```text
scripts/liuyao-chart.mjs
```

职责：

- 校验 CLI 参数。
- 调用 Python wrapper。
- 统一错误码。
- 为 agent 提供稳定命令接口。

### 标准 JSON

Phase 1A 的标准输出至少包含：

```json
{
  "schemaVersion": "fortune-divination.liuyao.v1",
  "system": "liuyao-najia",
  "question": {
    "topic": "career",
    "askedAt": "2026-05-07T12:00:00+08:00",
    "timezone": "Asia/Shanghai"
  },
  "cast": {
    "method": "manual|three-coin",
    "lines": []
  },
  "calendar": {
    "solarDate": "",
    "ganzhiDay": "",
    "monthJian": "",
    "dayChen": "",
    "xunkong": []
  },
  "hexagrams": {
    "primary": {},
    "changed": {}
  },
  "lines": [],
  "relations": {
    "shi": null,
    "ying": null,
    "yongshen": [],
    "movingLines": [],
    "conflicts": [],
    "combinations": [],
    "backRelations": []
  },
  "audit": {
    "sourceLibrary": "bopo/najia",
    "sourceVersion": "2.0.1",
    "warnings": []
  }
}
```

字段名后续可以调整，但必须保持 JSON-first，且每条解释能回指 `fieldPath`。

## 工程任务

### Milestone 1: 依赖与协议落地

- [x] 新增 `requirements.txt` 或等价 Python 依赖文件，锁定 `najia==2.0.1`。
- [x] 记录 `najia`、`click`、`arrow`、`jinja2`、`lunar-python` 的 license。
- 明确不拷贝 `realzhangliu/liuyao` 代码。
- [x] 项目级 license 已改 MIT，并确认本仓库原创内容发布边界。

### Milestone 2: 排盘 CLI

- [x] 新增 `scripts/liuyao-chart.py`。
- [x] 新增 `scripts/liuyao-chart.mjs` 作为稳定入口。
- [x] 支持 `--method manual`；三枚铜钱结果可通过 `--lines 6,7,8,9...` 接入。
- [x] 对输入缺失、非法爻值、日期缺失给出确定性错误。

### Milestone 3: 标准化与审计

- [x] 新增 `packages/liuyao` 存放标准化、字段映射、证据节点构造和 chart audit。
- [x] 建立 `evidenceNodes[]`：每个节点包含 `system`、`fieldPath`、`lineIndex`、`polarity`、`weight`、`reason`。
- [x] 建立 `counterEvidence[]`：记录当前用神未实现等约束。
- [x] 建立 `confidenceBreakdown`：拆成排盘可靠度、用神清晰度、日月支持度。

### Milestone 4: 测试

- Golden cases 覆盖静卦、单动爻、多动爻、六冲、六合、归魂、游魂、旬空；报告必须输出可审计的 `structuralTags`，不能只依赖卦名文本。
- 对比 `najia` 原始输出与标准 JSON。
- 对现有 `scripts/coin-cast.mjs` 做回归测试，确保三枚铜钱结果可复现。
- 最小验证命令优先使用 `npm run verify`，后续增加 `npm run verify:liuyao`。

### Milestone 5: Skill 集成

- 更新 `SKILL.md`，加入六爻触发词和信息收集流程。
- 输出结构化判断卡片：主判断、证据节点、反证、时效边界、行动建议。
- 明确非医疗、非法律、非投资承诺边界。

## 风险与约束

- `najia` 最近 PyPI 发布在 2023 年，稳定但活跃度有限。
- 六爻解释层容易过度发挥，必须强制引用字段证据。
- 起卦方式必须保留 provenance，否则后续 audit 无法判断输入可靠度。
- 如果 `najia` 输出字段不能满足用神和日月细节，需要在本仓库独立补充规则，而不是改写第三方库。
