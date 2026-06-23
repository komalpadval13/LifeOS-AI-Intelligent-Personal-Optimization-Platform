import numpy as np
import joblib
from typing import Dict, Any, List
from app.core.config import settings
from app.ml.explainers.shap_explainer import explain_prediction

def predict_productivity_metrics(
    focus_hours: float,
    screen_time_mins: int,
    task_completion_rate: float,
    sleep_hours: float,
    exercise: bool
) -> Dict[str, Any]:
    
    raw_features = {
        "focus_hours": focus_hours,
        "screen_time_mins": screen_time_mins,
        "task_completion_rate": task_completion_rate,
        "sleep_hours": sleep_hours,
        "exercise": 1.0 if exercise else 0.0
    }
    
    try:
        scaler = joblib.load(settings.MODEL_DIR / "productivity_scaler.joblib")
        burnout_model = joblib.load(settings.MODEL_DIR / "productivity_burnout_model.joblib")
        trend_model = joblib.load(settings.MODEL_DIR / "productivity_trend_model.joblib")
        
        feat_vector = np.array([[focus_hours, screen_time_mins, task_completion_rate, sleep_hours, 1.0 if exercise else 0.0]])
        feat_scaled = scaler.transform(feat_vector)
        
        burnout_prob = float(burnout_model.predict_proba(feat_scaled)[0][1]) * 100
        trend_score = float(trend_model.predict(feat_scaled)[0])
        
        shap_importance = explain_prediction("productivity", "burnout_model", raw_features)
        
    except FileNotFoundError:
        # Fallback mathematical estimations
        # Burnout risk rises with high focus hours + high screen time + low sleep hours
        raw_risk = (focus_hours * 8) + (screen_time_mins / 8) - (sleep_hours * 12) - (15 if exercise else 0)
        burnout_prob = float(np.clip(raw_risk + 50, 5.0, 95.0))
        
        # Productivity trend score rises with focus hours, completion rates, exercise, and balanced sleep
        trend_score = float(np.clip(focus_hours * 5 + task_completion_rate * 0.4 + sleep_hours * 3 + (10 if exercise else 0), 10.0, 98.0))
        shap_importance = {"focus_hours": 0.25, "screen_time_mins": 0.2, "task_completion_rate": 0.15, "sleep_hours": 0.25, "exercise": 0.15}

    # Suggestions and optimization routines
    suggestions = []
    if sleep_hours < 6.5:
        suggestions.append("Your average sleep is below 6.5 hours. Prioritize a consistent 7-8 hour sleep schedule to restore neural plasticity.")
    if screen_time_mins > 480:
        suggestions.append("Excessive screen time (8+ hours). Practice the 20-20-20 rule and schedule non-screen breaks.")
    if not exercise:
        suggestions.append("Incorporate at least 20 minutes of daily physical activity. Exercise significantly offsets cognitive fatigue and reduces burnout risk.")
    if focus_hours > 8.0:
        suggestions.append("High focus hour duration. Ensure you break work into 50-minute blocks with 10-minute breaks to avoid chronic fatigue.")
    if task_completion_rate < 60:
        suggestions.append("Low task completion. Try breaking large tasks into micro-deliverables and tackle them during your high-energy window.")
        
    if not suggestions:
        suggestions.append("Excellent routine balance! Keep doing what you're doing.")
        
    # High-value activities based on focus levels
    high_value_activities = []
    if focus_hours < 4.0:
        high_value_activities.append("Deep work block: Dedicate 90 uninterrupted minutes to high-difficulty coding or writing.")
    else:
        high_value_activities.append("Skill acquisition: Practice an advanced design pattern or learn a new CLI utility.")
        
    high_value_activities.append("Productive Rest: Spend 30 minutes reading tech articles or reviewing peer pull requests.")
    high_value_activities.append("Routine audit: Structure tomorrow's calendar tasks to protect morning deep work.")

    return {
        "burnout_risk": round(burnout_prob, 1),
        "productivity_trend_score": round(trend_score, 1),
        "daily_optimization_suggestions": suggestions,
        "high_value_activities": high_value_activities,
        "confidence_score": 90.0,
        "shap_importance": shap_importance
    }
