# 第三方依赖、代码拷贝与协议计划

本文件记录计划中的第三方依赖、参考项目、代码拷贝边界和协议策略。它是工程 notice 草案，不是法律意见。

## 项目级协议

当前项目级协议为：

```json
{
  "license": "MIT"
}
```

项目 owner 已确认 `packages/calendar/` 中从 `fortune-skill` 搬来的 helper 是其原创代码，并允许在本仓库中重新授权为 MIT。因此本仓库原创代码、文档、脚本、prompt 和 skill 材料按 MIT 发布。

约束：

- 不拷贝无 license 项目代码。
- MIT 只覆盖本仓库原创内容和已获授权重新发布的内容。
- 第三方依赖、未来 vendored source 和引用材料保留各自原始协议或权利状态。

## 当前已存在依赖

| Component | Source | License | Current use |
| --- | --- | --- | --- |
| `lunar-javascript` | https://github.com/6tail/lunar-javascript | MIT | 当前 `package.json` 直接依赖，用于历法相关能力 |
| `daliuren-lib==0.2.1` | https://www.npmjs.com/package/daliuren-lib | npm metadata 未声明 license | 当前 `package.json` 直接依赖，用于 Phase 2 大六壬规则核参 |
| `najia==2.0.1` | https://pypi.org/project/najia/ / https://github.com/bopo/najia | MIT | 当前 `requirements.txt` 直接依赖，用于 Phase 1A 六爻纳甲排盘 |
| `kinliuren==0.1.2.9` | https://pypi.org/project/kinliuren/ / https://github.com/kentang2017/kinliuren | MIT | 当前 `requirements.txt` 直接依赖，用于 Phase 2 大六壬排盘 |

当前已存在的内部代码拷贝：

| Source | Local path | Status |
| --- | --- | --- |
| `fortune-skill` calendar helpers | `packages/calendar/` | owner 确认为原创代码，已允许在本仓库按 MIT 重新授权；不作为 runtime dependency |

## Phase 1A: 六爻纳甲

### 允许依赖

| Component | Source | License status | Action |
| --- | --- | --- | --- |
| `najia==2.0.1` | https://pypi.org/project/najia/ / https://github.com/bopo/najia | MIT | 可作为 Python runtime dependency |
| `click` | PyPI | 待引入时确认 | `najia` transitive/direct dependency |
| `arrow` | PyPI | 待引入时确认 | `najia` transitive/direct dependency |
| `jinja2` | PyPI | 待引入时确认 | `najia` transitive/direct dependency |
| `lunar-python` | PyPI | 待引入时确认 | `najia` transitive/direct dependency |

### 禁止拷贝

| Component | Reason |
| --- | --- |
| `realzhangliu/liuyao` | GitHub 未声明 license，且仓库已归档 |

## Phase 1B: 奇门遁甲

### 允许拷贝候选

`qfdk/qimen` 的 GitHub license 为 MIT，`package.json` 写 ISC。二者均为宽松协议，但 notice 必须记录差异。

计划只拷贝：

```text
lib/bamen.js
lib/bashen.js
lib/constants.js
lib/dipan.js
lib/jiuxing.js
lib/qimen.js
```

计划不拷贝：

```text
app.js
views/
public/
Dockerfile
package-lock.json
pnpm-lock.yaml
```

拷贝前必须完成：

- 固定上游 commit SHA。
- 保存上游 license。
- 建立本地 vendor README。
- 记录本地改动。
- 确认不引入 Express/EJS Web 层。

### 仅研究参考

| Component | License status | Reason |
| --- | --- | --- |
| `kentang2017/kinqimen` | GitHub 未识别 license；PyPI classifier 标注 MIT，但 `license` 字段为空 | 协议元数据不一致，暂不直接依赖或拷贝 |
| `Taogram/taobi` | MPL-2.0 | 可隔离依赖或行为对照，不混入核心源文件 |

Runtime note:

- `kinqimen==0.0.6.6` was tested as a second Qimen engine candidate.
- It depends on `ephem==4.1.3`, which failed to build under the local Python 3.12 environment.
- It remains a research reference until the dependency/runtime issue is resolved.

## Phase 2: 大六壬

### 允许依赖

| Component | Source | License status | Action |
| --- | --- | --- | --- |
| `kinliuren==0.1.2.9` | https://pypi.org/project/kinliuren/ / https://github.com/kentang2017/kinliuren | GitHub MIT；PyPI classifier MIT | 可作为 Python runtime dependency |

### 仅研究参考

| Component | License status | Reason |
| --- | --- | --- |
| `d1210182010/daliurenpython-zh-tw` | GitHub 未声明 license | 不拷贝、不作为依赖，仅可人工研究盘例和术语 |
| `wlhyl/dalurenpython` | GitHub 未声明 license，且仓库已归档 | 不拷贝、不作为依赖，仅可人工研究 |

## Third-Party Notice 模板

正式引入依赖或拷贝代码后，新增或更新根目录 `THIRD_PARTY_NOTICES.md`：

```markdown
# Third-Party Notices

This file is an engineering notice, not legal advice.

## Direct Runtime Dependencies

| Component | Source | License | Use |
| --- | --- | --- | --- |

## Vendored Source

| Component | Source | License | Local Path | Notes |
| --- | --- | --- | --- | --- |

## Referenced Projects Not Copied

| Component | Source | License / Rights Status | Use |
| --- | --- | --- | --- |
```

## 开发检查清单

任何 PR 只要涉及第三方依赖或代码拷贝，必须检查：

- 是否新增 runtime dependency。
- 是否新增 vendored source。
- 是否复制了无 license 项目代码。
- 是否复制了大段 README、文档、典籍文本。
- 是否更新 notice。
- 是否保留上游 URL、version、commit SHA。
- 是否新增最小验证命令。
