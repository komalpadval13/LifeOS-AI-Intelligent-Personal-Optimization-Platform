from datetime import datetime
from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field, ConfigDict
from uuid import UUID

class HabitTracker(BaseModel):
    sleep_hours: float = Field(..., ge=0, le=24)
    exercise: bool = Field(default=False)
    water_intake_ml: int = Field(default=2000, ge=0)

class TaskCreate(BaseModel):
    title: str
    status: Optional[str] = "pending"  # "pending", "completed"
    focus_hours: Optional[float] = Field(default=0.0, ge=0)
    screen_time_mins: Optional[int] = Field(default=0, ge=0)
    habits: HabitTracker

class TaskResponse(BaseModel):
    id: UUID
    user_id: UUID
    title: str
    status: str
    focus_hours: float
    screen_time_mins: int
    habits_json: Dict[str, Any]
    due_date: datetime
    completed_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

class ProductivityPredictionResponse(BaseModel):
    burnout_risk: float  # 0 to 100 percentage
    productivity_trend_score: float  # 0 to 100
    daily_optimization_suggestions: List[str]
    high_value_activities: List[str]
    confidence_score: float
    shap_importance: Dict[str, float]
