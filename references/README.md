# References

Runtime divination references belong here, separated by system:

- `liuyao/`: 六爻纳甲。
- `yijing/`: 易经卦爻辞与基础卦象。
- `qimen/`: 奇门遁甲，后续阶段再加入。

User-facing operation guides:

- `liuyao/three-coin-cast-guide.md`: 三枚铜钱起卦使用说明，供用户询问如何起卦时读取和转述。

Do not mix birth-chart methodology from the fortune skill into this directory.

## Local Development Reference

For local development only, you may place copied or symlinked reference material
from `fortune-skill` under:

```text
references/fortune-skill-reference/
```

This path is ignored by Git. It can contain design notes, evidence-card ideas,
QA lessons, or schema examples from `fortune-skill`, but `fortune-divination`
must not import runtime code from it.
