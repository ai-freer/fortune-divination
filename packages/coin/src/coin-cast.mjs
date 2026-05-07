import { randomInt } from 'crypto';

export const LINE_TYPES = {
  6: { value: 6, yinYang: 'yin', moving: true, label: 'old_yin' },
  7: { value: 7, yinYang: 'yang', moving: false, label: 'young_yang' },
  8: { value: 8, yinYang: 'yin', moving: false, label: 'young_yin' },
  9: { value: 9, yinYang: 'yang', moving: true, label: 'old_yang' }
};

export function castLine(coinValues) {
  if (!Array.isArray(coinValues) || coinValues.length !== 3) {
    throw new Error('coinValues must contain exactly three values');
  }
  const sum = coinValues.reduce((total, value) => {
    if (![2, 3].includes(value)) throw new Error('coin values must be 2 or 3');
    return total + value;
  }, 0);
  return {
    ...LINE_TYPES[sum],
    coins: coinValues,
    changedYinYang: LINE_TYPES[sum].moving
      ? (LINE_TYPES[sum].yinYang === 'yin' ? 'yang' : 'yin')
      : LINE_TYPES[sum].yinYang
  };
}

export function randomCoinValues() {
  return [0, 1, 2].map(() => randomInt(0, 2) === 0 ? 2 : 3);
}

export function randomHexagramCast() {
  const lines = [0, 1, 2, 3, 4, 5].map(() => castLine(randomCoinValues()));
  return {
    method: 'three_coin',
    lineOrder: 'bottom_to_top',
    lines,
    movingLineIndexes: lines
      .map((line, index) => line.moving ? index + 1 : null)
      .filter(Boolean)
  };
}
