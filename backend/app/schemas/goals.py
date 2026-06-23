from datetime import datetime
from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field, ConfigDict
from uuid import UUID

class MilestoneCreate(BaseModel):
    milestone: str
    completed: bool = False

class GoalCreate(BaseModel):
    title: str
    goal_type: str  # "placement", "higher_studies", "startup", "financial_independence"
    target_value: str
    milestones: List[MilestoneCreate]
    deadline: datetime

class GoalResponse(BaseModel):
    id: UUID
    user_id: UUID
    title: str
    goal_type: str
    target_value: str
    progress: float
    milestones_json: List[Dict[str, Any]]
    status: str
    deadline: datetime
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
