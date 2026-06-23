from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.base import User, AcademicRecord, Prediction
from app.schemas.academic import AcademicRecordCreate, AcademicRecordResponse, AcademicPredictionResponse
from app.api.deps import get_current_user
from app.ml.academic_model import predict_academic_performance
import json

router = APIRouter()

@router.post("/record", response_model=AcademicRecordResponse)
def save_academic_record(
    record_in: AcademicRecordCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Convert subjects Pydantic models to dictionaries
    subjects_data = [s.model_dump() for s in record_in.subjects]
    
    academic_rec = AcademicRecord(
        user_id=current_user.id,
        attendance=record_in.attendance,
        cgpa=record_in.cgpa,
        subjects_json=subjects_data,
        assignment_completion_rate=record_in.assignment_completion_rate,
        study_hours_per_day=record_in.study_hours_per_day
    )
    db.add(academic_rec)
    db.commit()
    db.refresh(academic_rec)
    return academic_rec

@router.get("/record", response_model=AcademicRecordResponse)
def get_academic_record(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    record = db.query(AcademicRecord)\
               .filter(AcademicRecord.user_id == current_user.id)\
               .order_by(AcademicRecord.recorded_at.desc())\
               .first()
    if not record:
        raise HTTPException(
            status_code=404,
            detail="No academic records found for this user."
        )
    return record

@router.get("/predict", response_model=AcademicPredictionResponse)
def predict_academic_me(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    record = db.query(AcademicRecord)\
               .filter(AcademicRecord.user_id == current_user.id)\
               .order_by(AcademicRecord.recorded_at.desc())\
               .first()
    if not record:
        raise HTTPException(
            status_code=400,
            detail="Please provide academic records first before running predictions."
        )
        
    predictions_dict = predict_academic_performance(
        attendance=record.attendance,
        cgpa=record.cgpa,
        assignment_rate=record.assignment_completion_rate,
        study_hours=record.study_hours_per_day
    )
    
    # Save to database predictions table
    pred_data = {
        "semester_gpa_prediction": predictions_dict["semester_gpa_prediction"],
        "backlog_risk": predictions_dict["backlog_risk"],
        "exam_performance_prob": predictions_dict["exam_performance_prob"]
    }
    
    db_pred = Prediction(
        user_id=current_user.id,
        category="academic",
        prediction_data=pred_data,
        SHAP_values=predictions_dict["shap_importance"],
        explanation={"suggestions": predictions_dict["improvement_suggestions"]}
    )
    db.add(db_pred)
    db.commit()
    
    return predictions_dict
