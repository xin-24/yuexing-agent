"""Mock activity ticket and restaurant booking tool."""

from typing import Any


def purchase_activity_ticket(plan_id: str, activity: dict[str, Any]) -> dict[str, str]:
    """Return a successful Mock ticket purchase action."""
    return {
        "action_type": "ticket_purchase",
        "status": "success",
        "target": activity["name"],
        "confirmation_no": f"TICKET-{plan_id.upper()}",
        "detail": f"已模拟购买 {activity['name']} 门票",
    }


def book_restaurant(plan_id: str, restaurant: dict[str, Any]) -> dict[str, str]:
    """Return a successful Mock restaurant booking action."""
    return {
        "action_type": "restaurant_booking",
        "status": "success",
        "target": restaurant["name"],
        "confirmation_no": f"TABLE-{plan_id.upper()}",
        "detail": f"已模拟预约 {restaurant['name']} 用餐座位",
    }
