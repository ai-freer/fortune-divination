# Phase 2 高质量完整产品推进计划

本计划用于把 `fortune-divination` 从“可执行/可验证”推进到“Phase 2 高质量完整产品”。执行方式固定为 PDCA：每个 cycle 必须有计划、实现、检查、修正和 Tracker 记录。

## Final Goal

Phase 2 完整产品应满足：

- 六爻、奇门、大六壬三套系统都可独立排盘、审计、生成 report card。
- 大六壬具备主引擎、外部盘例、规则卡和至少一个核参路径。
- 资料库不依赖外链运行；外部资料被整理为本地 source card、rule card、case JSON。
- 所有解释层输出都来自结构化 chart facts、evidence nodes、counter evidence 和 confidence breakdown。
- `npm run verify`、`npm run golden-verify` 是必须通过的最低质量门。

## P0: Phase 2 大六壬完整性

### P0.1 第二引擎 / 规则核参

任务：

- 搜索 PyPI、npm、GitHub 和公开源码，确认可用的大六壬第二实现。
- [x] 若找到可直接依赖的实现，新增 compat wrapper / rule-consensus path。
- [x] 接入 `daliuren-lib`，用 `月将 + 日干支 + 时支` 对 `kinliuren` 输出做规则级核参。
- [x] 输出 `ruleConsensus`，记录课体族、初传、中传、末传和四课的吻合度。
- [ ] 继续寻找更完整的第二排盘引擎，用于天将、神煞、天地盘全字段核参。

验收：

- [x] 大六壬 chart JSON 出现 `ruleConsensus`。
- [x] 至少覆盖贼克、比用、遥克、昴星、别责、八专、伏吟、返吟。
- [x] audit 要求 `ruleConsensus` 存在并具备 checked fields/conflicts/summary。
- [ ] 对冲突 source case 输出 pending registry 和差异报告。

### P0.2 断案卡与外部盘例扩展

任务：

- 将《大六壬断案疏正》类资料整理为本地 source dossier。
- 只提取 agent 有用字段：问题、时间/课式、月将、日干支、时支、四课、三传、断语依据、应验/反证。
- [x] 形成 `references/liuren/cases/*.json`。
- [x] 可复现且与引擎一致的进入 golden；不一致进入 pending registry。

验收：

- [x] 至少 10 条本地 source case / 断案候选卡。
- [x] 至少 5 条 source-backed golden。
- [x] 每个 case set 有 `sourceId`、`sourceCard`；每条 case 有 `status`、normalized `input`、`expected`。
- [ ] 《大六壬断案疏正》专项断案 dossier 继续扩展为独立 case set。

### P0.3 大六壬口径参数化

任务：

- [x] 子时跨日规则参数化：`lunar-default`、`late-zi-next-day`、`explicit-day-ganzhi`。
- [x] 月将换将规则参数化：`month-general-direct`、`prev-jie`、`prev-qi/canonical-qi`。
- [x] 贵人口径合参：`classic`、`grouped` 同时输出对照。

验收：

- [x] chart JSON 记录所有口径。
- [x] report card 明确列出影响结论的口径差异。
- [x] 子时边界样例进入 golden。

## P1: Phase 1A/1B 深度补强

### P1.1 六爻规则卡和 golden 扩展

任务：

- [x] 整理当前已实现结构规则为 agent-optimized rule cards。
- 补充旺衰、入墓、绝处逢生、合处逢冲、冲中逢合、化进化退、反吟伏吟、用神伏藏等结构标签。
- [x] 增加静卦、独发、多动、用神空亡、世应冲合、六合、六冲、游魂、归魂等 golden。

验收：

- 六爻 chart audit 覆盖新增结构字段。
- report audit 要求新增关键证据进入 keyEvidence。
- [x] golden 覆盖核心结构断法标签。
- 经典细则 rule cards 继续作为后续扩展：旺衰、入墓、绝处逢生、化进化退、伏神。

### P1.2 奇门经典流派 source-backed golden

任务：

- [x] 为飞盘、茅山、阴盘、拆补、置闰、日家、刻家分别整理 source cards。
- [x] 将典型流派差异转成 methodComparison / methodConsensus 解释。
- [x] 增加节气边界、阴阳遁切换、值符值使变化、空亡、马星 golden。

验收：

- [x] 每个主流流派至少一个 source-backed golden / source-card-linked golden。
- [x] all-engine consensus 报告能自然解释冲突，而不是只列字段差异。

## P2: 产品化与最终质量门

### P2.1 统一报告 Schema

任务：

- [x] 建立三系统统一 report schema：
  - `chartFacts`
  - `interpretationBasis`
  - `counterEvidence`
  - `confidence`
  - `realityBoundary`
- [x] 旧 report card 保持兼容，新增统一字段。

验收：

- [x] report audit 对三系统统一字段强校验。
- 健康、法律、投资、婚姻等高风险问题触发更严格边界。

### P2.2 资料库索引

任务：

- [x] 建立 `references/index.json` 和分系统索引。
- [x] 每个 source card、rule card、case JSON 都可被机器发现。
- [x] 增加 source registry audit。

验收：

- [x] 新增 `npm run source-audit`。
- [x] verify 纳入 source-audit。

### P2.3 最终完整产品质量门

任务：

- [x] 建立 `npm run product-verify`。
- [x] 汇总 chart audit、report audit、source audit、golden、idempotency。
- [x] 输出本地 QA 报告到 `reports/verify/product-summary.json`。

验收：

- [x] `npm run product-verify` 通过。
- README 只保留用户命令；计划仍留在 docs。
- Tracker 标记 Phase 2 quality completion。

## PDCA Cadence

每轮 cycle 必须：

- Plan: 写明 scope、risk、impact、files。
- Do: 小步实现。
- Check: 至少跑相关 focused check；影响公共行为时跑 `npm run verify` 和 `npm run golden-verify`。
- Act: 修复失败项，更新 docs/tracker。
- Report: 输出当前完成项、剩余缺口、下一轮入口。
