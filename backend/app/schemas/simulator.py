from datetime import datetime
from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field
from uuid import UUID

class SimulationScenario(BaseModel):
    scenario_query: str = Field(..., description="E.g., 'What if I study 2 extra hours daily?'")
    extra_study_hours: float = Field(default=0.0, ge=0)
    extra_savings_daily: float = Field(default=0.0, ge=0)
    add_certifications: List[str] = Field(default_factory=list)
    add_skills: List[str] = Field(default_factory=list)

class SimulationOutcome(BaseModel):
    academic_score: float  # projected CGPA/GPA
    career_score: float    # job readiness / placement prob (0-100)
    financial_score: float # projected savings in 12m
    overall_score: float   # composite life score

class SimulationResponse(BaseModel):
    scenario_query: str
    base_outcomes: SimulationOutcome
    simulated_outcomes: SimulationOutcome
    percentage_improvement: float
    explainable_impacts: List[str]
