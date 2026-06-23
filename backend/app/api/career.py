from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.base import User, CareerProfile, AcademicRecord, Prediction
from app.schemas.career import CareerProfileCreate, CareerProfileResponse, CareerPredictionResponse
from app.api.deps import get_current_user
from app.ml.career_model import predict_career_outcomes
import json

router = APIRouter()

@router.post("/profile", response_model=CareerProfileResponse)
def save_career_profile(
    profile_in: CareerProfileCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    projects_data = [p.model_dump() for p in profile_in.projects]
    internships_data = [i.model_dump() for i in profile_in.internships]
    
    # Check if profile already exists
    career_prof = db.query(CareerProfile).filter(CareerProfile.user_id == current_user.id).first()
    if career_prof:
        career_prof.skills_json = profile_in.skills
        career_prof.certifications_json = profile_in.certifications
        career_prof.projects_json = projects_data
        career_prof.internships_json = internships_data
        career_prof.coding_commits_per_month = profile_in.coding_commits_per_month
    else:
        career_prof = CareerProfile(
            user_id=current_user.id,
            skills_json=profile_in.skills,
            certifications_json=profile_in.certifications,
            projects_json=projects_data,
            internships_json=internships_data,
            coding_commits_per_month=profile_in.coding_commits_per_month
        )
        db.add(career_prof)
        
    db.commit()
    db.refresh(career_prof)
    return career_prof

@router.get("/profile", response_model=CareerProfileResponse)
def get_career_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(CareerProfile).filter(CareerProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(
            status_code=404,
            detail="No career profile found for this user."
        )
    return profile

@router.get("/predict", response_model=CareerPredictionResponse)
def predict_career_me(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(CareerProfile).filter(CareerProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(
            status_code=400,
            detail="Please provide a career profile first."
        )
        
    # Get latest CGPA from Academic Record to serve as feature
    academic = db.query(AcademicRecord)\
                 .filter(AcademicRecord.user_id == current_user.id)\
                 .order_by(AcademicRecord.recorded_at.desc())\
                 .first()
    cgpa = academic.cgpa if academic else 7.0
    
    predictions_dict = predict_career_outcomes(
        cgpa=cgpa,
        skills=profile.skills_json,
        certifications=profile.certifications_json,
        projects=profile.projects_json,
        internships=profile.internships_json,
        coding_commits=profile.coding_commits_per_month
    )
    
    # Save to database predictions table
    pred_data = {
        "placement_probability": predictions_dict["placement_probability"],
        "job_readiness_score": predictions_dict["job_readiness_score"],
        "salary_range_min": predictions_dict["salary_range_min"],
        "salary_range_max": predictions_dict["salary_range_max"]
    }
    
    db_pred = Prediction(
        user_id=current_user.id,
        category="career",
        prediction_data=pred_data,
        SHAP_values=predictions_dict["shap_importance"],
        explanation={
            "missing_skills": predictions_dict["missing_skills"],
            "roadmap": predictions_dict["learning_roadmap"]
        }
    )
    db.add(db_pred)
    db.commit()
    
    return predictions_dict
