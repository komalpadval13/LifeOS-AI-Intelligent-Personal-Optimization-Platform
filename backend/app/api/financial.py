from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.base import User, FinancialRecord, Goal, Prediction
from app.schemas.financial import FinancialRecordCreate, FinancialRecordResponse, FinancialPredictionResponse
from app.api.deps import get_current_user
from app.ml.financial_model import predict_financial_performance
import json

router = APIRouter()

@router.post("/record", response_model=FinancialRecordResponse)
def save_financial_record(
    record_in: FinancialRecordCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    financial_rec = FinancialRecord(
        user_id=current_user.id,
        monthly_income=record_in.monthly_income,
        monthly_expenses=record_in.monthly_expenses,
        savings=record_in.savings,
        investments=record_in.investments,
        spending_categories=record_in.spending_categories
    )
    db.add(financial_rec)
    db.commit()
    db.refresh(financial_rec)
    return financial_rec

@router.get("/record", response_model=FinancialRecordResponse)
def get_financial_record(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    record = db.query(FinancialRecord)\
               .filter(FinancialRecord.user_id == current_user.id)\
               .order_by(FinancialRecord.recorded_at.desc())\
               .first()
    if not record:
        raise HTTPException(
            status_code=404,
            detail="No financial records found for this user."
        )
    return record

@router.get("/predict", response_model=FinancialPredictionResponse)
def predict_financial_me(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    record = db.query(FinancialRecord)\
               .filter(FinancialRecord.user_id == current_user.id)\
               .order_by(FinancialRecord.recorded_at.desc())\
               .first()
    if not record:
        raise HTTPException(
            status_code=400,
            detail="Please provide financial records first."
        )
        
    # Get active goals to compute milestone timelines
    goals = db.query(Goal).filter(Goal.user_id == current_user.id, Goal.status == "active").all()
    goals_list = [{"title": g.title, "target_value": g.target_value} for g in goals]
    
    predictions_dict = predict_financial_performance(
        monthly_income=record.monthly_income,
        monthly_expenses=record.monthly_expenses,
        savings=record.savings,
        investments=record.investments,
        spending_categories=record.spending_categories,
        goals=goals_list
    )
    
    # Save to database predictions table
    pred_data = {
        "future_savings_12m": predictions_dict["future_savings_12m"],
        "financial_health_score": predictions_dict["financial_health_score"]
    }
    
    db_pred = Prediction(
        user_id=current_user.id,
        category="financial",
        prediction_data=pred_data,
        SHAP_values=predictions_dict["shap_importance"],
        explanation={
            "budget_recommendations": predictions_dict["budget_recommendations"],
            "spending_pattern_alerts": predictions_dict["spending_pattern_alerts"],
            "goal_achievement_timeline_months": predictions_dict["goal_achievement_timeline_months"]
        }
    )
    db.add(db_pred)
    db.commit()
    
    return predictions_dict
