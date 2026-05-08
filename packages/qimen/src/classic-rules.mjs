export const QIMEN_METHOD_PROFILES = {
  zhuanpanShijia: {
    id: 'zhuanpan-shijia-qfdk',
    label: '时家转盘',
    status: 'implemented',
    engine: 'qfdk/qimen',
    plate: 'zhuanpan',
    bureauRule: 'qfdk-default',
    notes: [
      '当前 Phase 1B 默认口径。',
      '适合策略、方位、局势和具体问事。',
      '报告必须声明未混用飞盘、阴盘或其他定局法。'
    ]
  },
  zhuanpanChaibu: {
    id: 'zhuanpan-chaibu-kinqimen',
    label: '转盘拆补法(kinqimen)',
    status: 'implemented_optional',
    engine: 'kinqimen',
    plate: 'zhuanpan',
    bureauRule: 'chaibu',
    notes: [
      '经典转盘口径之一，现代使用较多。',
      '通过可选 kinqimen 兼容引擎计算；需要与 qfdk 主盘分开标注。'
    ]
  },
  zhuanpanZhirun: {
    id: 'zhuanpan-zhirun-kinqimen',
    label: '转盘置闰法(kinqimen)',
    status: 'implemented_optional',
    engine: 'kinqimen',
    plate: 'zhuanpan',
    bureauRule: 'zhirun',
    notes: [
      '以节气和三元顺序处理闰局。',
      '通过可选 kinqimen 兼容引擎计算；与拆补法可能在同一时间起出不同局数。'
    ]
  },
  zhuanpanRijiaQfdk: {
    id: 'zhuanpan-rijia-qfdk',
    label: '日家转盘(qfdk)',
    status: 'implemented',
    engine: 'qfdk/qimen',
    plate: 'zhuanpan',
    bureauRule: 'qfdk-default',
    notes: [
      'qfdk 同引擎下的日家盘，可作为时家盘对照。',
      '不等同于金函玉镜日家奇门。'
    ]
  },
  zhuanpanNianjiaQfdk: {
    id: 'zhuanpan-nianjia-qfdk',
    label: '年家转盘(qfdk)',
    status: 'implemented',
    engine: 'qfdk/qimen',
    plate: 'zhuanpan',
    bureauRule: 'qfdk-default',
    notes: [
      'qfdk 同引擎下的年家盘，可作为宏观对照。',
      '当前只用于合参提示，不替代时家问事主盘。'
    ]
  },
  zhuanpanYuejiaQfdk: {
    id: 'zhuanpan-yuejia-qfdk',
    label: '月家转盘(qfdk)',
    status: 'implemented',
    engine: 'qfdk/qimen',
    plate: 'zhuanpan',
    bureauRule: 'qfdk-default',
    notes: [
      'qfdk 同引擎下的月家盘，可作为中期局势对照。',
      '本地已修复 lunar-javascript 节气列表返回字符串导致的月家路径异常。'
    ]
  },
  maoshan: {
    id: 'zhuanpan-maoshan-taobi',
    label: '转盘茅山法(taobi)',
    status: 'implemented_optional',
    engine: 'taobi',
    plate: 'zhuanpan',
    bureauRule: 'maoshan',
    notes: [
      '常被列为转盘定局法之一。',
      '通过可选 taobi 引擎计算；需要用节气边界 golden cases 对比拆补、置闰差异。'
    ]
  },
  feipan: {
    id: 'feipan-mingfa-qimen-mingfa',
    label: '飞盘奇门鸣法(qimen-mingfa)',
    status: 'implemented_optional',
    engine: 'qimen-mingfa',
    plate: 'feipan',
    bureauRule: 'mingfa-chai-bu',
    notes: [
      '与转盘奇门在排布体系上不同。',
      '通过可选 qimen-mingfa 引擎计算；必须与转盘主盘并列标注，不能混用同一套断语。'
    ]
  },
  jinghanYujing: {
    id: 'jinghan-yujing-kinqimen',
    label: '金函玉镜日家奇门(kinqimen)',
    status: 'implemented_optional',
    engine: 'kinqimen',
    plate: 'daily',
    bureauRule: 'jinghan-yujing',
    notes: [
      '日家奇门方向，适合与时家盘分开合参。',
      '通过可选 kinqimen 兼容引擎计算；license 元数据记录在 Third-Party Notice。'
    ]
  },
  kejiaqimen: {
    id: 'kejia-chaibu-kinqimen',
    label: '刻家奇门拆补法(kinqimen)',
    status: 'implemented_optional',
    engine: 'kinqimen',
    plate: 'minute',
    bureauRule: 'kejia',
    notes: [
      '更细颗粒度的时间盘。',
      '通过可选 kinqimen 兼容引擎计算；不能用时家盘结果代替。'
    ]
  },
  kejiaqimenZhirun: {
    id: 'kejia-zhirun-kinqimen',
    label: '刻家奇门置闰法(kinqimen)',
    status: 'implemented_optional',
    engine: 'kinqimen',
    plate: 'minute',
    bureauRule: 'kejia-zhirun',
    notes: [
      '更细颗粒度的时间盘。',
      '通过可选 kinqimen 兼容引擎计算；与刻家拆补法并列合参。'
    ]
  },
  zhuanpanYhjs: {
    id: 'zhuanpan-time-family-yhjs',
    label: '时日月年分家核参(@yhjs/dunjia)',
    status: 'implemented_optional',
    engine: '@yhjs/dunjia',
    plate: 'zhuanpan',
    bureauRule: 'yhjs-default',
    notes: [
      '@yhjs/dunjia 支持 hour/day/month/year/minute 时间家族起局。',
      '用于跨引擎核参，不替代 qfdk 主盘。'
    ]
  },
  zhuanpan3meta: {
    id: 'zhuanpan-shijia-3meta',
    label: '时家转盘核参(3meta)',
    status: 'implemented_optional',
    engine: '3meta',
    plate: 'zhuanpan',
    bureauRule: '3meta-default',
    notes: [
      '3meta 支持时家奇门九宫、四柱、节气、值符值使、空亡、暗干和格局判断。',
      '用于跨引擎核参，不替代 qfdk 主盘。'
    ]
  },
  zhuanpanQimenDunjia: {
    id: 'zhuanpan-chaibu-qimen-dunjia',
    label: '转盘拆补核参(qimen-dunjia)',
    status: 'implemented_optional',
    engine: 'qimen-dunjia',
    plate: 'zhuanpan',
    bureauRule: 'chaibu',
    notes: [
      'qimen-dunjia 明确标注为 Chai Bu method chart generator。',
      '用于跨引擎核参，尤其用于暴露 qfdk 与其他拆补口径的局数差异。'
    ]
  },
  zhuanpanKinqimenTs: {
    id: 'zhuanpan-chaibu-kinqimen-ts',
    label: '转盘拆补核参(kinqimen-ts)',
    status: 'implemented_optional',
    engine: 'kinqimen',
    plate: 'zhuanpan',
    bureauRule: 'chaibu',
    notes: [
      'npm kinqimen 是 TypeScript 拆补时家奇门引擎，独立于 Python kinqimen 兼容封装。',
      '返回门迫、击刑、暗干、长生运等可审计字段，用于加强经典细则核参。'
    ]
  },
  yinpanChengming: {
    id: 'yinpan-time-chengming',
    label: '阴盘遁甲核参(澄明算法移植)',
    status: 'implemented_optional',
    engine: 'chengming-yinpan-port',
    plate: 'yinpan',
    bureauRule: 'chengming-time-dunjia',
    notes: [
      '基于 lyboy99/chengming-mobile 的 TimeDunjia/Dunjia 计算流移植为本地确定性 adapter。',
      '使用 lunar-javascript 提供四柱、农历月日和节气信息；需要继续补更多经典盘和上游 UI 盘例校验。'
    ]
  }
};

export const QIMEN_CLASSIC_SYMBOLS = {
  auspiciousGates: new Set(['开门', '休门', '生门']),
  mixedGates: new Set(['景门']),
  inauspiciousGates: new Set(['伤门', '杜门', '死门', '惊门']),
  threeMarvels: new Set(['乙', '丙', '丁']),
  sixInstruments: new Set(['戊', '己', '庚', '辛', '壬', '癸']),
  auspiciousSpirits: new Set(['值符', '太阴', '六合', '九地', '九天']),
  inauspiciousSpirits: new Set(['腾蛇', '白虎', '玄武']),
  strategyStars: new Set(['天心', '天辅', '天英', '天任']),
  riskStars: new Set(['天蓬', '天芮', '天柱'])
};

export function classifyGate(gate) {
  if (QIMEN_CLASSIC_SYMBOLS.auspiciousGates.has(gate)) return 'auspicious';
  if (QIMEN_CLASSIC_SYMBOLS.mixedGates.has(gate)) return 'mixed';
  if (QIMEN_CLASSIC_SYMBOLS.inauspiciousGates.has(gate)) return 'inauspicious';
  return 'unknown';
}

export function classifyStem(stem) {
  if (QIMEN_CLASSIC_SYMBOLS.threeMarvels.has(stem)) return 'three_marvel';
  if (QIMEN_CLASSIC_SYMBOLS.sixInstruments.has(stem)) return 'six_instrument';
  return 'unknown';
}

export function classifySpirit(spirit) {
  if (QIMEN_CLASSIC_SYMBOLS.auspiciousSpirits.has(spirit)) return 'auspicious';
  if (QIMEN_CLASSIC_SYMBOLS.inauspiciousSpirits.has(spirit)) return 'inauspicious';
  return 'unknown';
}

export function classifyStar(star) {
  if (QIMEN_CLASSIC_SYMBOLS.strategyStars.has(star)) return 'strategy_support';
  if (QIMEN_CLASSIC_SYMBOLS.riskStars.has(star)) return 'risk_or_pressure';
  return 'neutral';
}

export function buildClassicRuleHits(palace, global) {
  const hits = [];
  const gateClass = classifyGate(palace.gate);
  const heavenStemClass = classifyStem(palace.heavenStem);
  const earthStemClass = classifyStem(palace.earthStem);
  const spiritClass = classifySpirit(palace.spirit);
  const starClass = classifyStar(palace.star);

  hits.push({
    id: `gate-${gateClass}`,
    fieldPath: '$.palace.gate',
    polarity: gateClass === 'auspicious' ? 'support' : gateClass === 'inauspicious' ? 'challenge' : 'neutral',
    weight: gateClass === 'auspicious' ? 0.8 : gateClass === 'inauspicious' ? -0.8 : 0.2,
    reason: `${palace.gate || '无门'}按八门基础分类为${gateClass}。`
  });

  if (heavenStemClass !== 'unknown') {
    hits.push({
      id: `heaven-stem-${heavenStemClass}`,
      fieldPath: '$.palace.heavenStem',
      polarity: heavenStemClass === 'three_marvel' ? 'support' : 'neutral',
      weight: heavenStemClass === 'three_marvel' ? 0.5 : 0.1,
      reason: `天盘${palace.heavenStem}属于${heavenStemClass === 'three_marvel' ? '三奇' : '六仪'}。`
    });
  }

  if (earthStemClass !== 'unknown') {
    hits.push({
      id: `earth-stem-${earthStemClass}`,
      fieldPath: '$.palace.earthStem',
      polarity: 'neutral',
      weight: earthStemClass === 'three_marvel' ? 0.25 : 0.05,
      reason: `地盘${palace.earthStem}属于${earthStemClass === 'three_marvel' ? '三奇' : '六仪'}。`
    });
  }

  if (spiritClass !== 'unknown') {
    hits.push({
      id: `spirit-${spiritClass}`,
      fieldPath: '$.palace.spirit',
      polarity: spiritClass === 'auspicious' ? 'support' : 'challenge',
      weight: spiritClass === 'auspicious' ? 0.4 : -0.4,
      reason: `${palace.spirit}按八神基础分类为${spiritClass}。`
    });
  }

  hits.push({
    id: `star-${starClass}`,
    fieldPath: '$.palace.star',
    polarity: starClass === 'strategy_support' ? 'support' : starClass === 'risk_or_pressure' ? 'challenge' : 'neutral',
    weight: starClass === 'strategy_support' ? 0.3 : starClass === 'risk_or_pressure' ? -0.2 : 0,
    reason: `${palace.star || '无星'}按九星基础象意分类为${starClass}。`
  });

  if (palace.void) {
    hits.push({
      id: 'void-palace',
      fieldPath: '$.palace.void',
      polarity: 'challenge',
      weight: -0.6,
      reason: '宫位逢空亡，降低该宫可用度。'
    });
  }

  if (palace.horse) {
    hits.push({
      id: 'horse-palace',
      fieldPath: '$.palace.horse',
      polarity: 'neutral',
      weight: 0.2,
      reason: '宫位临马星，主变动、移动、转换。'
    });
  }

  if (global?.zhifu?.palace === palace.number) {
    hits.push({
      id: 'zhifu-palace',
      fieldPath: '$.global.zhifu.palace',
      polarity: 'support',
      weight: 0.5,
      reason: '该宫为值符落宫，是全局重要证据点。'
    });
  }

  if (global?.zhishi?.palace === palace.number) {
    hits.push({
      id: 'zhishi-palace',
      fieldPath: '$.global.zhishi.palace',
      polarity: 'neutral',
      weight: 0.3,
      reason: '该宫为值使落宫，应结合问题行动面判断。'
    });
  }

  return hits;
}

export function buildMethodComparison(activeProfileId = 'zhuanpanShijia') {
  const activeId = QIMEN_METHOD_PROFILES[activeProfileId]?.id || activeProfileId;
  return Object.values(QIMEN_METHOD_PROFILES).map(profile => ({
    id: profile.id,
    label: profile.label,
    status: profile.status,
    active: profile.id === activeId,
    plate: profile.plate,
    bureauRule: profile.bureauRule,
    engine: profile.engine,
    notes: profile.notes
  }));
}
