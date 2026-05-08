# Source Card: xuanlin-nine-methods

## Identity

- Title: 大六壬之九宗门
- Site: 玄霖易学
- Original URL: `https://xuanlinyi.com/article_detail.asp?id=300861`
- Local use: source-backed Da Liu Ren golden cases for 九宗门 examples
- Accessed: 2026-05-08
- Redistribution status: public web article; no explicit redistribution license found

## Local Boundary

This source card is a local engineering dossier. It records bibliographic metadata, concise source characterization, derived structured cases, and validation status. It intentionally does not copy the full article text.

If a project owner later confirms permission to redistribute the full article, put the full-text copy under a separate `licensed-fulltext/` path with the permission record.

## Agent-Optimized Extraction

### What This Source Is Useful For

Use this source when an agent needs compact examples for Da Liu Ren transmission selection families. The useful engineering payload is not the prose itself; it is the repeatable case tuple:

```json
{
  "monthGeneral": "子..亥",
  "dayGanzhi": "干支",
  "hourBranch": "子..亥",
  "expectedPattern": "课类/课名"
}
```

### Extraction Rules For Agents

- Treat source examples as resolved classic cases, not civil datetime cases.
- Prefer `--month-general`, `--day-ganzhi`, and `--hour-branch` over guessing a Gregorian date.
- Let `scripts/liuren-chart.mjs` derive hour ganzhi by 五鼠遁.
- Do not silently promote a source case to golden if `kinliuren` output disagrees with the source family; put it in pending cross-check.
- Preserve traditional output forms from `kinliuren` in assertions, such as `賊尅`, `遙尅`, `八專`.

### Local Command Template

```bash
npm run liuren-chart -- \
  --month-general 子 \
  --day-ganzhi 丙戌 \
  --hour-branch 酉 \
  --source-id xuanlin-nine-methods \
  --source-card references/liuren/sources/xuanlin-nine-methods.md \
  --source-case "玄霖易学九宗门：丙戌日子将酉时"
```

### Normalized Families

| Family | Agent-useful meaning | Local QA use |
| --- | --- | --- |
| 贼克 | 四课中有下贼上或上克下，优先作为取传入口 | source-backed golden |
| 比用 | 多处克贼时以日干阴阳同类取用 | source-backed golden |
| 遥克 | 四课无直接克贼，取课神遥克日干或日干遥克课神 | source-backed golden |
| 昴星 | 无克贼、无遥克、四课全备时的取传分支 | source-backed golden |
| 别责 | 三课不备且不适合前法时的分支 | source-backed golden |
| 八专 | 干支同位类特殊课 | source-backed golden |
| 伏吟 | 天地盘伏吟类 | source-backed golden |
| 返吟 | 天地盘返吟类 | source-backed golden |

### Agent Warning

This source is strong enough for source-backed regression fixtures, but it is not a second calculation engine. Use it as case evidence, not as independent computational proof.

## Extracted Case Coverage

Structured cases derived from this source are maintained in:

- `references/liuren/cases/xuanlin-nine-methods.json`

Active golden cases currently cover:

- 贼克 / 重审
- 贼克 / 元首
- 比用 / 知一
- 阴日比用 / 知一狡童
- 遥克 / 蒿矢
- 遥克 / 弹射
- 昴星 / 虎视
- 别责
- 阴日别责 / 不备
- 八专
- 伏吟
- 返吟

## Pending Review

- 涉害 examples need an additional source or manual rule review because the currently tested source-derived input does not consistently land on 涉害 in `kinliuren==0.1.2.9`.
- Some yin-day examples require second-engine confirmation before entering golden fixtures.
