# 奇门遁甲经典流派与 Phase 1B 口径

本文件是工程规则摘要，不复制第三方大段原文。用途是把流派差异转成可审计字段，供 `scripts/qimen-chart.mjs` 和报告卡片引用。

## 当前已实现

- `zhuanpan-shijia-qfdk`：时家转盘，使用 vendored `qfdk/qimen` core。
- 输出九宫、地盘、天盘、八门、九星、八神、暗干、值符、值使、旬空、马星。
- 报告必须声明该口径，不混用飞盘、阴盘、置闰、拆补或茅山法断语。

## 需要纳入注册表的经典口径

| ID | 名称 | 当前状态 | 说明 |
| --- | --- | --- | --- |
| `zhuanpan-shijia-qfdk` | 时家转盘 | implemented | Phase 1B 默认盘法 |
| `zhuanpan-rijia-qfdk` | 日家转盘(qfdk) | implemented | qfdk 同引擎对照盘，不等同于金函玉镜 |
| `zhuanpan-nianjia-qfdk` | 年家转盘(qfdk) | implemented | qfdk 同引擎宏观对照盘 |
| `zhuanpan-yuejia-qfdk` | 月家转盘(qfdk) | blocked | 本地验证 qfdk 月家路径报错，暂不纳入合参 |
| `zhuanpan-chaibu` | 转盘拆补法 | research | 现代常见定局法，需补 golden cases |
| `zhuanpan-zhirun` | 转盘置闰法 | research | 与拆补法在节气/三元处理上可能起出不同局 |
| `maoshan` | 茅山法 | research | 常被列为转盘定局法之一，需确认节气边界 |
| `feipan` | 飞盘奇门 | research | 与转盘是不同排布体系，不应混断 |
| `jinghan-yujing` | 金函玉镜日家奇门 | research | 日家奇门方向，可后续参考 kinqimen |
| `kejia-qimen` | 刻家奇门 | research | 更细时间颗粒度，需要独立验证 |

## v1 基础规则

- 八门：开、休、生为主要支持；景为偏中性/展示；伤、杜、死、惊为挑战。
- 三奇：乙、丙、丁作为支持性证据。
- 六仪：戊、己、庚、辛、壬、癸作为结构性证据，不单独定吉凶。
- 八神：值符、太阴、六合、九地、九天偏支持；腾蛇、白虎、玄武偏挑战。
- 九星：天心、天辅、天英、天任偏策略支持；天蓬、天芮、天柱多提示压力或风险。
- 空亡：降低宫位可用度。
- 马星：提示变动、移动、转换；在 travel topic 下权重更高。
- 值符/值使：全局核心证据点，必须在报告中出现。

## 资料来源

- qfdk/qimen: https://github.com/qfdk/qimen
- kinqimen: https://github.com/kentang2017/kinqimen
  - README 标注支持时家奇门、刻家奇门、金函玉镜日家奇门，以及拆补/置闰时家奇门。
  - 本地 Python 3.12 验证中，`kinqimen==0.0.6.6` 依赖 `ephem==4.1.3`，后者构建失败；暂不作为默认 runtime dependency。
- Taogram/taobi: https://github.com/Taogram/taobi
  - README 标注支持自定义拆补法、茅山法、均分法；飞盘仍在 TODO/待更新范围。
- qimen-go: https://github.com/deminzhang/qimen-go
  - README 标注转盘/飞盘/鸣法排盘，可作为后续 Go 侧行为对照。
- 公开资料中常见分类：转盘/飞盘、拆补/置闰/茅山、时家/日家/刻家。
