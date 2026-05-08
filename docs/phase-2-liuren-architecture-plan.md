# Phase 2: 大六壬架构与计划

## 目标

Phase 2 建立大六壬高阶问事系统。大六壬不进入 Phase 1 主开发，但 Phase 1 期间需要同步做研究准备、盘例整理和口径确认。

大六壬的核心价值是精密事件结构：

- 四课。
- 三传。
- 天地盘。
- 十二天将。
- 月将。
- 昼夜贵人。
- 课体格局。
- 神煞与旺相休囚。

Phase 2 的目标不是快速给出玄断，而是做成可追溯的结构化问事引擎。

## 参考库确认

| 项目 | 状态 | License | 计划用途 | 代码拷贝 |
| --- | --- | --- | --- | --- |
| [kentang2017/kinliuren](https://github.com/kentang2017/kinliuren) | 未归档；93 stars / 34 forks；PyPI `0.1.2.9` | GitHub MIT；PyPI classifier 标注 MIT | Phase 2 主候选依赖 | 不拷贝，优先 `pip install kinliuren==0.1.2.9` 调用 |
| `daliuren-lib` | npm `0.2.1` | npm metadata 未声明 license | Phase 2 规则核参依赖；按月将、日干支、时支复算四课三传 | 不拷贝，npm runtime dependency |
| [d1210182010/daliurenpython-zh-tw](https://github.com/d1210182010/daliurenpython-zh-tw) | 未归档；17 stars / 5 forks | GitHub 未声明 license | 规则、盘例、术语研究 | 不拷贝、不作为依赖 |
| [wlhyl/dalurenpython](https://github.com/wlhyl/dalurenpython) | 已归档；30 stars / 13 forks | GitHub 未声明 license | 历史实现参考 | 不拷贝、不作为依赖 |

`kinliuren` 的 PyPI quickstart 以 `Liuren(節氣, 日干支, 時干支)` 为核心输入，这意味着本仓库需要先可靠计算节气、日干支、时干支，再进入六壬排盘。

## 架构

```text
用户问题 + 起课时间 + 地点/时区
  -> calendar/time normalizer
  -> liuren input resolver
  -> kinliuren adapter
  -> normalized liuren JSON
  -> lesson/transmission evidence builder
  -> audit rules
  -> Skill response
```

### 输入层

必须字段：

- 起课时间。
- 时区。
- 地点或默认城市。
- 问题类型。

内部派生字段：

- 节气。
- 月将。
- 日干支。
- 时干支。
- 昼夜。
- 贵人顺逆。

需要明确口径：

- 子时跨日规则。
- 节气换将规则。
- 昼夜贵人分界。
- 月将取法。
- 三传取法。

### 排盘层

建议新增：

```text
scripts/liuren-chart.py
scripts/liuren-chart.mjs
packages/liuren/
```

`scripts/liuren-chart.py`：

- 调用 `kinliuren`。
- 接收已解析或待解析的节气、日干支、时干支。
- 输出原始结果和标准结果。

`scripts/liuren-chart.mjs`：

- 复用本仓库 calendar helper。
- 计算节气、日干支、时干支。
- 调用 Python wrapper。
- 管理错误码与 JSON stdout。

`packages/liuren`：

- 标准字段映射。
- 课传证据节点。
- 规则审计。
- golden case fixtures。

### 标准 JSON

Phase 2 的标准输出至少包含：

```json
{
  "schemaVersion": "fortune-divination.liuren.v1",
  "system": "da-liu-ren",
  "method": {
    "source": "kinliuren",
    "sourceVersion": "0.1.2.9",
    "solarTermRule": "project-default",
    "dayBoundaryRule": "project-default"
  },
  "time": {
    "askedAt": "",
    "timezone": "",
    "solarTerm": "",
    "dayGanzhi": "",
    "hourGanzhi": "",
    "monthGeneral": "",
    "dayNight": ""
  },
  "chart": {
    "fourLessons": {},
    "threeTransmissions": {},
    "heavenEarthPlate": {},
    "heavenGenerals": [],
    "patterns": [],
    "spirits": []
  },
  "audit": {
    "warnings": [],
    "unresolvedRules": []
  }
}
```

## 工程任务

### Milestone 0: Phase 1 期间研究准备

- 建立 `references/liuren/`。
- 收集术语表：四课、三传、十二天将、月将、贵人、课体、神煞。
- 收集公开盘例，区分“典籍盘例”和“开源库盘例”。
- 为每个盘例记录时间、节气、日干支、时干支、月将、输出来源。
- 列出尚未确认的口径，不把不确定规则写死进代码。

### Milestone 1: 依赖与协议落地

- [x] 新增 Python 依赖锁定：`kinliuren==0.1.2.9`。
- [x] 记录 `kinliuren` GitHub MIT 与 PyPI MIT classifier。
- [x] 明确不拷贝 `daliurenpython-zh-tw` 和 `wlhyl/dalurenpython`。
- 若使用无 license 项目盘例，只保留人工整理后的结果和来源链接，不复制代码或大段原文。

### Milestone 2: 历法输入解析

- [x] 复用 `packages/calendar` 与 `lunar-javascript`。
- [x] 补齐日干支、时干支、节气边界、农历月和节气输入。
- [ ] 对子时跨日提供显式参数。
- [x] 对节气临界时间输出 warning。

### Milestone 3: kinliuren adapter

- [x] 新增 `scripts/liuren-chart.py`。
- [x] 新增 `scripts/liuren-chart.mjs`。
- [x] 将 `kinliuren` 原始输出保存到 `raw` 字段。
- [x] 将四课、三传、天地盘、天将、格局标准化。

### Milestone 4: 证据链与审计

- [x] 建立 `evidenceNodes[]`：每个节点必须指向四课、三传、天将、地支、格局或神煞。
- [x] 建立 `counterEvidence[]`：记录传课不清、课体冲突、神煞只作辅证、口径不确定等限制。
- [x] 建立置信度拆解：历法可靠度、课传清晰度、格局一致性、反证强度。
- [x] 新增 `packages/liuren/src/chart-audit.mjs` 与 `scripts/liuren-audit.mjs`。
- [x] 新增贼克、比用、涉害、遥克、昴星、别责、八专、伏吟、返吟 golden cases。
- [x] 新增外部公开来源盘例登记与 source-backed golden cases。
- [x] 新增 `daliuren-lib` ruleConsensus，对课体族、三传和四课做第二实现核参。
- 健康、财务、法律相关问题强制输出现实边界。

### Milestone 5: Skill 集成

- [x] 更新 `SKILL.md`，加入大六壬触发词。
- [x] 输出高阶问事卡片：事件结构、主传逻辑、课体格局、现实建议、反证边界。
- 不与六爻/奇门混断，除非用户明确要求合参。

## 深入研究清单

- 月将：节气换将与中气换将口径。
- 贵人：昼夜贵人与顺逆布将规则。
- 四课：日干、日支、上神、阴神的确定规则。
- 三传：贼克、比用、涉害、遥克、昴星、别责、八专、伏吟、返吟等取传法。
- 课体：元首、重审、知一、涉害、遥克、昴星、别责、八专等格局标签。
- 天将：贵人、螣蛇、朱雀、六合、勾陈、青龙、天空、白虎、太常、玄武、太阴、天后。
- 应期：以传课、干支、合冲刑害、空亡、墓绝作为证据，不直接输出绝对日期。

## 风险与约束

- 大六壬体系复杂，必须先做研究和 golden cases。
- `kinliuren` 输入依赖外部历法解析，本仓库不能把日干支、节气计算责任推给 LLM。
- 无 license 项目只能做研究参考。
- Phase 2 不应阻塞 Phase 1，但 Phase 1 需要提前沉淀日干支、节气、证据节点抽象。
