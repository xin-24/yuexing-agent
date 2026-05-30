"""Local JSON-backed POI lookup tool."""

import json
from pathlib import Path
from typing import Any

DATA_FILE = Path(__file__).resolve().parents[1] / "data" / "mock_pois.json"


def search_pois(intent: dict[str, Any]) -> list[dict[str, Any]]:
    """Return POIs matching the selected scenario and required constraints."""
    with DATA_FILE.open(encoding="utf-8") as data_file:
        pois = json.load(data_file)

    scenario_prefix = f"poi_{intent['scenario']}_"
    max_distance_km = intent["max_distance_km"]
    needs_child_friendly = "child_friendly" in intent["poi_requirements"]

    return [
        poi
        for poi in pois
        if poi["id"].startswith(scenario_prefix)
        and poi["distance_km"] <= max_distance_km
        and (not needs_child_friendly or poi["child_friendly"])
    ]
