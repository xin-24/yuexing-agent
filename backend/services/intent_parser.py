"""Rule-based intent parsing for the MVP flow."""

import json
import re
from pathlib import Path
from typing import Any

DATA_DIR = Path(__file__).resolve().parents[1] / "data"
SUPPORTED_SCENARIOS = {"family", "friends"}


def _load_profile(scenario: str) -> dict[str, Any]:
    if scenario not in SUPPORTED_SCENARIOS:
        raise ValueError(f"Unsupported scenario: {scenario}")

    profile_path = DATA_DIR / f"{scenario}_profile.json"
    with profile_path.open(encoding="utf-8") as profile_file:
        return json.load(profile_file)


def _find_child_age(message: str, profile: dict[str, Any]) -> int | None:
    age_match = re.search(r"(\d+)\s*岁", message)
    if age_match:
        return int(age_match.group(1))

    for member in profile.get("members", []):
        if member.get("role") == "child":
            return member.get("age")

    return None


def _find_budget(message: str, default_budget: int) -> int:
    budget_match = re.search(
        r"(?:人均|每人|预算)\s*(?:不超过|控制在|大概|约)?\s*(\d+)",
        message,
    )
    if budget_match:
        return int(budget_match.group(1))

    return default_budget


def parse_intent(scenario: str, message: str) -> dict[str, Any]:
    """Extract demo-ready constraints from the selected profile and message."""
    profile = _load_profile(scenario)
    defaults = profile["default_constraints"]
    restaurant_requirements = list(defaults.get("restaurant_need", []))
    poi_requirements = list(defaults.get("poi_need", []))

    nearby_requested = any(
        keyword in message for keyword in ("别太远", "不要太远", "附近", "就近", "近一点")
    )
    low_calorie_requested = "low_calorie" in restaurant_requirements or any(
        keyword in message for keyword in ("减肥", "减脂", "低卡", "轻食", "清淡")
    )

    return {
        "scenario": profile["id"],
        "scenario_name": profile["display_name"],
        "message": message,
        "home_area": profile["home_area"],
        "time_window": defaults["time_window"],
        "max_distance_km": defaults["max_distance_km"],
        "travel_mode": defaults["travel_mode"],
        "budget_per_person": _find_budget(message, defaults["budget_per_person"]),
        "child_age": _find_child_age(message, profile),
        "nearby_requested": nearby_requested,
        "low_calorie_requested": low_calorie_requested,
        "family_friendly_requested": "family_friendly" in restaurant_requirements,
        "poi_requirements": poi_requirements,
        "restaurant_requirements": restaurant_requirements,
    }
