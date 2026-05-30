from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator

from services.intent_parser import parse_intent
from services.planner import PlanningError, create_plan

app = FastAPI(title="约行 Agent API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}


class PlanRequest(BaseModel):
    scenario: Literal["family", "friends"]
    message: str = Field(min_length=1)

    @field_validator("message")
    @classmethod
    def validate_message(cls, message: str) -> str:
        if not message.strip():
            raise ValueError("message must not be blank")
        return message.strip()


@app.post("/api/plan")
def plan_trip(request: PlanRequest) -> dict:
    intent = parse_intent(request.scenario, request.message)
    try:
        trace, plan = create_plan(intent)
    except PlanningError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error

    return {"intent": intent, "trace": trace, "plan": plan}
