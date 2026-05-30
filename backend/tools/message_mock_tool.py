"""Mock message notification tool."""

from typing import Any


def send_plan_message(
    plan_id: str,
    plan: dict[str, Any],
    completed_actions: list[dict[str, str]],
) -> dict[str, str]:
    """Return a successful Mock group notification action."""
    target = "家庭群聊" if plan.get("scenario") == "family" else "朋友群聊"
    completed_targets = "、".join(action["target"] for action in completed_actions)
    return {
        "action_type": "message_notification",
        "status": "success",
        "target": target,
        "confirmation_no": f"MESSAGE-{plan_id.upper()}",
        "detail": f"已模拟发送行程确认消息至{target}",
        "content": f"行程已确认：{plan.get('title', '本次安排')}。已完成：{completed_targets}。",
    }
