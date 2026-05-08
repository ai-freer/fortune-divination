# 大六壬外部盘例来源登记

本文件登记公开来源、agent-optimized extraction 文件、可复现输入和核参状态。项目内保存的是可执行规则/盘例资料，不依赖外链运行，也不复制整篇现代来源文本。

## Sources

| Source | URL | Use |
| --- | --- | --- |
| 玄霖易学：大六壬之九宗门 | `references/liuren/sources/xuanlin-nine-methods.md` | 九宗门示例盘例来源；已用于 source-backed golden cases |
| 月将换将口径参考 | `references/liuren/sources/month-general-rule.md` | 月将按气换将口径整理；用于 `--month-general` 映射 |
| 玄霖九宗门结构化盘例 | `references/liuren/cases/xuanlin-nine-methods.json` | 可执行盘例表；golden command 使用本地 `source-id/source-card` |
| 待核参盘例 | `references/liuren/cases/pending-cross-checks.json` | 来源口径与当前引擎输出不一致的盘例；不进入 golden |
| 易学天地：六壬起课九宗门贼克法 | `references/liuren/sources/zeike-method.md` | 贼克法规则卡；用于 agent 判断规则优先级 |
| 太白童子新浪博客：三传速查表 | `references/liuren/sources/transmission-method-index.md` | 九宗门路由索引；用于 agent 选择规则分支 |
| 新浪博客转载：大六壬入门基础知识 | external registry only | 月将按气换将口径参考；已整理为本地 source card |
| Public PDF excerpt: The Complete Works of Chinese Astrology - Da Liu Ren | external registry only | 英文资料中关于月将与中气换将的交叉参考；已整理为本地 source card |
| 大六壬断案疏正 PDF | https://www.etaoist.org/taoist/images/1104/201216.pdf | 断案类课格来源候选；后续用于占案级 source registry |

## Source-backed Golden Cases

这些盘例已进入 `examples/golden/manifest.json`，并通过 `npm run golden-verify` 回归。

| Golden id | Source case | Normalized input | Expected family |
| --- | --- | --- | --- |
| `liuren-source-xuanlin-zeike-bingxu` | 丙戌日子将酉时 | `--month-general 子 --day-ganzhi 丙戌 --hour-branch 酉` | 贼克 / 重审 |
| `liuren-source-xuanlin-zeike-yuanshou-dingchou` | 丁丑日亥将卯时 | `--month-general 亥 --day-ganzhi 丁丑 --hour-branch 卯` | 贼克 / 元首 |
| `liuren-source-xuanlin-biyong-renchen` | 壬辰日辰将巳时 | `--month-general 辰 --day-ganzhi 壬辰 --hour-branch 巳` | 比用 / 知一 |
| `liuren-source-xuanlin-biyong-yinday-xinsi` | 辛巳日寅将戌时 | `--month-general 寅 --day-ganzhi 辛巳 --hour-branch 戌` | 比用 / 知一 |
| `liuren-source-xuanlin-yaoke-renchen` | 壬辰日申将巳时 | `--month-general 申 --day-ganzhi 壬辰 --hour-branch 巳` | 遥克 / 蒿矢 |
| `liuren-source-xuanlin-yaoke-tanshe-gengxu` | 庚戌日亥将申时 | `--month-general 亥 --day-ganzhi 庚戌 --hour-branch 申` | 遥克 / 弹射 |
| `liuren-source-xuanlin-maoxing-wushen` | 戊申日辰将卯时 | `--month-general 辰 --day-ganzhi 戊申 --hour-branch 卯` | 昴星 / 虎视 |
| `liuren-source-xuanlin-bieze-bingchen` | 丙辰日午将巳时 | `--month-general 午 --day-ganzhi 丙辰 --hour-branch 巳` | 别责 |
| `liuren-source-xuanlin-bieze-yinday-xinyou` | 辛酉日辰将巳时 | `--month-general 辰 --day-ganzhi 辛酉 --hour-branch 巳` | 别责 / 不备 |
| `liuren-source-xuanlin-bazhuan-jiayin` | 甲寅日寅将巳时 | `--month-general 寅 --day-ganzhi 甲寅 --hour-branch 巳` | 八专 |
| `liuren-source-xuanlin-fuyin-yichou` | 乙丑日子将子时 | `--month-general 子 --day-ganzhi 乙丑 --hour-branch 子` | 伏吟 |
| `liuren-source-xuanlin-fanyin-bingxu` | 丙戌日申将寅时 | `--month-general 申 --day-ganzhi 丙戌 --hour-branch 寅` | 返吟 |

## Engineering Notes

- 外部盘例通常给“月将、日干支、时支”，未必给完整公历时间；因此 `scripts/liuren-chart.mjs` 支持 `resolved-classic-case` input mode。
- `--hour-branch` 会按五鼠遁由 `--day-ganzhi` 推导时干支，避免 LLM 心算。
- `--month-general` 会映射为 kinliuren 可接受的 canonical qi：例如子将 -> 大寒，亥将 -> 雨水。
- 若来源盘例和 `kinliuren` 输出不一致，先登记为待核参，不直接进入 golden。

## Pending Cross-checks

- 涉害课 pending case 已进入 `references/liuren/cases/pending-cross-checks.json`。
- 阴日八专 pending case 已进入 `references/liuren/cases/pending-cross-checks.json`。
- 下一步需要引入第二个大六壬实现或典籍盘例表，形成 multi-engine / multi-source consensus。
