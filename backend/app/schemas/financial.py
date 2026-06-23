from datetime import datetime
from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field, ConfigDict
from uuid import UUID

class FinancialRecordCreate(BaseModel):
    monthly_income: float = Field(..., ge=0)
    monthly_expenses: float = Field(..., ge=0)
    savings: float = Field(..., ge=0)
    investments: float = Field(..., ge=0)
    spending_categories: Dict[str, float] = Field(..., description="E.g., {'Rent': 15000, 'Food': 8000, 'Entertainment': 4000}")

class FinancialRecordResponse(BaseModel):
    id: UUID
    user_id: UUID
    monthly_income: float
    monthly_expenses: float
    savings: float
    investments: float
    spending_categories: Dict[str, float]
    recorded_at: datetime

    model_config = ConfigDict(from_attributes=True)

class FinancialPredictionResponse(BaseModel):
    future_savings_12m: List[float]  # 12 items for each of the next 12 months
    goal_achievement_timeline_months: Dict[str, float]  # Goal Title -> Months to achieve
    financial_health_score: float  # 0 to 100
    budget_recommendations: Dict[str, float]  # Proposed categories -> limits
    spending_pattern_alerts: List[str]
    confidence_score: float
    shap_importance: Dict[str, float]
