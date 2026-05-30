"""Mock plan execution service for the MVP flow."""

from typing import Any

from tools.booking_mock_tool import book_restaurant, purchase_activity_ticket
from tools.message_mock_tool import send_plan_message


class ExecutionError(Exception):
    """Raised when a submitted plan cannot be executed."""


def _find_stop(plan: dict[str, Any], kind: str) -> dict[str, Any]:
    stops = plan.get("stops")
    if not isinstance(stops, list):
        raise ExecutionError("方案缺少可执行的行程节点")

    stop = next(
        (
            item
            for item in stops
            if isinstance(item, dict) and item.get("kind") == kind
        ),
        None,
    )
    if stop is None:
        raise ExecutionError(f"方案缺少 {kind} 行程节点")
    if not isinstance(stop.get("name"), str) or not stop["name"].strip():
        raise ExecutionError(f"{kind} 行程节点缺少名称")

    return stop


def execute_plan(plan_id: str, plan: dict[str, Any]) -> dict[str, Any]:
    """Mock activity ticketing, restaurant booking and message notification."""
    if plan.get("plan_id") != plan_id:
        raise ExecutionError("plan_id 与方案内容不一致")

    activity = _find_stop(plan, "activity")
    restaurant = _find_stop(plan, "restaurant")
    booking_actions = [
        purchase_activity_ticket(plan_id, activity),
        book_restaurant(plan_id, restaurant),
    ]
    message_action = send_plan_message(plan_id, plan, booking_actions)
    actions = [*booking_actions, message_action]

    return {
        "status": "success",
        "summary": {
            "plan_id": plan_id,
            "title": plan.get("title", "已确认行程"),
            "activity": activity["name"],
            "restaurant": restaurant["name"],
            "notification_target": message_action["target"],
            "completed_action_count": len(actions),
            "message": "行程已确认，Mock 购票、预约和消息通知均已完成",
        },
        "actions": actions,
    }
