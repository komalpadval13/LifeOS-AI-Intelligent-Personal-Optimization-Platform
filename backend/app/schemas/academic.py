from datetime import datetime
from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field, ConfigDict
from uuid import UUID

class SubjectDetail(BaseModel):
    subject: str = Field(..., description="Name of the subject")
    marks: float = Field(..., ge=0, le=100, description="Marks out of 100")
    credits: int = Field(..., ge=1, le=6, description="Subject credits")

class AcademicRecordCreate(BaseModel):
    attendance: float = Field(..., ge=0, le=100)
    cgpa: float = Field(..., ge=0, le=10)
    subjects: List[SubjectDetail]
    assignment_completion_rate: float = Field(..., ge=0, le=100)
    study_hours_per_day: float = Field(..., ge=0, le=24)

class AcademicRecordResponse(BaseModel):
    id: UUID
    user_id: UUID
    attendance: float
    cgpa: float
    subjects_json: List[Dict[str, Any]]
    assignment_completion_rate: float
    study_hours_per_day: float
    recorded_at: datetime

    model_config = ConfigDict(from_attributes=True)

class AcademicPredictionResponse(BaseModel):
    semester_gpa_prediction: float
    backlog_risk: float  # 0 to 1 risk score
    exam_performance_prob: float  # 0 to 1 probability of high performance
    confidence_score: float  # 0 to 100 percentage
    improvement_suggestions: List[str]
    shap_importance: Dict[str, float]
