import os
import sys
import pandas as pd
import numpy as np
import joblib
from sqlalchemy.orm import Session

# Add parent directory to path so app can be imported
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from app.core.database import SessionLocal, Base, engine
from app.core.config import settings
from app.models.base import User, AcademicRecord, CareerProfile, FinancialRecord, Task, Goal

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from xgboost import XGBRegressor, XGBClassifier

def load_data_from_db():
    db = SessionLocal()
    try:
        users = db.query(User).all()
        academic_data = db.query(AcademicRecord).all()
        career_data = db.query(CareerProfile).all()
        financial_data = db.query(FinancialRecord).all()
        task_data = db.query(Task).all()
        
        # Transform SQLAlchemy objects to DataFrames
        users_df = pd.DataFrame([{
            'id': u.id,
            'type': u.profile_metadata.get('type') if u.profile_metadata else 'normal'
        } for u in users])
        
        academic_df = pd.DataFrame([{
            'user_id': a.user_id,
            'attendance': a.attendance,
            'cgpa': a.cgpa,
            'assignment_completion_rate': a.assignment_completion_rate,
            'study_hours_per_day': a.study_hours_per_day
        } for a in academic_data])
        
        career_df = pd.DataFrame([{
            'user_id': c.user_id,
            'num_skills': len(c.skills_json),
            'num_certs': len(c.certifications_json),
            'num_projects': len(c.projects_json),
            'has_internship': 1 if len(c.internships_json) > 0 else 0,
            'coding_commits': c.coding_commits_per_month
        } for c in career_data])
        
        # Aggregate task stats per user
        tasks_agg = {}
        for t in task_data:
            uid = t.user_id
            if uid not in tasks_agg:
                tasks_agg[uid] = {
                    'focus_hours_sum': 0.0,
                    'screen_time_sum': 0.0,
                    'completed_count': 0,
                    'total_count': 0,
                    'sleep_hours_avg': 0.0,
                    'exercise_count': 0
                }
            
            tasks_agg[uid]['focus_hours_sum'] += t.focus_hours
            tasks_agg[uid]['screen_time_sum'] += t.screen_time_mins
            tasks_agg[uid]['total_count'] += 1
            if t.status == 'completed':
                tasks_agg[uid]['completed_count'] += 1
                
            habits = t.habits_json if isinstance(t.habits_json, dict) else {}
            tasks_agg[uid]['sleep_hours_avg'] += habits.get('sleep_hours', 7.0)
            if habits.get('exercise', False):
                tasks_agg[uid]['exercise_count'] += 1
                
        tasks_list = []
        for uid, stats in tasks_agg.items():
            tasks_list.append({
                'user_id': uid,
                'focus_hours': stats['focus_hours_sum'] / max(1, stats['total_count']) * 5,  # scale back to daily representative
                'screen_time_mins': stats['screen_time_sum'] / max(1, stats['total_count']) * 5,
                'task_completion_rate': (stats['completed_count'] / max(1, stats['total_count'])) * 100,
                'sleep_hours': stats['sleep_hours_avg'] / max(1, stats['total_count']),
                'exercise': 1 if stats['exercise_count'] > 0 else 0
            })
        tasks_df = pd.DataFrame(tasks_list)
        
        # Merge all into one Master DataFrame for correlations
        master_df = users_df.merge(academic_df, left_on='id', right_on='user_id', how='inner')
        master_df = master_df.merge(career_df, on='user_id', how='inner')
        master_df = master_df.merge(tasks_df, on='user_id', how='inner')
        
        return master_df
    finally:
        db.close()

def train_academic_models(df: pd.DataFrame):
    print("Training Academic Prediction models...")
    X = df[['attendance', 'assignment_completion_rate', 'study_hours_per_day']]
    
    # Simulating targets based on academic theory
    # Semester GPA: strongly dependent on study hours, attendance, assignments
    y_gpa = np.clip(
        3.0 + 
        0.035 * df['attendance'] + 
        0.012 * df['assignment_completion_rate'] + 
        0.22 * df['study_hours_per_day'] + 
        np.random.normal(0, 0.15, size=len(df)),
        0.0, 10.0
    )
    
    # Backlog Risk: binary classification (1 = backlog risk, 0 = safe)
    # Risk increases if attendance is low or study hours are very low
    y_backlog_prob = 1.0 / (1.0 + np.exp(
        - ( -0.15 * (df['attendance'] - 75) - 1.2 * (df['study_hours_per_day'] - 2.0) - 1.5)
    ))
    y_backlog = (y_backlog_prob > 0.55).astype(int)
    
    # Train GPA Regressor
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    
    gpa_model = XGBRegressor(n_estimators=100, max_depth=3, learning_rate=0.08, random_state=42)
    gpa_model.fit(X_scaled, y_gpa)
    
    # Train Backlog Risk Classifier
    backlog_model = XGBClassifier(n_estimators=100, max_depth=3, learning_rate=0.08, random_state=42)
    backlog_model.fit(X_scaled, y_backlog)
    
    # Save assets
    joblib.dump(scaler, settings.MODEL_DIR / "academic_scaler.joblib")
    joblib.dump(gpa_model, settings.MODEL_DIR / "academic_gpa_model.joblib")
    joblib.dump(backlog_model, settings.MODEL_DIR / "academic_backlog_model.joblib")
    
    print("Academic models trained & saved!")

def train_career_models(df: pd.DataFrame):
    print("Training Career Prediction models...")
    X = df[['cgpa', 'num_skills', 'num_certs', 'num_projects', 'has_internship', 'coding_commits']]
    
    # Placement probability (0-1)
    # Higher commits, projects, internships, and cgpa increase probability
    y_placement_prob = 1.0 / (1.0 + np.exp(
        - ( 0.6 * (df['cgpa'] - 7.5) + 0.4 * df['num_skills'] + 0.8 * df['num_certs'] + 
            1.2 * df['num_projects'] + 2.0 * df['has_internship'] + 0.03 * df['coding_commits'] - 5.0)
    ))
    y_placed = (y_placement_prob > 0.5).astype(int)
    
    # Job readiness score (0-100)
    y_readiness = np.clip(
        15.0 * df['cgpa']/10.0 + 
        3.0 * df['num_skills'] + 
        5.0 * df['num_certs'] + 
        10.0 * df['num_projects'] + 
        25.0 * df['has_internship'] + 
        0.25 * df['coding_commits'] + 
        np.random.normal(0, 3.0, size=len(df)),
        0.0, 100.0
    )
    
    # Salary estimate in INR (regression)
    # Starting base of 3,00000 to 18,00000 per year
    y_salary = np.clip(
        250000 + 
        25000 * df['cgpa'] + 
        35000 * df['num_skills'] + 
        50000 * df['num_certs'] + 
        120000 * df['num_projects'] + 
        250000 * df['has_internship'] + 
        2500 * df['coding_commits'] + 
        np.random.normal(0, 40000, size=len(df)),
        300000, 1800000
    )
    
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    
    placement_model = XGBClassifier(n_estimators=120, max_depth=4, learning_rate=0.07, random_state=42)
    placement_model.fit(X_scaled, y_placed)
    
    readiness_model = XGBRegressor(n_estimators=120, max_depth=4, learning_rate=0.07, random_state=42)
    readiness_model.fit(X_scaled, y_readiness)
    
    salary_model = XGBRegressor(n_estimators=120, max_depth=4, learning_rate=0.07, random_state=42)
    salary_model.fit(X_scaled, y_salary)
    
    # Save assets
    joblib.dump(scaler, settings.MODEL_DIR / "career_scaler.joblib")
    joblib.dump(placement_model, settings.MODEL_DIR / "career_placement_model.joblib")
    joblib.dump(readiness_model, settings.MODEL_DIR / "career_readiness_model.joblib")
    joblib.dump(salary_model, settings.MODEL_DIR / "career_salary_model.joblib")
    
    print("Career models trained & saved!")

def train_productivity_models(df: pd.DataFrame):
    print("Training Productivity & Burnout models...")
    X = df[['focus_hours', 'screen_time_mins', 'task_completion_rate', 'sleep_hours', 'exercise']]
    
    # Burnout Risk (binary classification: 1 = high risk, 0 = low risk)
    # High screen time, low sleep hours, and high focus hours contribute to burnout
    y_burnout_prob = 1.0 / (1.0 + np.exp(
        - ( 0.5 * df['focus_hours'] + 0.008 * df['screen_time_mins'] - 1.2 * df['sleep_hours'] - 
            1.5 * df['exercise'] - 0.02 * df['task_completion_rate'] + 2.0)
    ))
    y_burnout = (y_burnout_prob > 0.55).astype(int)
    
    # Productivity Trend Score (0-100)
    y_trend = np.clip(
        35.0 + 
        4.0 * df['focus_hours'] - 
        0.02 * df['screen_time_mins'] + 
        0.3 * df['task_completion_rate'] + 
        2.5 * df['sleep_hours'] + 
        8.0 * df['exercise'] + 
        np.random.normal(0, 4.0, size=len(df)),
        0.0, 100.0
    )
    
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    
    burnout_model = XGBClassifier(n_estimators=100, max_depth=3, learning_rate=0.08, random_state=42)
    burnout_model.fit(X_scaled, y_burnout)
    
    trend_model = XGBRegressor(n_estimators=100, max_depth=3, learning_rate=0.08, random_state=42)
    trend_model.fit(X_scaled, y_trend)
    
    # Save assets
    joblib.dump(scaler, settings.MODEL_DIR / "productivity_scaler.joblib")
    joblib.dump(burnout_model, settings.MODEL_DIR / "productivity_burnout_model.joblib")
    joblib.dump(trend_model, settings.MODEL_DIR / "productivity_trend_model.joblib")
    
    print("Productivity models trained & saved!")

def run_pipeline():
    # Make sure output directory exists
    settings.MODEL_DIR.mkdir(parents=True, exist_ok=True)
    
    df = load_data_from_db()
    if len(df) == 0:
        print("No user data found in the database. Run seed_data.py first!")
        return
        
    print(f"Loaded {len(df)} user profiles for model training.")
    train_academic_models(df)
    train_career_models(df)
    train_productivity_models(df)
    print("All ML models trained and saved to:", settings.MODEL_DIR)

if __name__ == "__main__":
    run_pipeline()
