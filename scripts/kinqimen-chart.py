#!/usr/bin/env python3

import argparse
import importlib.metadata
import json
import os
import sys


METHODS = {
    "chaibu": {
        "id": "zhuanpan-chaibu-kinqimen",
        "label": "转盘拆补法(kinqimen)",
        "call": "pan",
        "option": 1,
    },
    "zhirun": {
        "id": "zhuanpan-zhirun-kinqimen",
        "label": "转盘置闰法(kinqimen)",
        "call": "pan",
        "option": 2,
    },
    "kejia-chaibu": {
        "id": "kejia-chaibu-kinqimen",
        "label": "刻家奇门拆补法(kinqimen)",
        "call": "pan_minute",
        "option": 1,
    },
    "kejia-zhirun": {
        "id": "kejia-zhirun-kinqimen",
        "label": "刻家奇门置闰法(kinqimen)",
        "call": "pan_minute",
        "option": 2,
    },
    "jinghan": {
        "id": "jinghan-yujing-kinqimen",
        "label": "金函玉镜日家奇门(kinqimen)",
        "call": "gpan",
        "option": None,
    },
    "overall-chaibu": {
        "id": "overall-chaibu-kinqimen",
        "label": "金函玉镜/时家/刻家合参拆补(kinqimen)",
        "call": "overall",
        "option": 1,
    },
    "overall-zhirun": {
        "id": "overall-zhirun-kinqimen",
        "label": "金函玉镜/时家/刻家合参置闰(kinqimen)",
        "call": "overall",
        "option": 2,
    },
}

PALACE_MAP = {
    "坎": {"number": "1", "name": "坎", "direction": "正北"},
    "坤": {"number": "2", "name": "坤", "direction": "西南"},
    "震": {"number": "3", "name": "震", "direction": "正东"},
    "巽": {"number": "4", "name": "巽", "direction": "东南"},
    "中": {"number": "5", "name": "中", "direction": "中宫"},
    "乾": {"number": "6", "name": "乾", "direction": "西北"},
    "兑": {"number": "7", "name": "兑", "direction": "正西"},
    "兌": {"number": "7", "name": "兑", "direction": "正西"},
    "艮": {"number": "8", "name": "艮", "direction": "东北"},
    "離": {"number": "9", "name": "离", "direction": "正南"},
    "离": {"number": "9", "name": "离", "direction": "正南"},
}

PALACE_ORDER = ["1", "2", "3", "4", "5", "6", "7", "8", "9"]


def parse_args():
    parser = argparse.ArgumentParser(description="Normalize kinqimen chart output as JSON.")
    parser.add_argument("--solar", required=True, help="YYYY-MM-DD")
    parser.add_argument("--hour", required=True, type=int, help="0-23")
    parser.add_argument("--minute", default=0, type=int, help="0-59")
    parser.add_argument("--method", default="chaibu", choices=sorted(METHODS.keys()))
    return parser.parse_args()


def load_kinqimen():
    try:
        import kinqimen as package
    except ImportError as exc:
        raise RuntimeError(
            "kinqimen is not installed. Run `npm run setup:python` first."
        ) from exc

    package_dir = os.path.dirname(package.__file__)
    if package_dir not in sys.path:
        sys.path.insert(0, package_dir)

    from kinqimen import kinqimen

    return kinqimen


def call_method(qimen, method):
    profile = METHODS[method]
    target = getattr(qimen, profile["call"])
    if profile["option"] is None:
        return target()
    return target(profile["option"])


def version_of(package_name):
    try:
        return importlib.metadata.version(package_name)
    except importlib.metadata.PackageNotFoundError:
        return None


def normalize_palaces(raw):
    if not isinstance(raw, dict):
        return []

    palace_rows = []
    for raw_name, palace in PALACE_MAP.items():
        palace_rows.append(
            {
                "number": palace["number"],
                "name": palace["name"],
                "direction": palace["direction"],
                "sourcePalace": raw_name,
                "heavenStem": raw.get("天盤", {}).get(raw_name, ""),
                "earthStem": raw.get("地盤", {}).get(raw_name, ""),
                "gate": raw.get("門", {}).get(raw_name, ""),
                "star": raw.get("星", {}).get(raw_name, ""),
                "spirit": raw.get("神", {}).get(raw_name, ""),
                "longevity": {
                    "heaven": raw.get("長生運", {}).get("天盤", {}).get(raw_name, {}),
                    "earth": raw.get("長生運", {}).get("地盤", {}).get(raw_name, {}),
                },
            }
        )

    deduped = {}
    for row in palace_rows:
        has_signal = any([row["heavenStem"], row["earthStem"], row["gate"], row["star"], row["spirit"]])
        previous = deduped.get(row["number"])
        previous_has_signal = previous and any(
            [previous["heavenStem"], previous["earthStem"], previous["gate"], previous["star"], previous["spirit"]]
        )
        if previous is None or (has_signal and not previous_has_signal):
            deduped[row["number"]] = row
    return [deduped[number] for number in PALACE_ORDER if number in deduped]


def normalize_global(raw):
    if not isinstance(raw, dict):
        return {}
    return {
        "ganzhi": raw.get("干支", ""),
        "xunshou": raw.get("旬首", ""),
        "xunkong": raw.get("旬空", {}),
        "bureauDay": raw.get("局日", ""),
        "bureau": raw.get("排局", raw.get("局", "")),
        "solarTerm": raw.get("節氣", ""),
        "zhifuZhishi": raw.get("值符值使", {}),
        "tianyi": raw.get("天乙", ""),
        "craneSpirit": raw.get("鶴神", None),
        "horse": raw.get("馬星", {}),
    }


def main():
    args = parse_args()
    if not (0 <= args.hour <= 23):
        raise ValueError("Use --hour 0-23")
    if not (0 <= args.minute <= 59):
        raise ValueError("Use --minute 0-59")

    parts = args.solar.split("-")
    if len(parts) != 3:
        raise ValueError("Use --solar YYYY-MM-DD")
    year, month, day = [int(part) for part in parts]

    kinqimen_module = load_kinqimen()
    chart = kinqimen_module.Qimen(year, month, day, args.hour, args.minute)
    raw = call_method(chart, args.method)
    profile = METHODS[args.method]

    payload = {
        "schemaVersion": "fortune-divination.qimen.kinqimen.v1",
        "system": "qimen-dunjia",
        "engine": "kinqimen",
        "method": {
            "id": profile["id"],
            "family": args.method,
            "label": profile["label"],
            "call": profile["call"],
            "option": profile["option"],
        },
        "time": {
            "solar": args.solar,
            "hour": args.hour,
            "minute": args.minute,
        },
        "global": normalize_global(raw),
        "palaces": normalize_palaces(raw),
        "rawKeys": list(raw.keys()) if isinstance(raw, dict) else [],
        "raw": raw,
        "audit": {
            "installMode": "compat",
            "license": "MIT classifier on PyPI metadata",
            "versions": {
                "kinqimen": version_of("kinqimen"),
                "ephem": version_of("ephem"),
                "sxtwl": version_of("sxtwl"),
            },
            "dependencyNotes": [
                "kinqimen==0.0.6.6 pins ephem==4.1.3, which does not build on Python 3.12 in local validation.",
                "Project setup installs ephem>=4.2.1 and kinqimen with --no-deps to keep the engine usable under Python 3.12.",
            ],
        },
    }
    print(json.dumps(payload, ensure_ascii=False, indent=2, default=str))


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(json.dumps({"error": "kinqimen_chart_error", "message": str(exc)}, ensure_ascii=False, indent=2))
        sys.exit(1)
