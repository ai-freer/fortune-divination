# Source Card: month-general-rule

## Identity

- Topic: 大六壬月将换将口径
- Sources:
  - 新浪博客转载：大六壬入门基础知识, `https://blog.sina.com.cn/s/blog_4ad948ea0102xc30.html`
  - Public PDF excerpt: The Complete Works of Chinese Astrology - Da Liu Ren, `https://pdfcoffee.com/da-liu-ren-pdf-free.html`
- Local use: month-general to canonical qi mapping for external classic-case replay
- Accessed: 2026-05-08
- Redistribution status: public web/PDF excerpts; no explicit redistribution license found

## Local Boundary

This file records the engineering rule summary and mapping used by this repository. It does not copy the full source texts.

## Engineering Rule Summary

For external Da Liu Ren classic cases that provide 月将 directly, `scripts/liuren-chart.mjs` accepts `--month-general`.

The local adapter maps 月将 to a canonical qi name accepted by `kinliuren`:

| Month general | Canonical qi passed to kinliuren |
| --- | --- |
| 亥 | 雨水 |
| 戌 | 春分 |
| 酉 | 穀雨 |
| 申 | 小滿 |
| 未 | 夏至 |
| 午 | 大暑 |
| 巳 | 處暑 |
| 辰 | 秋分 |
| 卯 | 霜降 |
| 寅 | 小雪 |
| 丑 | 冬至 |
| 子 | 大寒 |

## QA Status

- The mapping is exercised by source-backed golden cases through `--month-general`.
- Full calendrical conversion from a civil date remains separate and uses `lunar-javascript`.

## Agent-Optimized Usage

When a source says “某将某时”:

1. Put the 将 into `--month-general`.
2. Put the day ganzhi into `--day-ganzhi`.
3. Put the hour branch into `--hour-branch`.
4. Do not invent a Gregorian date unless the source provides one.
5. If the source provides a civil datetime instead of 月将, use normal `--solar --hour --minute --timezone` mode.

This distinction matters because many classic examples are designed to illustrate transmission rules, not calendar conversion.
