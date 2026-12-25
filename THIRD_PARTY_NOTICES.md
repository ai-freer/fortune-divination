# Third-Party Notices

This repository is released under the MIT + NO CLAUDE License (MITNC-1.0),
except where third-party components or referenced materials have their own
licenses or rights status.

This file is an engineering notice, not legal advice.

## Direct Runtime Dependencies

| Component | Source | License / Rights Status | Use |
| --- | --- | --- | --- |
| lunar-javascript | https://github.com/6tail/lunar-javascript | MIT | Lunar calendar and solar-term helpers used by local calendar utilities |
| daliuren-lib | https://www.npmjs.com/package/daliuren-lib | npm metadata does not declare a license | Phase 2 Da Liu Ren rule-consensus engine for month-general/day/hour-branch cases |
| najia | https://github.com/bopo/najia / https://pypi.org/project/najia/ | MIT | Phase 1A Liuyao Najia chart engine |
| click | https://pypi.org/project/click/ | BSD-3-Clause | Transitive/direct Python dependency of najia |
| arrow | https://pypi.org/project/arrow/ | Apache-2.0 | Transitive/direct Python dependency of najia |
| jinja2 | https://pypi.org/project/Jinja2/ | BSD-3-Clause | Transitive/direct Python dependency of najia |
| lunar-python | https://pypi.org/project/lunar-python/ | MIT | Transitive/direct Python dependency of najia |
| kinliuren | https://pypi.org/project/kinliuren/ / https://github.com/kentang2017/kinliuren | MIT | Phase 2 Da Liu Ren chart engine for four lessons, three transmissions, heaven-earth plate, and heavenly generals |
| kinqimen | https://pypi.org/project/kinqimen/ / https://github.com/kentang2017/kinqimen | PyPI classifier says MIT; GitHub license not detected in local review | Optional Phase 1B compat engine for 拆补、置闰、刻家、金函玉镜日家奇门 |
| ephem | https://pypi.org/project/ephem/ | MIT | Optional dependency used by kinqimen compat stack |
| sxtwl | https://pypi.org/project/sxtwl/ | MIT-style package metadata not fully normalized; verify before redistribution if vendoring | Optional dependency used by kinqimen compat stack |
| qimen-mingfa | https://www.npmjs.com/package/qimen-mingfa / https://github.com/Richardge885/qimen-refactor | MIT | Optional Phase 1B compat engine for 飞盘奇门鸣法 |
| lunar-typescript | https://www.npmjs.com/package/lunar-typescript | MIT | Transitive dependency of qimen-mingfa |
| taobi | https://www.npmjs.com/package/taobi / https://github.com/Taogram/taobi | MPL-2.0 | Optional Phase 1B compat engine for 转盘茅山法 and other turntable method comparison |
| @yhjs/dunjia | https://www.npmjs.com/package/@yhjs/dunjia / https://github.com/yihai-js/yihai-bagua/tree/main/packages/dunjia | MIT | Optional Phase 1B cross-check engine for hour/day/month/year/minute Qimen |
| @yhjs/lunar | https://www.npmjs.com/package/@yhjs/lunar | MIT | Transitive dependency of @yhjs/dunjia |
| @yhjs/bagua | https://www.npmjs.com/package/@yhjs/bagua | MIT | Transitive dependency of @yhjs/dunjia |
| 3meta | https://www.npmjs.com/package/3meta / https://github.com/3metaJun/3meta | MIT | Optional Phase 1B cross-check engine for hourly Qimen and pattern-count audit |
| dayjs | https://www.npmjs.com/package/dayjs | MIT | Transitive dependency of 3meta |
| lunar-lite | https://www.npmjs.com/package/lunar-lite | MIT | Transitive dependency of 3meta |
| qimen-dunjia | https://www.npmjs.com/package/qimen-dunjia / https://github.com/arc119226/qimen_dunjia | MIT | Optional Phase 1B cross-check engine for Chai Bu Qimen charts |
| kinqimen | https://www.npmjs.com/package/kinqimen / https://github.com/nolanchan/kinqimen | MIT | Optional Phase 1B TypeScript Chai Bu Qimen cross-check engine |
| tyme4ts | https://www.npmjs.com/package/tyme4ts | MIT | Transitive dependency of npm kinqimen |

## Vendored Source

| Component | Source | License / Rights Status | Local Path | Notes |
| --- | --- | --- | --- | --- |
| qfdk/qimen core | https://github.com/qfdk/qimen | GitHub identifies MIT; package metadata says ISC | `packages/qimen/src/vendor/qfdk/` | Phase 1B Qimen Dunjia core. Only `lib/*.js` copied; web app files are not copied. Upstream commit `ce7208db9ab73f10a8d4e81c580d0745df4c5608`. |

## Ported Algorithms

| Component | Source | License / Rights Status | Local Path | Notes |
| --- | --- | --- | --- | --- |
| lyboy99/chengming-mobile TimeDunjia/Dunjia algorithm | https://gitee.com/lyboy99/chengming-mobile | Mulan PSL v2 | `scripts/qimen-yinpan-chengming-chart.mjs` | Deterministic local port of the Yinpan time Dunjia calculation flow; uni-app source files are not copied wholesale. Calendar data uses local `lunar-javascript`. |

The `packages/calendar/` helpers were copied from the owner's parallel
`fortune-skill` project with explicit owner confirmation that the code is
original work and may be relicensed as MITNC-1.0 in this repository.

## Referenced Projects Not Copied

| Component | Source | License / Rights Status | Use |
| --- | --- | --- | --- |
| realzhangliu/liuyao | https://github.com/realzhangliu/liuyao | No declared license found; archived | Historical reference only; not copied and not a runtime dependency |
| kentang2017/kinqimen source | https://github.com/kentang2017/kinqimen | PyPI classifier says MIT; GitHub license not detected | Runtime package is optional via PyPI; source is not copied |
| Taogram/taobi source | https://github.com/Taogram/taobi | MPL-2.0 | Runtime package is optional via npm; source is not copied |
| 3meta source | https://github.com/3metaJun/3meta | MIT | Runtime package is optional via npm; source is not copied |
| qimen-dunjia source | https://github.com/arc119226/qimen_dunjia | MIT | Runtime package is optional via npm; source is not copied |
| nolanchan/kinqimen source | https://github.com/nolanchan/kinqimen | MIT | Runtime package is optional via npm; source is not copied |
| lyboy99/chengming-mobile | https://gitee.com/lyboy99/chengming-mobile | Mulan PSL v2 | Algorithm port used for optional Yinpan adapter; source project is not copied wholesale |
| kentang2017/kinliuren source | https://github.com/kentang2017/kinliuren | MIT | Runtime package is used via PyPI; source is not copied |
| d1210182010/daliurenpython-zh-tw | https://github.com/d1210182010/daliurenpython-zh-tw | No declared license found | Research/reference only; not copied and not a runtime dependency |
| wlhyl/dalurenpython | https://github.com/wlhyl/dalurenpython | No declared license found; archived | Historical reference only; not copied and not a runtime dependency |

## Publication Notes

- Project-original code, documentation, scripts, prompts, and skill materials
  are licensed under MITNC-1.0 unless a file says otherwise.
- Third-party packages retain their own license terms.
- Projects without a declared license are not copied into this repository.
- Future vendored code must record upstream URL, version or commit SHA,
  license, local path, and local modifications.
