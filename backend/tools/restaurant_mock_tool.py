"""Local JSON-backed restaurant lookup tool."""

import json
from pathlib import Path
from typing import Any

DATA_FILE = Path(__file__).resolve().parents[1] / "data" / "mock_restaurants.json"


def search_restaurants(intent: dict[str, Any]) -> list[dict[str, Any]]:
    """Return restaurants matching the selected scenario and profile needs."""
    with DATA_FILE.open(encoding="utf-8") as data_file:
        restaurants = json.load(data_file)

    scenario_prefix = f"restaurant_{intent['scenario']}_"
    max_distance_km = intent["max_distance_km"]
    budget_per_person = intent["budget_per_person"]
    requirements = intent["restaurant_requirements"]
    needs_low_calorie = "low_calorie" in requirements
    needs_family_friendly = "family_friendly" in requirements
    needs_moderate_price = "moderate_price" in requirements

    return [
        restaurant
        for restaurant in restaurants
        if restaurant["id"].startswith(scenario_prefix)
        and restaurant["distance_km"] <= max_distance_km
        and (not needs_low_calorie or restaurant["low_calorie"])
        and (not needs_family_friendly or restaurant["family_friendly"])
        and (not needs_moderate_price or restaurant["avg_price"] <= budget_per_person)
    ]
