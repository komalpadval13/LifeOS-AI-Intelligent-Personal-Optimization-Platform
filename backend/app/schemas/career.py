from datetime import datetime
from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field, ConfigDict
from uuid import UUID

class ProjectDetail(BaseModel):
    title: str
    description: str
    complexity: str  # "Beginner", "Intermediate", "Advanced"

class InternshipDetail(BaseModel):
    company: str
    role: str
    duration_months: int

class CareerProfileCreate(BaseModel):
    skills: List[str]
    certifications: List[str]
    projects: List[ProjectDetail]
    internships: List[InternshipDetail]
    coding_commits_per_month: int = Field(default=0, ge=0)

class CareerProfileResponse(BaseModel):
    id: UUID
    user_id: UUID
    skills_json: List[str]
    certifications_json: List[str]
    projects_json: List[Dict[str, Any]]
    internships_json: List[Dict[str, Any]]
    coding_commits_per_month: int
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

class LearningRoadmapStep(BaseModel):
    topic: str
    duration: str
    resource_type: str  # "Course", "Project", "Book"
    details: str

class RecommendedProject(BaseModel):
    title: str
    description: str
    complexity: str
    skills_to_gain: List[str]

class CareerPredictionResponse(BaseModel):
    placement_probability: float  # 0 to 1
    job_readiness_score: float    # 0 to 100
    salary_range_min: float       # INR or USD depending on system
    salary_range_max: float
    missing_skills: List[str]
    learning_roadmap: List[LearningRoadmapStep]
    recommended_projects: List[RecommendedProject]
    confidence_score: float       # 0 to 100
    shap_importance: Dict[str, float]
