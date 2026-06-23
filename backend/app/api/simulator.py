from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.base import User, AcademicRecord, CareerProfile, FinancialRecord, Task, SimulationResult
from app.schemas.simulator import SimulationScenario, SimulationResponse, SimulationOutcome
from app.api.deps import get_current_user
from app.ml.academic_model import predict_academic_performance
from app.ml.career_model import predict_career_outcomes
from app.ml.financial_model import predict_financial_performance
from app.ml.productivity_model import predict_productivity_metrics
import numpy as np

router = APIRouter()

@router.post("/simulate", response_model=SimulationResponse)
def simulate_scenario(
    scenario: SimulationScenario,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Fetch base profile data
    academic = db.query(AcademicRecord)\
                 .filter(AcademicRecord.user_id == current_user.id)\
                 .order_by(AcademicRecord.recorded_at.desc())\
                 .first()
                 
    career = db.query(CareerProfile)\
               .filter(CareerProfile.user_id == current_user.id)\
               .first()
               
    financial = db.query(FinancialRecord)\
                  .filter(FinancialRecord.user_id == current_user.id)\
                  .order_by(FinancialRecord.recorded_at.desc())\
                  .first()
                  
    tasks = db.query(Task).filter(Task.user_id == current_user.id).all()
    
    if not (academic and career and financial):
        raise HTTPException(
            status_code=400,
            detail="To run a simulation, please ensure you have filled out academic, career, and financial records."
        )

    # 1. BASELINE CALCULATIONS
    base_acad = predict_academic_performance(
        attendance=academic.attendance,
        cgpa=academic.cgpa,
        assignment_rate=academic.assignment_completion_rate,
        study_hours=academic.study_hours_per_day
    )
    base_career = predict_career_outcomes(
        cgpa=academic.cgpa,
        skills=career.skills_json,
        certifications=career.certifications_json,
        projects=career.projects_json,
        internships=career.internships_json,
        coding_commits=career.coding_commits_per_month
    )
    
    # Format goals for base financial evaluation
    goals = [{"title": "Future Plan", "target_value": "500000"}]
    base_fin = predict_financial_performance(
        monthly_income=financial.monthly_income,
        monthly_expenses=financial.monthly_expenses,
        savings=financial.savings,
        investments=financial.investments,
        spending_categories=financial.spending_categories,
        goals=goals
    )
    
    base_academic_score = base_acad["semester_gpa_prediction"] * 10.0  # normalize to 100
    base_career_score = base_career["job_readiness_score"]
    # financial score: log scale of assets/income ratio or clean health score
    base_financial_score = base_fin["financial_health_score"]
    
    base_overall = (base_academic_score + base_career_score + base_financial_score) / 3.0
    
    # 2. SIMULATED CALCULATIONS
    sim_study_hours = academic.study_hours_per_day + scenario.extra_study_hours
    # project new cgpa from study hours increase
    sim_acad = predict_academic_performance(
        attendance=academic.attendance,
        cgpa=academic.cgpa,
        assignment_rate=academic.assignment_completion_rate,
        study_hours=sim_study_hours
    )
    
    # simulate skills and certs
    sim_skills = list(set(career.skills_json + scenario.add_skills))
    sim_certs = list(set(career.certifications_json + scenario.add_certifications))
    
    sim_career = predict_career_outcomes(
        cgpa=sim_acad["semester_gpa_prediction"], # use simulated GPA
        skills=sim_skills,
        certifications=sim_certs,
        projects=career.projects_json,
        internships=career.internships_json,
        coding_commits=career.coding_commits_per_month
    )
    
    # simulate financial variables
    # Daily savings compound daily
    sim_savings_boost = scenario.extra_savings_daily * 30.0  # extra savings per month
    sim_expenses = max(0.0, financial.monthly_expenses - sim_savings_boost)
    sim_fin = predict_financial_performance(
        monthly_income=financial.monthly_income,
        monthly_expenses=sim_expenses,
        savings=financial.savings,
        investments=financial.investments,
        spending_categories=financial.spending_categories,
        goals=goals
    )
    
    sim_academic_score = sim_acad["semester_gpa_prediction"] * 10.0
    sim_career_score = sim_career["job_readiness_score"]
    sim_financial_score = sim_fin["financial_health_score"]
    
    sim_overall = (sim_academic_score + sim_career_score + sim_financial_score) / 3.0
    
    # Compute relative improvement
    improvement = ((sim_overall - base_overall) / max(1.0, base_overall)) * 100.0
    
    # Generate explainable impact statements
    impacts = []
    if scenario.extra_study_hours > 0:
        gpa_diff = sim_acad["semester_gpa_prediction"] - academic.cgpa
        impacts.append(f"Studying {scenario.extra_study_hours} more hours/day is projected to raise your CGPA by {round(gpa_diff, 2)} grade points.")
        
    if scenario.extra_savings_daily > 0:
        annual_diff = sim_fin["future_savings_12m"][-1] - base_fin["future_savings_12m"][-1]
        impacts.append(f"Saving an extra ₹{scenario.extra_savings_daily}/day will compound to an extra ₹{round(annual_diff, 2)} saved in 12 months.")
        
    if scenario.add_certifications:
        readiness_diff = sim_career["job_readiness_score"] - base_career["job_readiness_score"]
        impacts.append(f"Completing certification(s) '{', '.join(scenario.add_certifications)}' will boost job readiness score by {round(readiness_diff, 1)} points.")
        
    if scenario.add_skills:
        skill_count_diff = len(sim_skills) - len(career.skills_json)
        impacts.append(f"Adding {skill_count_diff} core skill(s) bridges placement gaps, increasing placement confidence.")

    if not impacts:
        impacts.append("No modifications submitted. Future outcomes match the baseline trajectory.")

    # Format output structures
    base_outcomes = SimulationOutcome(
        academic_score=round(base_academic_score, 1),
        career_score=round(base_career_score, 1),
        financial_score=round(base_financial_score, 1),
        overall_score=round(base_overall, 1)
    )
    
    simulated_outcomes = SimulationOutcome(
        academic_score=round(sim_academic_score, 1),
        career_score=round(sim_career_score, 1),
        financial_score=round(sim_financial_score, 1),
        overall_score=round(sim_overall, 1)
    )
    
    # Save simulation result to DB
    db_res = SimulationResult(
        user_id=current_user.id,
        scenario_query=scenario.scenario_query,
        base_outcomes=base_outcomes.model_dump(),
        simulated_outcomes=simulated_outcomes.model_dump(),
        percentage_improvement=round(improvement, 2)
    )
    db.add(db_res)
    db.commit()
    
    return {
        "scenario_query": scenario.scenario_query,
        "base_outcomes": base_outcomes,
        "simulated_outcomes": simulated_outcomes,
        "percentage_improvement": round(improvement, 2),
        "explainable_impacts": impacts
    }
