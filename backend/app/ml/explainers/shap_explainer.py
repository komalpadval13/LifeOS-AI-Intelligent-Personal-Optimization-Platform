import numpy as np
import pandas as pd
import joblib
from typing import Dict, List, Any
from app.core.config import settings

# Attempt to import shap
try:
    import shap
    SHAP_AVAILABLE = True
except ImportError:
    SHAP_AVAILABLE = False

def explain_prediction(
    category: str, 
    model_name: str, 
    raw_features: Dict[str, float]
) -> Dict[str, float]:
    """
    Computes local feature contributions (SHAP values) for a given prediction instance.
    category: 'academic', 'career', 'productivity'
    model_name: specific model filename, e.g. 'academic_gpa_model.joblib'
    raw_features: dict of feature_name -> float value
    """
    feature_names = list(raw_features.keys())
    input_vector = np.array([raw_features[name] for name in feature_names]).reshape(1, -1)
    
    # Load model and scaler
    try:
        model = joblib.load(settings.MODEL_DIR / f"{category}_{model_name}.joblib")
        scaler = joblib.load(settings.MODEL_DIR / f"{category}_scaler.joblib")
    except Exception as e:
        print(f"Error loading model artifacts: {e}")
        # Return uniform contribution if model cannot be loaded
        return {name: 0.0 for name in feature_names}
        
    # Scale features
    input_scaled = scaler.transform(input_vector)
    
    if SHAP_AVAILABLE:
        try:
            # TreeExplainer works directly on XGBoost Models
            explainer = shap.TreeExplainer(model)
            shap_values = explainer.shap_values(input_scaled)
            
            # If shape is (1, num_features)
            if len(shap_values.shape) > 1:
                # Classifiers can return 2D array [class 0, class 1], take class 1
                if shap_values.shape[0] == 2:  # list of arrays (class 0, class 1)
                    contributions = shap_values[1][0]
                elif len(shap_values.shape) == 3: # multi-class
                    contributions = shap_values[0][:, 0]
                else:
                    contributions = shap_values[0]
            else:
                contributions = shap_values
                
            return {name: float(contributions[i]) for i, name in enumerate(feature_names)}
        except Exception as e:
            print(f"SHAP explainer failed: {e}. Falling back to statistical explainer.")
            
    # --- Statistical Fallback Explainer ---
    # Approximates feature contribution using overall feature importance and sample deviation
    try:
        # XGBoost models have feature_importances_
        importances = model.feature_importances_
    except AttributeError:
        importances = np.ones(len(feature_names)) / len(feature_names)
        
    # Standard scalar mean/var to find direction
    scaler_mean = scaler.mean_
    scaler_scale = scaler.scale_
    
    contributions = {}
    for i, name in enumerate(feature_names):
        mean_val = scaler_mean[i]
        std_val = scaler_scale[i]
        curr_val = raw_features[name]
        
        # Calculate standard deviation from mean
        deviation = (curr_val - mean_val) / max(1e-5, std_val)
        
        # Determine influence direction:
        # For attendance/cgpa/study hours, positive deviation increases score.
        # For expenses/screen time, positive deviation decreases score (negative correlation).
        neg_correlated = ["screen_time_mins", "monthly_expenses"]
        direction = -1.0 if name in neg_correlated else 1.0
        
        # Approximate contribution
        contrib = deviation * importances[i] * direction
        contributions[name] = float(np.clip(contrib, -2.0, 2.0))
        
    return contributions
