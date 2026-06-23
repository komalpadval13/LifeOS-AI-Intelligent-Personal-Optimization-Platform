import numpy as np
import joblib
from typing import Dict, Any, List
from app.core.config import settings
from app.ml.explainers.shap_explainer import explain_prediction

def predict_academic_performance(
    attendance: float,
    cgpa: float,
    assignment_rate: float,
    study_hours: float
) -> Dict[str, Any]:
    # Formulate features
    raw_features = {
        "attendance": attendance,
        "assignment_completion_rate": assignment_rate,
        "study_hours_per_day": study_hours
    }
    
    # Load model and scaler to compute prediction
    try:
        scaler = joblib.load(settings.MODEL_DIR / "academic_scaler.joblib")
        gpa_model = joblib.load(settings.MODEL_DIR / "academic_gpa_model.joblib")
        backlog_model = joblib.load(settings.MODEL_DIR / "academic_backlog_model.joblib")
    except FileNotFoundError:
        # Fallback values if models are not trained yet
        pred_gpa = float(np.clip(cgpa + 0.1 * study_hours - 0.05 * (100 - attendance)/10, 0.0, 10.0))
        backlog_risk = 0.8 if attendance < 75 else 0.1
        exam_prob = float(np.clip(attendance / 100 * 0.5 + study_hours / 10 * 0.5, 0.0, 1.0))
        
        return {
            "semester_gpa_prediction": round(pred_gpa, 2),
            "backlog_risk": round(backlog_risk, 2),
            "exam_performance_prob": round(exam_prob, 2),
            "confidence_score": 70.0,
            "improvement_suggestions": [
                "Train the machine learning models via /api/v1/ml/train to activate full model output.",
                "Ensure your daily study hours are above 3 hours to lower risk."
            ],
            "shap_importance": {"attendance": 0.33, "assignment_completion_rate": 0.33, "study_hours_per_day": 0.34}
        }

    # Run inference
    feat_vector = np.array([[attendance, assignment_rate, study_hours]])
    feat_scaled = scaler.transform(feat_vector)
    
    pred_gpa = float(gpa_model.predict(feat_scaled)[0])
    backlog_prob = float(backlog_model.predict_proba(feat_scaled)[0][1])
    
    # Exam performance probability: probability of achieving GPA > 8.5
    # Let's map it from predicted GPA and backlog probability
    exam_performance_prob = float(np.clip(1.0 - backlog_prob - (10.0 - pred_gpa) * 0.25, 0.05, 0.98))
    
    # Explain prediction with SHAP
    shap_importance = explain_prediction("academic", "gpa_model", raw_features)
    
    # Generate Improvement Suggestions
    suggestions = []
    if attendance < 80.0:
        suggestions.append("Your attendance is below 80%. Raise this to 85%+ to secure lecture engagement scores.")
    if assignment_rate < 85.0:
        suggestions.append("Increase assignment submission rate; consistency here strongly correlates with high GPA.")
    if study_hours < 3.0:
        suggestions.append("Dedicate at least 1.5 more hours to daily focus study to lower exam preparation pressure.")
    if backlog_prob > 0.4:
        suggestions.append("Warning: Elevated backlog risk. Attend academic counseling and prioritise pending concepts.")
    
    if not suggestions:
        suggestions.append("Superb consistency! Keep up the study patterns and maintain your current focus hours.")
        suggestions.append("Consider exploring advanced topics or starting an extra-curricular coding project.")
        
    return {
        "semester_gpa_prediction": round(pred_gpa, 2),
        "backlog_risk": round(backlog_prob, 2),
        "exam_performance_prob": round(exam_performance_prob, 2),
        "confidence_score": 92.5 if len(raw_features) > 2 else 70.0,
        "improvement_suggestions": suggestions,
        "shap_importance": shap_importance
    }
