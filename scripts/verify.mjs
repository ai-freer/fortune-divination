#!/usr/bin/env node

import { mkdirSync, writeFileSync } from 'fs';
import { spawnSync } from 'child_process';
import { randomHexagramCast } from '../packages/coin/src/coin-cast.mjs';

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function run(label, command, args) {
  const result = spawnSync(command, args, { encoding: 'utf8' });
  if (result.status !== 0) {
    throw new Error(`${label} failed: ${result.stderr || result.stdout}`);
  }
  process.stdout.write(`ok - ${label}\n`);
  return result;
}

function runJson(label, command, args) {
  const result = run(label, command, args);
  const jsonStart = result.stdout.indexOf('{');
  assert(jsonStart >= 0, `${label} did not emit JSON`);
  return JSON.parse(result.stdout.slice(jsonStart));
}

mkdirSync('reports/verify', { recursive: true });

const cast = randomHexagramCast();
assert(cast.method === 'three_coin', 'expected three_coin method');
assert(cast.lines.length === 6, 'expected six lines');
assert(cast.lines.every(line => [6, 7, 8, 9].includes(line.value)), 'invalid line value');
process.stdout.write('ok - coin cast primitive\n');

run('calendar time normalize', process.execPath, [
  'packages/calendar/src/time-normalize.mjs',
  '--solar', '1990-05-15',
  '--hour', '15',
  '--birthplace', '上海'
]);

run('evidence audit sample', process.execPath, [
  'scripts/evidence-audit.mjs',
  '--file', 'examples/evidence-card.sample.json'
]);

run('source audit sample', process.execPath, [
  'scripts/source-audit.mjs'
]);

const liuyaoChart = runJson('liuyao chart sample', process.execPath, [
  'scripts/liuyao-chart.mjs',
  '--lines', '7,8,7,8,9,6',
  '--date', '2026-05-07 12:00',
  '--question', '示例问事'
]);
writeFileSync('reports/verify/liuyao-chart.sample.json', `${JSON.stringify(liuyaoChart, null, 2)}\n`);

run('qimen chart sample', process.execPath, [
  'scripts/qimen-chart.mjs',
  '--solar', '2026-05-07',
  '--hour', '12',
  '--minute', '0',
  '--timezone', 'Asia/Shanghai',
  '--topic', 'career'
]);

run('qimen yuejia chart sample', process.execPath, [
  'scripts/qimen-chart.mjs',
  '--solar', '2026-05-07',
  '--hour', '12',
  '--minute', '0',
  '--timezone', 'Asia/Shanghai',
  '--topic', 'career',
  '--qimen-method', 'yuejia'
]);

run('kinqimen compat chart sample', 'python3', [
  'scripts/kinqimen-chart.py',
  '--solar', '2026-05-07',
  '--hour', '12',
  '--minute', '0',
  '--method', 'chaibu'
]);

run('qimen mingfa chart sample', process.execPath, [
  'scripts/qimen-mingfa-chart.mjs',
  '--solar', '2026-05-07',
  '--hour', '12',
  '--minute', '0',
  '--timezone', 'Asia/Shanghai'
]);

run('qimen taobi chart sample', process.execPath, [
  'scripts/qimen-taobi-chart.mjs',
  '--solar', '2026-05-07',
  '--hour', '12',
  '--minute', '0',
  '--timezone', 'Asia/Shanghai',
  '--method', 'maoshan'
]);

run('qimen yhjs chart sample', process.execPath, [
  'scripts/qimen-yhjs-chart.mjs',
  '--solar', '2026-05-07',
  '--hour', '12',
  '--minute', '0',
  '--timezone', 'Asia/Shanghai',
  '--type', 'month'
]);

run('qimen 3meta chart sample', process.execPath, [
  'scripts/qimen-3meta-chart.mjs',
  '--solar', '2026-05-07',
  '--hour', '12',
  '--minute', '0',
  '--timezone', 'Asia/Shanghai'
]);

run('qimen-dunjia chart sample', process.execPath, [
  'scripts/qimen-dunjia-chart.mjs',
  '--solar', '2026-05-07',
  '--hour', '12',
  '--minute', '0',
  '--timezone', 'Asia/Shanghai'
]);

run('qimen kinqimen-ts chart sample', process.execPath, [
  'scripts/qimen-kinqimen-ts-chart.mjs',
  '--solar', '2026-05-07',
  '--hour', '12',
  '--minute', '0',
  '--timezone', 'Asia/Shanghai'
]);

run('qimen yinpan chengming chart sample', process.execPath, [
  'scripts/qimen-yinpan-chengming-chart.mjs',
  '--solar', '2026-05-07',
  '--hour', '12',
  '--minute', '0',
  '--timezone', 'Asia/Shanghai'
]);

const liurenChart = runJson('liuren chart sample', process.execPath, [
  'scripts/liuren-chart.mjs',
  '--solar', '2026-05-07',
  '--hour', '12',
  '--minute', '0',
  '--timezone', 'Asia/Shanghai',
  '--topic', 'career',
  '--question', '示例问事'
]);
assert(liurenChart.guirenComparison?.schemaVersion === 'fortune-divination.liuren.guiren-comparison.v1', 'liuren guiren comparison missing');
assert(liurenChart.guirenComparison?.variants?.length === 2, 'liuren guiren comparison must include two variants');
writeFileSync('reports/verify/liuren-chart.sample.json', `${JSON.stringify(liurenChart, null, 2)}\n`);

const liurenClassicChart = runJson('liuren classic direct chart sample', process.execPath, [
  'scripts/liuren-chart.mjs',
  '--month-general', '子',
  '--day-ganzhi', '丙戌',
  '--hour-branch', '酉',
  '--source-case', '玄霖易学九宗门：丙戌日子将酉时',
  '--source-id', 'xuanlin-nine-methods',
  '--source-card', 'references/liuren/sources/xuanlin-nine-methods.md',
  '--topic', 'classic',
  '--question', '贼克外部盘例'
]);
assert(liurenClassicChart.guirenComparison?.schemaVersion === 'fortune-divination.liuren.guiren-comparison.v1', 'classic liuren guiren comparison missing');
writeFileSync('reports/verify/liuren-classic-chart.sample.json', `${JSON.stringify(liurenClassicChart, null, 2)}\n`);

const liuyaoReport = runJson('liuyao report sample', process.execPath, [
  'scripts/divination-report.mjs',
  '--system', 'liuyao',
  '--lines', '7,8,7,8,9,6',
  '--date', '2026-05-07 12:00',
  '--topic', 'career',
  '--question', '示例问事'
]);
writeFileSync('reports/verify/liuyao-report.sample.json', `${JSON.stringify(liuyaoReport, null, 2)}\n`);

const qimenReport = runJson('qimen report sample', process.execPath, [
  'scripts/divination-report.mjs',
  '--system', 'qimen',
  '--solar', '2026-05-07',
  '--hour', '12',
  '--minute', '0',
  '--timezone', 'Asia/Shanghai',
  '--topic', 'career',
  '--compare-methods',
  '--include-kinqimen',
  '--include-mingfa',
  '--include-taobi',
  '--include-yhjs',
  '--include-3meta',
  '--include-qimen-dunjia',
  '--include-kinqimen-ts',
  '--include-yinpan-chengming'
]);
writeFileSync('reports/verify/qimen-report.sample.json', `${JSON.stringify(qimenReport, null, 2)}\n`);

const liurenReport = runJson('liuren report sample', process.execPath, [
  'scripts/divination-report.mjs',
  '--system', 'liuren',
  '--solar', '2026-05-07',
  '--hour', '12',
  '--minute', '0',
  '--timezone', 'Asia/Shanghai',
  '--topic', 'career',
  '--question', '示例问事'
]);
writeFileSync('reports/verify/liuren-report.sample.json', `${JSON.stringify(liurenReport, null, 2)}\n`);

const liurenClassicReport = runJson('liuren classic report sample', process.execPath, [
  'scripts/divination-report.mjs',
  '--system', 'liuren',
  '--month-general', '子',
  '--day-ganzhi', '丙戌',
  '--hour-branch', '酉',
  '--source-case', '玄霖易学九宗门：丙戌日子将酉时',
  '--source-id', 'xuanlin-nine-methods',
  '--source-card', 'references/liuren/sources/xuanlin-nine-methods.md',
  '--topic', 'classic',
  '--question', '贼克外部盘例'
]);
writeFileSync('reports/verify/liuren-classic-report.sample.json', `${JSON.stringify(liurenClassicReport, null, 2)}\n`);

run('liuyao report audit sample', process.execPath, [
  'scripts/report-audit.mjs',
  '--file', 'reports/verify/liuyao-report.sample.json'
]);

run('liuyao chart audit sample', process.execPath, [
  'scripts/liuyao-audit.mjs',
  '--file', 'reports/verify/liuyao-chart.sample.json'
]);

run('liuren report audit sample', process.execPath, [
  'scripts/report-audit.mjs',
  '--file', 'reports/verify/liuren-report.sample.json'
]);

run('liuren chart audit sample', process.execPath, [
  'scripts/liuren-audit.mjs',
  '--file', 'reports/verify/liuren-chart.sample.json'
]);

run('liuren classic chart audit sample', process.execPath, [
  'scripts/liuren-audit.mjs',
  '--file', 'reports/verify/liuren-classic-chart.sample.json'
]);

run('liuren classic report audit sample', process.execPath, [
  'scripts/report-audit.mjs',
  '--file', 'reports/verify/liuren-classic-report.sample.json'
]);

run('qimen report audit sample', process.execPath, [
  'scripts/report-audit.mjs',
  '--file', 'reports/verify/qimen-report.sample.json'
]);

run('liuyao idempotency sample', process.execPath, [
  'scripts/idempotency-check.mjs',
  '--',
  process.execPath,
  'scripts/liuyao-chart.mjs',
  '--lines', '7,8,7,8,9,6',
  '--date', '2026-05-07 12:00',
  '--question', '示例问事'
]);

run('qimen idempotency sample', process.execPath, [
  'scripts/idempotency-check.mjs',
  '--',
  process.execPath,
  'scripts/qimen-chart.mjs',
  '--solar', '2026-05-07',
  '--hour', '12',
  '--minute', '0',
  '--timezone', 'Asia/Shanghai',
  '--topic', 'career',
  '--compare-methods'
]);

run('qimen yuejia idempotency sample', process.execPath, [
  'scripts/idempotency-check.mjs',
  '--',
  process.execPath,
  'scripts/qimen-chart.mjs',
  '--solar', '2026-05-07',
  '--hour', '12',
  '--minute', '0',
  '--timezone', 'Asia/Shanghai',
  '--topic', 'career',
  '--qimen-method', 'yuejia'
]);

run('kinqimen idempotency sample', process.execPath, [
  'scripts/idempotency-check.mjs',
  '--',
  'python3',
  'scripts/kinqimen-chart.py',
  '--solar', '2026-05-07',
  '--hour', '12',
  '--minute', '0',
  '--method', 'chaibu'
]);

run('qimen mingfa idempotency sample', process.execPath, [
  'scripts/idempotency-check.mjs',
  '--',
  process.execPath,
  'scripts/qimen-mingfa-chart.mjs',
  '--solar', '2026-05-07',
  '--hour', '12',
  '--minute', '0',
  '--timezone', 'Asia/Shanghai'
]);

run('qimen taobi idempotency sample', process.execPath, [
  'scripts/idempotency-check.mjs',
  '--',
  process.execPath,
  'scripts/qimen-taobi-chart.mjs',
  '--solar', '2026-05-07',
  '--hour', '12',
  '--minute', '0',
  '--timezone', 'Asia/Shanghai',
  '--method', 'maoshan'
]);

run('qimen yhjs idempotency sample', process.execPath, [
  'scripts/idempotency-check.mjs',
  '--',
  process.execPath,
  'scripts/qimen-yhjs-chart.mjs',
  '--solar', '2026-05-07',
  '--hour', '12',
  '--minute', '0',
  '--timezone', 'Asia/Shanghai',
  '--type', 'month'
]);

run('qimen 3meta idempotency sample', process.execPath, [
  'scripts/idempotency-check.mjs',
  '--',
  process.execPath,
  'scripts/qimen-3meta-chart.mjs',
  '--solar', '2026-05-07',
  '--hour', '12',
  '--minute', '0',
  '--timezone', 'Asia/Shanghai'
]);

run('qimen-dunjia idempotency sample', process.execPath, [
  'scripts/idempotency-check.mjs',
  '--',
  process.execPath,
  'scripts/qimen-dunjia-chart.mjs',
  '--solar', '2026-05-07',
  '--hour', '12',
  '--minute', '0',
  '--timezone', 'Asia/Shanghai'
]);

run('qimen kinqimen-ts idempotency sample', process.execPath, [
  'scripts/idempotency-check.mjs',
  '--',
  process.execPath,
  'scripts/qimen-kinqimen-ts-chart.mjs',
  '--solar', '2026-05-07',
  '--hour', '12',
  '--minute', '0',
  '--timezone', 'Asia/Shanghai'
]);

run('qimen yinpan chengming idempotency sample', process.execPath, [
  'scripts/idempotency-check.mjs',
  '--',
  process.execPath,
  'scripts/qimen-yinpan-chengming-chart.mjs',
  '--solar', '2026-05-07',
  '--hour', '12',
  '--minute', '0',
  '--timezone', 'Asia/Shanghai'
]);

run('liuren idempotency sample', process.execPath, [
  'scripts/idempotency-check.mjs',
  '--',
  process.execPath,
  'scripts/liuren-chart.mjs',
  '--solar', '2026-05-07',
  '--hour', '12',
  '--minute', '0',
  '--timezone', 'Asia/Shanghai',
  '--topic', 'career',
  '--question', '示例问事'
]);

run('liuren classic direct idempotency sample', process.execPath, [
  'scripts/idempotency-check.mjs',
  '--',
  process.execPath,
  'scripts/liuren-chart.mjs',
  '--month-general', '子',
  '--day-ganzhi', '丙戌',
  '--hour-branch', '酉',
  '--source-case', '玄霖易学九宗门：丙戌日子将酉时',
  '--source-id', 'xuanlin-nine-methods',
  '--source-card', 'references/liuren/sources/xuanlin-nine-methods.md',
  '--topic', 'classic',
  '--question', '贼克外部盘例'
]);

run('golden manifest readable', process.execPath, [
  '-e',
  "JSON.parse(require('fs').readFileSync('examples/golden/manifest.json','utf8'));"
]);

run('golden cases', process.execPath, [
  'scripts/golden-verify.mjs'
]);

process.stdout.write('verified 43 checks\n');
