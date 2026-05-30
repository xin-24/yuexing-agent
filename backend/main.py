from typing import Any, Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator

from services.executor import ExecutionError, execute_plan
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


class ExecuteRequest(BaseModel):
    plan_id: str = Field(min_length=1)
    plan: dict[str, Any]

    @field_validator("plan_id")
    @classmethod
    def validate_plan_id(cls, plan_id: str) -> str:
        if not plan_id.strip():
            raise ValueError("plan_id must not be blank")
        return plan_id.strip()


@app.post("/api/execute")
def execute_trip(request: ExecuteRequest) -> dict:
    try:
        return execute_plan(request.plan_id, request.plan)
    except ExecutionError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
