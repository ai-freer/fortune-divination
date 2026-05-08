#!/usr/bin/env python3

import argparse
import importlib.metadata
import json
import sys

from kinliuren.kinliuren import Liuren


TRANSMISSION_LABELS = {
    "初傳": "initial",
    "中傳": "middle",
    "末傳": "final",
}

LESSON_LABELS = {
    "一課": "first",
    "二課": "second",
    "三課": "third",
    "四課": "fourth",
}


def parse_args():
    parser = argparse.ArgumentParser(description="Build Da Liu Ren chart from resolved calendar inputs.")
    parser.add_argument("--jieqi", required=True)
    parser.add_argument("--cmonth", required=True)
    parser.add_argument("--day-ganzhi", required=True)
    parser.add_argument("--hour-ganzhi", required=True)
    parser.add_argument("--guiren-num", type=int, default=1, choices=[0, 1])
    return parser.parse_args()


def split_pair(value):
    text = str(value or "")
    return {"upper": text[0] if len(text) > 0 else "", "lower": text[1] if len(text) > 1 else "", "raw": text}


def normalize_three_transmissions(raw):
    transmissions = []
    for raw_name, stage in TRANSMISSION_LABELS.items():
        branch, general, six_relation, void = raw.get(raw_name, ["", "", "", ""])
        transmissions.append(
            {
                "stage": stage,
                "name": raw_name,
                "branch": branch,
                "heavenGeneral": general,
                "sixRelation": six_relation,
                "void": void,
            }
        )
    return transmissions


def normalize_four_lessons(raw):
    lessons = []
    for raw_name, stage in LESSON_LABELS.items():
        pair, general = raw.get(raw_name, ["", ""])
        lessons.append(
            {
                "stage": stage,
                "name": raw_name,
                "pair": split_pair(pair),
                "heavenGeneral": general,
            }
        )
    return lessons


def normalize_plate(raw):
    sky = raw.get("天盤", [])
    earth = raw.get("地盤", [])
    generals = raw.get("天將", [])
    cells = []
    for index, earth_branch in enumerate(earth):
        cells.append(
            {
                "index": index + 1,
                "earthBranch": earth_branch,
                "skyBranch": sky[index] if index < len(sky) else "",
                "heavenGeneral": generals[index] if index < len(generals) else "",
            }
        )
    return {
        "sky": sky,
        "earth": earth,
        "heavenGenerals": generals,
        "cells": cells,
    }


def normalize_result(args, raw, source_version):
    pattern = raw.get("格局", ["", ""])
    return {
        "sourceVersion": source_version,
        "raw": raw,
        "chart": {
            "patterns": [
                {
                    "category": pattern[0] if len(pattern) > 0 else "",
                    "name": pattern[1] if len(pattern) > 1 else "",
                }
            ],
            "dayHorse": raw.get("日馬", ""),
            "threeTransmissions": normalize_three_transmissions(raw.get("三傳", {})),
            "fourLessons": normalize_four_lessons(raw.get("四課", {})),
            "heavenEarthPlate": normalize_plate(raw.get("天地盤", {})),
            "earthToSky": raw.get("地轉天盤", {}),
            "earthToGeneral": raw.get("地轉天將", {}),
        },
        "resolvedInput": {
            "jieqi": args.jieqi,
            "cmonth": args.cmonth,
            "dayGanzhi": args.day_ganzhi,
            "hourGanzhi": args.hour_ganzhi,
            "guirenNum": args.guiren_num,
        },
    }


def main():
    args = parse_args()
    try:
        source_version = importlib.metadata.version("kinliuren")
        chart = Liuren(args.jieqi, args.cmonth, args.day_ganzhi, args.hour_ganzhi)
        raw = chart.result(args.guiren_num)
        output = normalize_result(args, raw, source_version)
        sys.stdout.write(json.dumps(output, ensure_ascii=False, indent=2) + "\n")
    except Exception as error:
        sys.stdout.write(
            json.dumps(
                {"error": "liuren_chart_error", "message": str(error)},
                ensure_ascii=False,
                indent=2,
            )
            + "\n"
        )
        sys.exit(1)


if __name__ == "__main__":
    main()
