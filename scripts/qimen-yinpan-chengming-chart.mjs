#!/usr/bin/env node

import { Solar } from 'lunar-javascript';

const DEFAULT_TIMEZONE = 'Asia/Shanghai';
const TYPE_LIST = ['year', 'month', 'day', 'hour', 'min'];
const GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const LIUYI = ['戊', '己', '庚', '辛', '壬', '癸', '丁', '丙', '乙'];
const XUN_HEAD_BY_BRANCH = new Map([
  ['子', '戊'],
  ['戌', '己'],
  ['申', '庚'],
  ['午', '辛'],
  ['辰', '壬'],
  ['寅', '癸'],
]);
const TERM_ORDER = [
  '冬至', '小寒', '大寒',
  '立春', '雨水', '惊蛰', '春分', '清明', '谷雨',
  '立夏', '小满', '芒种', '夏至', '小暑', '大暑',
  '立秋', '处暑', '白露', '秋分', '寒露', '霜降',
  '立冬', '小雪', '大雪',
];

const PALACE_GRID = [
  { order: 0, number: '4', name: '巽', direction: '东南', afterNum: 4, baguaWuxing: 0, go: 1, anti: 3 },
  { order: 1, number: '9', name: '离', direction: '正南', afterNum: 9, baguaWuxing: 1, go: 2, anti: 0 },
  { order: 2, number: '2', name: '坤', direction: '西南', afterNum: 2, baguaWuxing: 2, go: 5, anti: 1 },
  { order: 3, number: '3', name: '震', direction: '正东', afterNum: 3, baguaWuxing: 0, go: 0, anti: 6 },
  { order: 4, number: '5', name: '中', direction: '中宫', afterNum: 5, baguaWuxing: 2, go: 5, anti: 1 },
  { order: 5, number: '7', name: '兑', direction: '正西', afterNum: 7, baguaWuxing: 3, go: 8, anti: 2 },
  { order: 6, number: '8', name: '艮', direction: '东北', afterNum: 8, baguaWuxing: 2, go: 3, anti: 7 },
  { order: 7, number: '1', name: '坎', direction: '正北', afterNum: 1, baguaWuxing: 4, go: 6, anti: 8 },
  { order: 8, number: '6', name: '乾', direction: '西北', afterNum: 6, baguaWuxing: 3, go: 7, anti: 5 },
];
const AFTER_NUMS = PALACE_GRID.map(p => p.afterNum);
const CENTER = 4;
const EXTRA = 2;

const STAR_SIM = ['蓬', '任', '冲', '辅', '英', '芮', '柱', '心', '禽'];
const STAR = ['天蓬星', '天任星', '天冲星', '天辅星', '天英星', '天芮星', '天柱星', '天心星', '天禽星'];
const DOOR_SIM = ['休', '生', '伤', '杜', '景', '死', '惊', '开', '中'];
const DOOR = ['休门', '生门', '伤门', '杜门', '景门', '死门', '惊门', '开门', '中门'];
const GOD = ['值符', '腾蛇', '太阴', '六合', '白虎', '玄武', '九地', '九天'];
const STAR_DOOR_AFTER_ORIGIN = [1, 8, 3, 4, 9, 2, 7, 6, 5];
const DOOR_WUXING = [4, 2, 0, 0, 1, 2, 3, 3, 2];
const XING_BY_GAN = [null, null, null, null, '震', '坤', '艮', '离', '巽', '巽'];
const TOMB_BY_GAN = ['坤', '乾', '乾', '艮', '乾', '艮', '艮', '巽', '巽', '坤'];

function parseArgs(argv) {
  const args = { minute: 0, timezone: DEFAULT_TIMEZONE, type: 'hour' };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--help' || arg === '-h') args.help = true;
    else if (arg === '--solar') args.solar = argv[++index];
    else if (arg === '--hour') args.hour = Number.parseInt(argv[++index], 10);
    else if (arg === '--minute') args.minute = Number.parseInt(argv[++index], 10);
    else if (arg === '--timezone') args.timezone = argv[++index];
    else if (arg === '--type') args.type = argv[++index];
    else throw new Error(`Unknown argument: ${arg}`);
  }
  return args;
}

function usage() {
  return 'Usage: node scripts/qimen-yinpan-chengming-chart.mjs --solar 2026-05-07 --hour 12 [--minute 0] [--timezone Asia/Shanghai] [--type year|month|day|hour|min]';
}

function parseSolarDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) throw new Error('Use --solar YYYY-MM-DD');
  const [year, month, day] = date.split('-').map(Number);
  return { year, month, day };
}

function validateArgs(args) {
  if (!Number.isInteger(args.hour) || args.hour < 0 || args.hour > 23) throw new Error('Use --hour 0-23');
  if (!Number.isInteger(args.minute) || args.minute < 0 || args.minute > 59) throw new Error('Use --minute 0-59');
  if (!TYPE_LIST.includes(args.type)) throw new Error('Use --type year|month|day|hour|min');
}

function ganzhiFromText(text) {
  const gan = text?.[0];
  const zhi = text?.[1];
  return makeGanzhi(GAN.indexOf(gan), ZHI.indexOf(zhi));
}

function makeGanzhi(ganIndex, zhiIndex = null, xun = null) {
  if (zhiIndex === null && xun) {
    const xunBranchIndex = ZHI.indexOf(xun.branch);
    zhiIndex = (xunBranchIndex + ganIndex) % ZHI.length;
  }
  const jiaBranchIndex = (zhiIndex - ganIndex + ZHI.length) % ZHI.length;
  const branch = ZHI[jiaBranchIndex];
  const head = XUN_HEAD_BY_BRANCH.get(branch);
  return {
    gan: GAN[ganIndex],
    ganIndex,
    zhi: ZHI[zhiIndex],
    zhiIndex,
    name: `${GAN[ganIndex]}${ZHI[zhiIndex]}`,
    xun: {
      name: `甲${branch}${head}`,
      branch,
      head,
      index: ['子', '戌', '申', '午', '辰', '寅'].indexOf(branch),
    },
  };
}

function mouseGanIndex(dayGanIndex, zhiIndex) {
  const base = dayGanIndex >= GAN.length / 2 ? dayGanIndex - Math.floor(GAN.length / 2) : dayGanIndex;
  return (base * 2 + zhiIndex) % GAN.length;
}

function buildDateContext(args) {
  const { year, month, day } = parseSolarDate(args.solar);
  process.env.TZ = args.timezone;
  const solar = Solar.fromYmdHms(year, month, day, args.hour, args.minute, 0);
  const lunar = solar.getLunar();
  const pillars = [
    ganzhiFromText(lunar.getYearInGanZhiExact()),
    ganzhiFromText(lunar.getMonthInGanZhiExact()),
    ganzhiFromText(lunar.getDayInGanZhiExact()),
    ganzhiFromText(lunar.getTimeInGanZhi()),
  ];
  let tempMinute = args.minute;
  if (args.hour % 2 === 0) tempMinute += 60;
  const minuteZhiIndex = Math.floor(tempMinute / 10);
  pillars.push(makeGanzhi(mouseGanIndex(pillars[3].ganIndex, minuteZhiIndex), minuteZhiIndex));

  const monthZhiIndex = pillars[1].zhiIndex;
  const lunarMonthSign = monthZhiIndex === 0 ? ZHI.length : monthZhiIndex;
  const prevTerm = lunar.getPrevJieQi();
  const prevTermName = prevTerm?.getName?.() || '';
  const prevTermIndex = TERM_ORDER.indexOf(prevTermName);
  return {
    solar,
    lunar,
    pillars,
    lunarDayIndex: lunar.getDay() - 1,
    lunarMonthSign,
    prevTermName,
    nextTermName: lunar.getNextJieQi()?.getName?.() || '',
    isSolar: prevTermIndex >= 0 ? prevTermIndex < TERM_ORDER.length / 2 : true,
  };
}

function getIndexByAfter(num) {
  const index = AFTER_NUMS.indexOf(num);
  return index >= 0 ? index : 0;
}

function getOffsetPalaceNum(num, offset = 0) {
  const len = PALACE_GRID.length;
  return (num + len + (offset % len) - 1) % len + 1;
}

function fixedIndex(index) {
  return index === CENTER ? EXTRA : index;
}

function clonePalaces() {
  return PALACE_GRID.map(palace => ({
    ...palace,
    ele: {
      groundGan: null,
      groundExtraGan: null,
      skyGan: null,
      skyExtraGan: null,
      hiddenGan: null,
      hiddenExtraGan: null,
      god: null,
      star: null,
      door: null,
    },
  }));
}

function traverse(palaces, start, offset, visit, mode = 'clock') {
  let current = palaces[start];
  const steps = Math.abs(offset);
  for (let index = 0; index < steps; index += 1) {
    const result = visit(current, index, palaces);
    if (result === false) break;
    const forward = offset >= 0;
    if (mode === 'after') {
      const target = getOffsetPalaceNum(current.afterNum, forward ? 1 : -1);
      current = palaces[getIndexByAfter(target)];
    } else {
      current = palaces[forward ? current.go : current.anti];
    }
  }
}

function nextSpecialIndex(index, listLength, isSpecial) {
  if (!isSpecial) return (index + 1) % (listLength - 1);
  if (index === listLength - 1) return listLength - 3;
  if (index === 4) return listLength - 1;
  return (index + 1) % (listLength - 1);
}

function afterToStarDoorIndex(num) {
  const index = STAR_DOOR_AFTER_ORIGIN.indexOf(num);
  return index >= 0 ? index : 0;
}

function buildYinpan(args) {
  validateArgs(args);
  const date = buildDateContext(args);
  const keyIndex = TYPE_LIST.indexOf(args.type);
  const keyGanzhi = date.pillars[keyIndex];
  const countList = [];
  for (let index = 0; index <= keyIndex; index += 1) {
    if (index === 1) countList.push(date.lunarMonthSign);
    else if (index === 2) countList.push(date.lunarDayIndex + 1);
    else countList.push(date.pillars[index].zhiIndex + 1);
  }
  const count = countList.reduce((sum, value) => sum + value, 0);
  const num = count % PALACE_GRID.length === 0 ? PALACE_GRID.length : count % PALACE_GRID.length;
  const xunHead = keyGanzhi.xun;
  const palaces = clonePalaces();

  let xunHeadGroundIndex = 0;
  let headStarIndex = 0;
  let headStarDoor = null;
  traverse(palaces, getIndexByAfter(num), date.isSolar ? PALACE_GRID.length : -PALACE_GRID.length, (palace, index) => {
    const groundGan = makeGanzhi(GAN.indexOf(LIUYI[index]), null, xunHead);
    palace.ele.groundGan = groundGan;
    palace.ele.groundExtraGan = null;
    if (xunHead.head === groundGan.gan) {
      const starIndex = afterToStarDoorIndex(palace.afterNum);
      const doorIndex = afterToStarDoorIndex(palace.afterNum);
      headStarDoor = {
        star: { index: starIndex, name: STAR[starIndex], simName: STAR_SIM[starIndex], afterOrigin: STAR_DOOR_AFTER_ORIGIN[starIndex] },
        door: { index: doorIndex, name: DOOR[doorIndex], simName: DOOR_SIM[doorIndex], afterOrigin: STAR_DOOR_AFTER_ORIGIN[doorIndex] },
      };
      xunHeadGroundIndex = palace.order;
      if (keyGanzhi.ganIndex === 0) headStarIndex = palace.order;
    }
    if (keyGanzhi.gan === groundGan.gan) headStarIndex = palace.order;
  }, 'after');

  palaces[EXTRA].ele.groundExtraGan = palaces[CENTER].ele.groundGan;
  palaces[CENTER].ele = {};

  let currentGroundIndex = fixedIndex(xunHeadGroundIndex);
  traverse(palaces, fixedIndex(headStarIndex), PALACE_GRID.length - 1, palace => {
    const ground = palaces[currentGroundIndex];
    palace.ele.skyGan = ground.ele.groundGan;
    palace.ele.skyExtraGan = ground.ele.groundExtraGan || null;
    currentGroundIndex = ground.go;
  });

  traverse(palaces, fixedIndex(headStarIndex), date.isSolar ? PALACE_GRID.length - 1 : -(PALACE_GRID.length - 1), (palace, index) => {
    palace.ele.god = { index, name: GOD[index] };
  });

  let starIndex = headStarDoor.star.index;
  const isSpecialStar = starIndex === STAR.length - 1;
  traverse(palaces, fixedIndex(headStarIndex), PALACE_GRID.length - 1, palace => {
    palace.ele.star = { index: starIndex, name: STAR[starIndex], simName: STAR_SIM[starIndex] };
    starIndex = nextSpecialIndex(starIndex, STAR.length, isSpecialStar);
  });

  const doorOffset = date.isSolar ? keyGanzhi.ganIndex : -keyGanzhi.ganIndex;
  const doorStartNum = getOffsetPalaceNum(headStarDoor.door.afterOrigin, doorOffset);
  let headDoorIndex = getIndexByAfter(doorStartNum);
  let doorIndex = headStarDoor.door.index;
  const isSpecialDoor = doorIndex === DOOR.length - 1;
  traverse(palaces, fixedIndex(headDoorIndex), PALACE_GRID.length - 1, palace => {
    palace.ele.door = { index: doorIndex, name: DOOR[doorIndex], simName: DOOR_SIM[doorIndex], wuxing: DOOR_WUXING[doorIndex] };
    doorIndex = nextSpecialIndex(doorIndex, DOOR.length, isSpecialDoor);
  });

  initHiddenGan(palaces, { headStarIndex, headDoorIndex, keyGanzhi, xunHead, isSolar: date.isSolar });
  return { date, keyIndex, keyGanzhi, countList, count, num, xunHead, headStarIndex, headDoorIndex, headStarDoor, palaces };
}

function ganText(ganzhi) {
  return ganzhi?.gan || '';
}

function palaceGanText(palace, sky = false) {
  const primary = sky ? palace.ele.skyGan : palace.ele.groundGan;
  const extra = sky ? palace.ele.skyExtraGan : palace.ele.groundExtraGan;
  return `${ganText(primary)}${ganText(extra)}`;
}

function initHiddenGan(palaces, context) {
  const ganStartIndex = fixedIndex(context.headStarIndex);
  const headDoorIndex = fixedIndex(context.headDoorIndex);
  const checkText = palaceGanText(palaces[ganStartIndex], false);
  const doorSkyText = palaceGanText(palaces[headDoorIndex], true);
  const doorGroundText = palaceGanText(palaces[headDoorIndex], false);
  if (checkText !== doorSkyText && checkText !== doorGroundText) {
    let currentGroundIndex = ganStartIndex;
    traverse(palaces, headDoorIndex, PALACE_GRID.length - 1, palace => {
      const ground = palaces[currentGroundIndex];
      palace.ele.hiddenGan = ground.ele.groundGan?.gan || '';
      palace.ele.hiddenExtraGan = ground.ele.groundExtraGan?.gan || '';
      currentGroundIndex = ground.go;
    });
    return;
  }

  let liuyiIndex = LIUYI.indexOf(context.keyGanzhi.gan);
  if (context.keyGanzhi.ganIndex === 0) liuyiIndex = LIUYI.indexOf(context.xunHead.head);
  if (context.headStarIndex === CENTER) liuyiIndex = LIUYI.indexOf(palaces[EXTRA].ele.groundGan.gan);
  traverse(palaces, CENTER, context.isSolar ? LIUYI.length : -LIUYI.length, palace => {
    palace.ele.hiddenGan = LIUYI[liuyiIndex];
    palace.ele.hiddenExtraGan = '';
    liuyiIndex = (liuyiIndex + 1) % LIUYI.length;
  }, 'after');
  palaces[EXTRA].ele.hiddenExtraGan = palaces[CENTER].ele.hiddenGan;
  palaces[CENTER].ele = {};
}

function diseaseForPalace(palace) {
  if (palace.order === CENTER || !palace.ele?.door) return [];
  const diseases = [];
  const seen = new Set();
  const pushDisease = disease => {
    const key = `${disease.type}:${disease.subject}`;
    if (!seen.has(key)) {
      seen.add(key);
      diseases.push(disease);
    }
  };
  const doorDelta = (palace.baguaWuxing - palace.ele.door.wuxing + 5) % 5;
  if (doorDelta === 2) pushDisease({ type: 'door_pressure', label: '门迫', subject: palace.ele.door.name });
  const ganItems = [
    palace.ele.skyGan?.gan,
    palace.ele.groundGan?.gan,
    palace.ele.groundExtraGan?.gan,
    palace.ele.skyExtraGan?.gan,
  ].filter(Boolean);
  for (const gan of ganItems) {
    const index = GAN.indexOf(gan);
    if (XING_BY_GAN[index] === palace.name) pushDisease({ type: 'punishment', label: '击刑', subject: gan });
    if (TOMB_BY_GAN[index] === palace.name) pushDisease({ type: 'tomb', label: '入墓', subject: gan });
  }
  if (palace.ele.god?.name === '值符' && palace.name === '坤') {
    pushDisease({ type: 'tomb', label: '入墓', subject: '值符' });
  }
  return diseases;
}

function normalizePalaces(palaces) {
  return palaces
    .map(palace => ({
      number: palace.number,
      name: palace.name,
      direction: palace.direction,
      earthStem: palace.ele?.groundGan?.gan || '',
      earthExtraStem: palace.ele?.groundExtraGan?.gan || '',
      heavenStem: palace.ele?.skyGan?.gan || '',
      heavenExtraStem: palace.ele?.skyExtraGan?.gan || '',
      hiddenStem: palace.ele?.hiddenGan || '',
      hiddenExtraStem: palace.ele?.hiddenExtraGan || '',
      gate: palace.ele?.door?.name || '',
      star: palace.ele?.star?.name || '',
      spirit: palace.ele?.god?.name || '',
      diseases: diseaseForPalace(palace),
    }))
    .sort((a, b) => Number(a.number) - Number(b.number));
}

function buildChart(args) {
  const pan = buildYinpan(args);
  const yinyang = pan.date.isSolar ? '阳' : '阴';
  return {
    schemaVersion: 'fortune-divination.qimen.yinpan-chengming.v1',
    system: 'qimen-dunjia',
    engine: 'chengming-yinpan-port',
    method: {
      id: 'yinpan-time-chengming',
      family: 'yinpan',
      label: '阴盘遁甲核参(澄明算法移植)',
      plate: 'yinpan',
      source: 'lyboy99/chengming-mobile',
      sourceVersion: 'git:gitee.com/lyboy99/chengming-mobile',
    },
    time: {
      askedAt: `${args.solar}T${String(args.hour).padStart(2, '0')}:${String(args.minute).padStart(2, '0')}:00`,
      timezone: args.timezone,
      solar: args.solar,
      hour: args.hour,
      minute: args.minute,
      type: args.type,
      prevSolarTerm: pan.date.prevTermName,
      nextSolarTerm: pan.date.nextTermName,
      fourPillars: pan.date.pillars.slice(0, 4).map(item => item.name).join(' '),
      minutePillar: pan.date.pillars[4].name,
      lunar: {
        month: pan.date.lunar.getMonth(),
        day: pan.date.lunar.getDay(),
        monthSign: pan.date.lunarMonthSign,
      },
    },
    global: {
      ju: `${yinyang}遁${pan.num}局`,
      yinyang,
      juNumber: pan.num,
      countList: pan.countList,
      count: pan.count,
      keyGanzhi: pan.keyGanzhi.name,
      keyGanzhiType: TYPE_LIST[pan.keyIndex],
      xunHead: pan.xunHead.name,
      xunHeadStem: pan.xunHead.head,
      zhifu: {
        star: pan.headStarDoor.star.name,
        palace: PALACE_GRID[fixedIndex(pan.headStarIndex)].name,
      },
      zhishi: {
        gate: pan.headStarDoor.door.name,
        palace: PALACE_GRID[fixedIndex(pan.headDoorIndex)].name,
      },
    },
    palaces: normalizePalaces(pan.palaces),
    audit: {
      sourceLibrary: 'lyboy99/chengming-mobile',
      sourceVersion: 'gitee current clone',
      license: 'Mulan PSL v2',
      dependencyNotes: [
        'This adapter is a deterministic local port of the TimeDunjia/Dunjia calculation flow, not a direct uni-app runtime import.',
        'Calendar data is supplied by lunar-javascript instead of the upstream sxLunar/CMDate stack; reports must keep this provenance visible.',
        'Door pressure, punishment, and tomb checks are ported from chengming relationSettings doorBroken/dunjiaXing/dunjiaToob rules.',
      ],
    },
    raw: {
      sourceAlgorithm: 'TimeDunjia.initNum + Dunjia ground/sky/god/star/door/hiddenGan flow',
      palacesClockOrder: PALACE_GRID.map(item => item.name),
    },
  };
}

try {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    process.stdout.write(`${usage()}\n`);
  } else {
    process.stdout.write(`${JSON.stringify(buildChart(args), null, 2)}\n`);
  }
} catch (error) {
  process.stdout.write(`${JSON.stringify({ error: 'qimen_yinpan_chengming_chart_error', message: error.message }, null, 2)}\n`);
  process.exitCode = 1;
}
