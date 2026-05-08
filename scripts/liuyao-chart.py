#!/usr/bin/env python3
import argparse
import json
import sys

try:
    from najia import Najia, __version__ as NAJIA_VERSION
    from najia.utils import get_najia, get_type
except ImportError as exc:
    print(json.dumps({
        "error": "missing_dependency",
        "message": "Install Python dependencies with: python3 -m pip install -r requirements.txt",
        "detail": str(exc),
    }, ensure_ascii=False), file=sys.stdout)
    sys.exit(1)


LINE_TO_NAJIA_PARAM = {
    6: 4,
    7: 1,
    8: 2,
    9: 3,
}

BRANCH_ELEMENTS = {
    "子": "水", "丑": "土", "寅": "木", "卯": "木",
    "辰": "土", "巳": "火", "午": "火", "未": "土",
    "申": "金", "酉": "金", "戌": "土", "亥": "水",
}

GENERATES = {
    "木": "火",
    "火": "土",
    "土": "金",
    "金": "水",
    "水": "木",
}

CONTROLS = {
    "木": "土",
    "土": "水",
    "水": "火",
    "火": "金",
    "金": "木",
}

TOPIC_TO_YONGSHEN = {
    "career": "官鬼",
    "job": "官鬼",
    "exam": "父母",
    "contract": "父母",
    "document": "父母",
    "wealth": "妻财",
    "money": "妻财",
    "relationship": "妻财",
    "partner": "应",
    "health": "世",
    "self": "世",
    "child": "子孙",
    "general": "世",
}

BRANCH_CONFLICT = {
    "子": "午", "丑": "未", "寅": "申", "卯": "酉", "辰": "戌", "巳": "亥",
    "午": "子", "未": "丑", "申": "寅", "酉": "卯", "戌": "辰", "亥": "巳",
}

BRANCH_COMBINE = {
    "子": "丑", "丑": "子", "寅": "亥", "亥": "寅", "卯": "戌", "戌": "卯",
    "辰": "酉", "酉": "辰", "巳": "申", "申": "巳", "午": "未", "未": "午",
}

ELEMENT_TOMB = {
    "木": "未",
    "火": "戌",
    "土": "辰",
    "金": "丑",
    "水": "辰",
}

ELEMENT_EXTINCTION = {
    "木": "申",
    "火": "亥",
    "土": "巳",
    "金": "寅",
    "水": "巳",
}


def parse_lines(raw):
    if not raw:
        raise ValueError("missing --lines")
    values = [int(item.strip()) for item in raw.split(",") if item.strip()]
    if len(values) != 6:
        raise ValueError("--lines must contain exactly six values")
    invalid = [value for value in values if value not in LINE_TO_NAJIA_PARAM]
    if invalid:
        raise ValueError("--lines values must be 6, 7, 8, or 9")
    return values


def line_label(value):
    return {
        6: "old_yin",
        7: "young_yang",
        8: "young_yin",
        9: "old_yang",
    }[value]


def yin_yang(value):
    return "yang" if value in (7, 9) else "yin"


def changed_yin_yang(value):
    if value == 6:
        return "yang"
    if value == 9:
        return "yin"
    return yin_yang(value)


def branch_of_ganzhi(ganzhi):
    if not ganzhi:
        return ""
    return ganzhi[1:2]


def relation(actor, target):
    if not actor or not target:
        return {"type": "unknown", "score": 0, "text": "关系未知"}
    if actor == target:
        return {"type": "same", "score": 0.5, "text": "同五行帮扶"}
    if GENERATES.get(actor) == target:
        return {"type": "generates", "score": 1, "text": f"{actor}生{target}"}
    if CONTROLS.get(actor) == target:
        return {"type": "controls", "score": -1, "text": f"{actor}克{target}"}
    if GENERATES.get(target) == actor:
        return {"type": "drains", "score": -0.5, "text": f"{target}生{actor}，目标泄气"}
    if CONTROLS.get(target) == actor:
        return {"type": "controlled_by_target", "score": 0.25, "text": f"{target}克{actor}，目标有制约力"}
    return {"type": "neutral", "score": 0, "text": "无直接生克"}


def branch_relation(actor_branch, target_branch):
    if not actor_branch or not target_branch:
        return {"type": "unknown", "score": 0, "text": "地支关系未知"}
    if BRANCH_CONFLICT.get(actor_branch) == target_branch:
        return {"type": "conflict", "score": -0.8, "text": f"{actor_branch}{target_branch}相冲"}
    if BRANCH_COMBINE.get(actor_branch) == target_branch:
        return {"type": "combine", "score": 0.5, "text": f"{actor_branch}{target_branch}相合"}
    if actor_branch == target_branch:
        return {"type": "same", "score": 0.2, "text": f"{actor_branch}{target_branch}同支"}
    return {"type": "neutral", "score": 0, "text": "无六合六冲"}


def select_yongshen(lines, topic):
    wanted = TOPIC_TO_YONGSHEN.get((topic or "general").lower(), "世")
    if wanted == "世":
        candidates = [line for line in lines if line["shiYing"] == "shi"]
    elif wanted == "应":
        candidates = [line for line in lines if line["shiYing"] == "ying"]
    else:
        candidates = [line for line in lines if line["sixKin"] == wanted]
    primary = candidates[0] if candidates else None
    return {
        "topic": topic or "general",
        "target": wanted,
        "primaryLine": primary["index"] if primary else None,
        "candidateLines": [line["index"] for line in candidates],
        "clear": bool(primary),
    }


def build_rule_summary(lines, calendar, topic, changed_hexagram=None):
    yongshen = select_yongshen(lines, topic)
    primary = next((line for line in lines if line["index"] == yongshen["primaryLine"]), None)
    xunkong = calendar.get("xunkong") or ""
    ganzhi = calendar.get("ganzhi") or {}
    month_branch = branch_of_ganzhi(ganzhi.get("month", ""))
    day_branch = branch_of_ganzhi(ganzhi.get("day", ""))
    month_element = BRANCH_ELEMENTS.get(month_branch, "")
    day_element = BRANCH_ELEMENTS.get(day_branch, "")

    warnings = []
    if not primary:
        warnings.append("未能按问题类型自动定位用神，报告只能做结构化提示。")

    yongshen_element = primary["element"] if primary else ""
    month_relation = relation(month_element, yongshen_element)
    day_relation = relation(day_element, yongshen_element)

    line_states = []
    for line in lines:
        branch = branch_of_ganzhi(line["naJia"])
        empty = branch in xunkong
        month_to_line = relation(month_element, line["element"])
        day_to_line = relation(day_element, line["element"])
        line_states.append({
            "lineIndex": line["index"],
            "branch": branch,
            "empty": empty,
            "monthRelation": month_to_line,
            "dayRelation": day_to_line,
        })

    moving_relations = []
    if primary:
        for line in [item for item in lines if item["moving"]]:
            moving_branch = branch_of_ganzhi(line["naJia"])
            primary_branch = branch_of_ganzhi(primary["naJia"])
            moving_relations.append({
                "lineIndex": line["index"],
                "toYongshen": relation(line["element"], primary["element"]),
                "branchToYongshen": branch_relation(moving_branch, primary_branch),
            })

    returning_relations = []
    changed_elements = []
    if changed_hexagram and changed_hexagram.get("qinx"):
        changed_elements = [item[-1:] for item in changed_hexagram.get("qinx", [])]
    for line in [item for item in lines if item["moving"]]:
        changed_element = changed_elements[line["index"] - 1] if len(changed_elements) >= line["index"] else ""
        back_relation = relation(changed_element, line["element"]) if changed_element else {"type": "unknown", "score": 0, "text": "变爻五行未知"}
        returning_relations.append({
            "lineIndex": line["index"],
            "changedElement": changed_element,
            "originalElement": line["element"],
            "relation": back_relation,
            "note": "回头生克按变爻同位五行对本爻五行计算。",
        })

    shi_line = next((line for line in lines if line["shiYing"] == "shi"), None)
    ying_line = next((line for line in lines if line["shiYing"] == "ying"), None)
    shi_ying_relation = None
    if shi_line and ying_line:
        shi_ying_relation = {
            "element": relation(shi_line["element"], ying_line["element"]),
            "branch": branch_relation(branch_of_ganzhi(shi_line["naJia"]), branch_of_ganzhi(ying_line["naJia"])),
        }

    tombExtinction = []
    for line in lines:
        branch = branch_of_ganzhi(line["naJia"])
        tombExtinction.append({
            "lineIndex": line["index"],
            "tomb": ELEMENT_TOMB.get(line["element"]) == branch,
            "extinction": ELEMENT_EXTINCTION.get(line["element"]) == branch,
            "element": line["element"],
            "branch": branch,
        })

    score = 0
    if primary:
        score += month_relation["score"] + day_relation["score"]
        for item in moving_relations:
            score += item["toYongshen"]["score"]
            score += item["branchToYongshen"]["score"]
        for item in returning_relations:
            score += item["relation"]["score"] * 0.5
        if any(state["lineIndex"] == primary["index"] and state["empty"] for state in line_states):
            score -= 1

    if score >= 2:
        tendency = "supportive"
        summary = "用神获得较多支持，事情有推进条件。"
    elif score <= -2:
        tendency = "challenging"
        summary = "用神受制或被泄较重，事情阻力偏大。"
    else:
        tendency = "mixed"
        summary = "支持与制约并见，需结合现实条件谨慎推进。"

    confidence = {
        "score": max(0.1, min(0.85, 0.45 + (0.15 if primary else -0.15) + max(-0.2, min(0.2, score * 0.05)))),
        "factors": [
            {
                "name": "排盘可靠度",
                "score": 0.8,
                "reason": "卦体、世应、六亲、六神、纳甲由 najia 脚本生成。",
            },
            {
                "name": "用神清晰度",
                "score": 0.8 if primary else 0.2,
                "reason": "按 topic 映射定位用神。" if primary else "topic 未能映射到明确用神。",
            },
            {
                "name": "日月支持度",
                "score": max(0, min(1, 0.5 + (month_relation["score"] + day_relation["score"]) * 0.15)),
                "reason": f"月建{month_branch}{month_relation['text']}；日辰{day_branch}{day_relation['text']}。",
            },
        ],
    }

    return {
        "topic": topic or "general",
        "yongshen": yongshen,
        "month": {
            "branch": month_branch,
            "element": month_element,
            "relationToYongshen": month_relation,
        },
        "day": {
            "branch": day_branch,
            "element": day_element,
            "relationToYongshen": day_relation,
        },
        "lineStates": line_states,
        "movingRelations": moving_relations,
        "returningRelations": returning_relations,
        "shiYingRelation": shi_ying_relation,
        "tombExtinction": tombExtinction,
        "score": score,
        "tendency": tendency,
        "summary": summary,
        "confidenceBreakdown": confidence,
        "warnings": warnings,
    }


def structural_tags(data, lines, yongshen):
    primary_type = get_type(data["mark"])
    changed = data.get("bian")
    changed_type = get_type(changed.get("mark")) if changed and changed.get("mark") else ""
    moving_lines = [index + 1 for index in data["dong"]]
    xunkong = data["lunar"].get("xkong") or ""
    empty_lines = [
        line["index"]
        for line in lines
        if branch_of_ganzhi(line["naJia"]) in xunkong
    ]
    shi_line = next((line for line in lines if line["shiYing"] == "shi"), None)
    ying_line = next((line for line in lines if line["shiYing"] == "ying"), None)
    shi_ying_branch = branch_relation(
        branch_of_ganzhi(shi_line["naJia"]) if shi_line else "",
        branch_of_ganzhi(ying_line["naJia"]) if ying_line else "",
    )
    moving_pattern = "static"
    if len(moving_lines) == 1:
        moving_pattern = "single_moving"
    elif len(moving_lines) > 1:
        moving_pattern = "multi_moving"
    return {
        "primaryType": primary_type,
        "changedType": changed_type,
        "movingPattern": moving_pattern,
        "movingCount": len(moving_lines),
        "isStatic": len(moving_lines) == 0,
        "isSixConflict": primary_type == "六冲",
        "isSixCombine": primary_type == "六合",
        "isWanderingSoul": primary_type == "游魂",
        "isReturningSoul": primary_type == "归魂",
        "changedIsSixConflict": changed_type == "六冲",
        "changedIsSixCombine": changed_type == "六合",
        "emptyLines": empty_lines,
        "yongshenEmpty": yongshen.get("primaryLine") in empty_lines if yongshen else False,
        "shiYingBranchRelation": shi_ying_branch,
    }


def normalize_changed_hexagram(changed):
    if not changed:
        return None
    return {
        "name": changed.get("name"),
        "mark": changed.get("mark"),
        "gong": changed.get("gong"),
        "sixKin": changed.get("qin6") or [],
        "ganZhiWithElements": changed.get("qinx") or [],
    }


def build_chart(args):
    line_values = parse_lines(args.lines)
    params = [LINE_TO_NAJIA_PARAM[value] for value in line_values]
    gua = Najia(verbose=0).compile(
        params=params,
        gender=args.gender or "",
        date=args.date,
        title=args.question or "",
        guaci=False,
    )
    data = gua.data
    najia = get_najia(data["mark"])
    moving_lines = [index + 1 for index in data["dong"]]

    lines = []
    for index, value in enumerate(line_values):
        gan_zhi_with_element = data["qinx"][index]
        lines.append({
            "index": index + 1,
            "position": "bottom_to_top",
            "value": value,
            "label": line_label(value),
            "yinYang": yin_yang(value),
            "moving": value in (6, 9),
            "changedYinYang": changed_yin_yang(value),
            "najiaParam": params[index],
            "sixKin": data["qin6"][index],
            "sixGod": data["god6"][index],
            "naJia": najia[index],
            "ganZhiWithElement": gan_zhi_with_element,
            "element": gan_zhi_with_element[-1:],
            "shiYing": "shi" if index + 1 == data["shiy"][0] else "ying" if index + 1 == data["shiy"][1] else None,
        })

    evidence_nodes = [
        {
            "id": f"liuyao-line-{line['index']}",
            "system": "liuyao-najia",
            "layer": "chart",
            "fieldPath": f"$.lines[{line['index'] - 1}]",
            "lineIndex": line["index"],
            "polarity": "neutral",
            "weight": 0,
            "reason": "排盘结构化节点；解释层需结合用神、日月和动爻再定权重。",
        }
        for line in lines
    ]
    rule_summary = build_rule_summary(lines, {
        "xunkong": data["lunar"].get("xkong"),
        "ganzhi": data["lunar"].get("gz"),
    }, args.topic, data.get("bian"))
    structure = structural_tags(data, lines, rule_summary["yongshen"])

    return {
        "schemaVersion": "fortune-divination.liuyao.v1",
        "system": "liuyao-najia",
        "question": {
            "text": args.question or "",
            "topic": args.topic,
            "askedAt": args.date,
            "timezone": args.timezone,
        },
        "cast": {
            "method": args.method,
            "lineOrder": "bottom_to_top",
            "lines": line_values,
            "najiaParams": params,
        },
        "calendar": {
            "xunkong": data["lunar"].get("xkong"),
            "ganzhi": data["lunar"].get("gz"),
        },
        "hexagrams": {
            "primary": {
                "name": data["name"],
                "mark": data["mark"],
                "gong": data["gong"],
                "type": get_type(data["mark"]),
                "structuralTags": structure,
            },
            "changed": normalize_changed_hexagram(data.get("bian")),
            "hidden": data.get("hide"),
        },
        "lines": lines,
        "relations": {
            "shi": data["shiy"][0],
            "ying": data["shiy"][1],
            "movingLines": moving_lines,
        },
        "ruleSummary": rule_summary,
        "structuralTags": structure,
        "evidenceNodes": evidence_nodes,
        "counterEvidence": [
            {
                "id": "liuyao-v1-rule-boundary",
                "reason": "Phase 1A v1 已实现用神、日月、空亡和动爻生克的基础规则，但未覆盖全部经典细则。",
                "impact": "报告必须保留反证和现实边界，不得输出绝对应期或保证式结论。",
            }
        ],
        "audit": {
            "sourceLibrary": "bopo/najia",
            "sourceVersion": NAJIA_VERSION,
            "warnings": [],
        },
    }


def main():
    parser = argparse.ArgumentParser(description="Liuyao Najia chart JSON wrapper")
    parser.add_argument("--lines", required=True, help="Six line values, bottom to top, e.g. 7,8,7,8,9,6")
    parser.add_argument("--date", required=True, help="Question/cast time, e.g. 2026-05-07 12:00")
    parser.add_argument("--timezone", default="Asia/Shanghai")
    parser.add_argument("--question", default="")
    parser.add_argument("--topic", default="general")
    parser.add_argument("--gender", default="")
    parser.add_argument("--method", default="manual")
    args = parser.parse_args()

    try:
        result = build_chart(args)
        print(json.dumps(result, ensure_ascii=False, indent=2))
    except Exception as exc:
        print(json.dumps({
            "error": "liuyao_chart_error",
            "message": str(exc),
        }, ensure_ascii=False, indent=2))
        sys.exit(1)


if __name__ == "__main__":
    main()
