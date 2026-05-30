"""Single-plan generation for the MVP flow."""

from datetime import datetime, timedelta
from typing import Any

from tools.poi_mock_tool import search_pois
from tools.restaurant_mock_tool import search_restaurants


class PlanningError(Exception):
    """Raised when the local Mock data cannot satisfy a planning request."""


def _add_minutes(time_value: str, minutes: int) -> str:
    parsed_time = datetime.strptime(time_value, "%H:%M")
    return (parsed_time + timedelta(minutes=minutes)).strftime("%H:%M")


def _minutes_between(start_at: str, end_at: str) -> int:
    start_time = datetime.strptime(start_at, "%H:%M")
    end_time = datetime.strptime(end_at, "%H:%M")
    return int((end_time - start_time).total_seconds() // 60)


def _time_range(start_at: str, duration_minutes: int) -> tuple[str, str]:
    end_at = _add_minutes(start_at, duration_minutes)
    return f"{start_at}-{end_at}", end_at


def _describe_constraints(intent: dict[str, Any]) -> str:
    constraints = []
    if intent["child_age"] is not None:
        constraints.append(f"{intent['child_age']} 岁孩子")
    if intent["low_calorie_requested"]:
        constraints.append("轻食低卡")
    if intent["nearby_requested"]:
        constraints.append("距离近")
    constraints.append(f"{intent['time_window']} 时间段")
    constraints.append(f"人均预算不超过 {intent['budget_per_person']} 元")
    return "、".join(constraints)


def _build_family_plan(
    intent: dict[str, Any],
    pois: list[dict[str, Any]],
    restaurants: list[dict[str, Any]],
) -> tuple[dict[str, Any], dict[str, Any], list[dict[str, Any]]]:
    selected_poi = pois[0]
    selected_restaurant = restaurants[0]
    start_at = intent["time_window"].split("-")[0]
    activity_time, activity_end = _time_range(start_at, selected_poi["duration_minutes"])
    meal_start = _add_minutes(activity_end, 30)
    meal_time, _ = _time_range(meal_start, 60)

    stops = [
        {
            "kind": "activity",
            "time": activity_time,
            "name": selected_poi["name"],
            "address": selected_poi["mock_address"],
            "distance_km": selected_poi["distance_km"],
            "duration_minutes": selected_poi["duration_minutes"],
            "tags": selected_poi["tags"],
            "why_recommended": selected_poi["why_recommended"],
        },
        {
            "kind": "restaurant",
            "time": meal_time,
            "name": selected_restaurant["name"],
            "address": selected_restaurant["mock_address"],
            "distance_km": selected_restaurant["distance_km"],
            "avg_price": selected_restaurant["avg_price"],
            "queue_minutes": selected_restaurant["queue_minutes"],
            "tags": selected_restaurant["tags"],
            "why_recommended": selected_restaurant["why_recommended"],
        },
    ]
    return selected_poi, selected_restaurant, stops


def _build_friends_plan(
    intent: dict[str, Any],
    pois: list[dict[str, Any]],
    restaurants: list[dict[str, Any]],
) -> tuple[dict[str, Any], dict[str, Any], list[dict[str, Any]]]:
    selected_restaurant = restaurants[0]
    start_at, window_end = intent["time_window"].split("-")
    meal_time, meal_end = _time_range(start_at, 90)
    activity_start = _add_minutes(meal_end, 15)
    available_minutes = _minutes_between(activity_start, window_end)
    selected_poi = next(
        (poi for poi in pois if poi["duration_minutes"] <= available_minutes),
        pois[0],
    )
    activity_time, _ = _time_range(activity_start, selected_poi["duration_minutes"])

    stops = [
        {
            "kind": "restaurant",
            "time": meal_time,
            "name": selected_restaurant["name"],
            "address": selected_restaurant["mock_address"],
            "distance_km": selected_restaurant["distance_km"],
            "avg_price": selected_restaurant["avg_price"],
            "queue_minutes": selected_restaurant["queue_minutes"],
            "tags": selected_restaurant["tags"],
            "why_recommended": selected_restaurant["why_recommended"],
        },
        {
            "kind": "activity",
            "time": activity_time,
            "name": selected_poi["name"],
            "address": selected_poi["mock_address"],
            "distance_km": selected_poi["distance_km"],
            "duration_minutes": selected_poi["duration_minutes"],
            "tags": selected_poi["tags"],
            "why_recommended": selected_poi["why_recommended"],
        },
    ]
    return selected_poi, selected_restaurant, stops


def create_plan(intent: dict[str, Any]) -> tuple[list[str], dict[str, Any]]:
    """Query local tools and combine their first suitable result into one plan."""
    pois = search_pois(intent)
    restaurants = search_restaurants(intent)
    if not pois:
        raise PlanningError("没有找到符合当前约束的活动地点")
    if not restaurants:
        raise PlanningError("没有找到符合当前约束的餐厅")

    if intent["scenario"] == "family":
        selected_poi, selected_restaurant, stops = _build_family_plan(
            intent, pois, restaurants
        )
        title = "亲子家庭半日轻松出行"
    else:
        selected_poi, selected_restaurant, stops = _build_friends_plan(
            intent, pois, restaurants
        )
        title = "朋友聚会轻松晚间安排"

    plan = {
        "plan_id": f"plan_{intent['scenario']}_001",
        "scenario": intent["scenario"],
        "title": title,
        "time_window": intent["time_window"],
        "home_area": intent["home_area"],
        "stops": stops,
        "notes": ["地点与预约结果均为比赛 Demo Mock 数据", "确认后将模拟完成预约与消息通知"],
    }
    trace = [
        f"解析用户需求：识别为{intent['scenario_name']}",
        f"提取约束：{_describe_constraints(intent)}",
        f"查询活动地点：找到 {len(pois)} 个候选，推荐 {selected_poi['name']}",
        f"查询餐厅：找到 {len(restaurants)} 个候选，推荐 {selected_restaurant['name']}",
        f"组合行程：生成 {intent['time_window']} 方案",
        "等待用户确认执行",
    ]
    return trace, plan
