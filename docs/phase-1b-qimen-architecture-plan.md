# Phase 1B: 奇门遁甲架构与计划

## 目标

Phase 1B 建立奇门遁甲的高质量排盘与局势分析内核。奇门不替代六爻的单事证据链，而是负责时机、方位、外部局势、行动策略。

第一版必须锁定口径。默认建议：

- 时家奇门。
- 转盘。
- 使用本仓库统一时间规范。
- 先支持一种排法，再把流派差异作为显式配置。

第一版默认不混用口径；但支持显式合参：qfdk 主引擎负责时家/日家/月家/年家转盘，Python kinqimen compat 引擎负责拆补、置闰、刻家、金函玉镜日家奇门，qimen-mingfa compat 引擎负责飞盘奇门鸣法，taobi compat 引擎负责转盘茅山法，@yhjs/dunjia 负责时/日/月/年/分家核参，3meta 负责时家转盘和格局计数核参，qimen-dunjia 负责拆补法核参，npm kinqimen TypeScript 引擎负责拆补法和门迫/击刑/暗干/长生运核参，chengming-mobile 算法移植负责阴盘遁甲时局核参。报告必须标记主盘、同引擎对照、兼容引擎对照、research/blocked 流派。

## 参考库确认

| 项目 | 状态 | License | 计划用途 | 代码拷贝 |
| --- | --- | --- | --- | --- |
| [qfdk/qimen](https://github.com/qfdk/qimen) | 未归档；162 stars / 55 forks；2026-03-28 有 push | GitHub license 为 MIT；`package.json` 写 ISC，均为宽松协议但存在元数据不一致 | Phase 1B 主参考；可在完成文件级审查后拷贝核心 `lib/` | 允许拷贝 `lib/*.js`，不拷贝 Web app |
| [kentang2017/kinqimen](https://github.com/kentang2017/kinqimen) | 未归档；60 stars / 32 forks；PyPI `0.0.6.6` | GitHub API 未识别 license；PyPI classifier 标注 MIT，但 `license` 字段为空 | optional/compat 引擎，覆盖拆补、置闰、刻家、金函玉镜日家奇门 | 不拷贝；通过 `npm run setup:python` 安装 |
| [Taogram/taobi](https://github.com/Taogram/taobi) | 未归档；51 stars / 15 forks；npm `0.4.5` | MPL-2.0 | 转盘茅山法 optional/compat 引擎；也可做拆补/均分法对照 | 不拷贝；通过 npm dependency 使用 |
| [qimen-mingfa](https://www.npmjs.com/package/qimen-mingfa) | npm `1.0.28`；GitHub repo `Richardge885/qimen-refactor` | MIT | 飞盘奇门鸣法 optional/compat 引擎 | 不拷贝；通过 npm dependency 使用 |
| [@yhjs/dunjia](https://www.npmjs.com/package/@yhjs/dunjia) | npm `1.0.1` | MIT | 时/日/月/年/分家奇门核参 | 不拷贝；通过 npm dependency 使用 |
| [3meta](https://www.npmjs.com/package/3meta) | npm `2.5.1`；GitHub repo `3metaJun/3meta` | MIT | 时家转盘、九宫格局和格局计数核参 | 不拷贝；通过 npm dependency 使用 |
| [qimen-dunjia](https://www.npmjs.com/package/qimen-dunjia) | npm `2.1.0`；GitHub repo `arc119226/qimen_dunjia` | MIT | 拆补法奇门核参 | 不拷贝；通过 npm dependency 使用 |
| [kinqimen npm](https://www.npmjs.com/package/kinqimen) | npm `0.2.0`；GitHub repo `nolanchan/kinqimen` | MIT | TypeScript 拆补法奇门核参；含门迫、击刑、暗干、长生运 | 不拷贝；通过 npm dependency 使用 |
| [lyboy99/chengming-mobile](https://gitee.com/lyboy99/chengming-mobile) | Gitee 可访问；README 标注阴盘遁甲起局排盘软件 | Mulan PSL v2 | 阴盘时局算法移植；含 TimeDunjia 起局、Dunjia 排地盘/天盘/八神/九星/八门/隐干 | 不整体拷贝；本仓库移植核心算法到单文件 adapter，并记录来源 |

`qfdk/qimen` 没有作为 npm package 发布的明确证据，因此 Phase 1B 如要复用，建议 vendored copy。需要保留上游 commit、license、文件列表和改动记录。

## 计划拷贝范围

仅在实现 Phase 1B 时拷贝下列 `qfdk/qimen` MIT/ISC 宽松协议文件：

```text
lib/bamen.js
lib/bashen.js
lib/constants.js
lib/dipan.js
lib/jiuxing.js
lib/qimen.js
```

不拷贝：

- `app.js`
- `views/`
- `public/`
- `Dockerfile`
- 上游 `package-lock.json`、`pnpm-lock.yaml`
- Express/EJS Web 层

建议本地路径：

```text
packages/qimen/src/vendor/qfdk/
```

拷贝后必须新增本地 README，记录：

- 上游仓库 URL。
- 上游 commit SHA。
- 原 license 状态：GitHub MIT，`package.json` ISC。
- 本地修改列表。
- 不承诺上游 Web app 行为兼容。

## 架构

```text
用户问题 + 起课时间 + 地点/时区
  -> time normalizer
  -> qimen chart engine
  -> normalized qimen JSON
  -> palace evidence builder
  -> strategy/audit rules
  -> Skill response
```

### 输入层

必须字段：

- 起课时间。
- 时区。
- 地点或默认城市。
- 问题类型。

可选字段：

- 用户指定方位。
- 用户指定候选行动时间。
- 用户指定流派口径。

### 排盘层

建议新增：

```text
packages/qimen/
scripts/qimen-chart.mjs
scripts/kinqimen-chart.py
scripts/qimen-mingfa-chart.mjs
scripts/qimen-taobi-chart.mjs
scripts/qimen-yhjs-chart.mjs
scripts/qimen-3meta-chart.mjs
scripts/qimen-dunjia-chart.mjs
scripts/qimen-kinqimen-ts-chart.mjs
scripts/qimen-yinpan-chengming-chart.mjs
```

职责：

- 使用本仓库 `packages/calendar` 做时间、节气、时区和真太阳时边界处理。
- 调用 vendored qfdk 核心逻辑。
- 在显式 `--include-kinqimen` 时调用 optional Python compat wrapper。
- 在显式 `--include-mingfa` 时调用 optional qimen-mingfa wrapper。
- 在显式 `--include-taobi` 时调用 optional taobi wrapper。
- 在显式 `--include-yhjs` 时调用 optional @yhjs/dunjia wrapper。
- 在显式 `--include-3meta` 时调用 optional 3meta wrapper。
- 在显式 `--include-qimen-dunjia` 时调用 optional qimen-dunjia wrapper。
- 在显式 `--include-kinqimen-ts` 时调用 optional npm kinqimen wrapper。
- 在显式 `--include-yinpan-chengming` 时调用 optional chengming-mobile 阴盘算法移植 wrapper。
- 生成 `methodConsensus`：对主盘、同引擎对照、兼容引擎对照的局数、阴阳、值符、值使、节气做机器可读合参差异矩阵。
- 输出统一 JSON。
- 将流派口径写入 `method`，禁止隐式切换。

### 标准 JSON

Phase 1B 的标准输出至少包含：

```json
{
  "schemaVersion": "fortune-divination.qimen.v1",
  "system": "qimen-dunjia",
  "method": {
    "family": "shijia",
    "plate": "zhuanpan",
    "solarTermRule": "project-default",
    "source": "qfdk/qimen"
  },
  "time": {
    "askedAt": "",
    "timezone": "",
    "solarTerm": "",
    "ju": "",
    "yinYang": ""
  },
  "global": {
    "zhifu": "",
    "zhishi": "",
    "xunkong": [],
    "horse": null
  },
  "palaces": [],
  "audit": {
    "sourceLibrary": "qfdk/qimen",
    "sourceCommit": "",
    "warnings": []
  }
}
```

每个 palace 至少包含宫位、地盘、天盘、八门、九星、八神、暗干、空亡、门星神组合。

## 工程任务

### Milestone 1: 上游审查与拷贝

- [x] 固定 `qfdk/qimen` commit SHA。
- [x] 读取并保存上游 `LICENSE` 与 `package.json` license 差异说明。
- [x] 拷贝 `lib/*.js` 到 `packages/qimen/src/vendor/qfdk/`。
- [x] 删除或隔离任何 Web server 依赖。
- [x] 新增本地 vendor notice。

### Milestone 2: ESM 适配

- [x] 将 CommonJS 或旧式导出包装为本仓库 ESM CLI。
- [x] 不在 vendor 文件中做大改，优先写 adapter。
- [x] 输出标准化 Qimen chart JSON。
- [x] 对异常日期、非法时间给出确定性错误。

### Milestone 3: 标准化与证据节点

- [x] 建立九宫标准数组，宫位顺序必须固定。
- [x] 将八门、九星、八神、天盘、地盘映射到统一字段。
- [x] 建立 `evidenceNodes[]`：宫位、门、星、神、干、空亡、值符值使均可成为证据。
- [x] 建立 `counterEvidence[]`：记录 Phase 1B 固定口径限制。
- [x] 建立 `externalMethodVariants[]`：记录 kinqimen compat 引擎输出、global、palaces 和 audit。
- [x] 将飞盘奇门鸣法接入 `externalMethodVariants[]`，并保持与转盘主盘隔离。
- [x] 将 taobi 茅山法接入 `externalMethodVariants[]`，并保持与 qfdk/kinqimen 口径并列标注。
- [x] 将 npm kinqimen TypeScript 拆补法接入 `externalMethodVariants[]`，并保留门迫、击刑、暗干、长生运字段。
- [x] 将 chengming-mobile 阴盘时局算法移植接入 `externalMethodVariants[]`，并保留起局 countList、隐干、门迫、击刑、入墓字段。

### Milestone 4: Golden cases

- [ ] 至少收集 10 个公开盘例。
- 覆盖阴遁、阳遁、节气切换前后、旬空、值符值使变化。
- 使用 qfdk 原始输出作为第一轮 golden case。
- [x] 使用 kinqimen、qimen-mingfa、taobi 做显式 compat 对照，不作为 qfdk 主盘正确性唯一来源。

### Milestone 5: Skill 集成

- [x] 更新 `SKILL.md`，加入奇门触发词与信息收集。
- [x] 输出策略卡片：局势判断、可用方位、避忌方位、反证边界。
- 对“方位/时机建议”增加现实约束，不做保证式断言。

## 风险与约束

- 奇门流派差异大，Phase 1B 必须少开口径。
- `qfdk/qimen` license 元数据存在 MIT/ISC 不一致，需要在 notice 中明示。
- `kinqimen` PyPI classifier 与 GitHub license 状态不一致；当前只作为 optional PyPI dependency，不拷贝源码，并在 notice 中记录。
- MPL-2.0 项目可以纳入自用项目，但应优先作为隔离依赖并保留 notice；如后续决定整体切 MPL-2.0，需要同步更新 LICENSE、package metadata 和 Third-Party Notice。
