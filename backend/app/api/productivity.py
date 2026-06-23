from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.base import User, Task, Prediction
from app.schemas.productivity import TaskCreate, TaskResponse, ProductivityPredictionResponse
from app.api.deps import get_current_user
from app.ml.productivity_model import predict_productivity_metrics
from datetime import datetime
from uuid import UUID

router = APIRouter()

@router.post("/tasks", response_model=TaskResponse)
def create_task(
    task_in: TaskCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    db_task = Task(
        user_id=current_user.id,
        title=task_in.title,
        status=task_in.status or "pending",
        focus_hours=task_in.focus_hours or 0.0,
        screen_time_mins=task_in.screen_time_mins or 0,
        habits_json=task_in.habits.model_dump(),
        due_date=datetime.utcnow()
    )
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return db_task

@router.get("/tasks", response_model=list[TaskResponse])
def get_user_tasks(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(Task).filter(Task.user_id == current_user.id).order_by(Task.due_date.desc()).all()

@router.put("/tasks/{task_id}", response_model=TaskResponse)
def update_task_status(
    task_id: UUID,
    status: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    task = db.query(Task).filter(Task.id == task_id, Task.user_id == current_user.id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
        
    task.status = status
    if status == "completed":
        task.completed_at = datetime.utcnow()
    else:
        task.completed_at = None
        
    db.commit()
    db.refresh(task)
    return task

@router.get("/predict", response_model=ProductivityPredictionResponse)
def predict_productivity_me(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    tasks = db.query(Task).filter(Task.user_id == current_user.id).all()
    if not tasks:
        raise HTTPException(
            status_code=400,
            detail="Please log some tasks and daily habits first to analyze patterns."
        )
        
    # Calculate stats
    total_count = len(tasks)
    completed_count = sum(1 for t in tasks if t.status == "completed")
    task_completion_rate = (completed_count / total_count) * 100 if total_count > 0 else 0.0
    
    avg_focus = sum(t.focus_hours for t in tasks) / total_count
    avg_screen = sum(t.screen_time_mins for t in tasks) / total_count
    
    # Average sleep and exercise from habit logs
    sleep_sum = 0.0
    exercise_logged = False
    for t in tasks:
        hab = t.habits_json if isinstance(t.habits_json, dict) else {}
        sleep_sum += hab.get("sleep_hours", 7.0)
        if hab.get("exercise", False):
            exercise_logged = True
            
    avg_sleep = sleep_sum / total_count
    
    predictions_dict = predict_productivity_metrics(
        focus_hours=avg_focus * 5,  # scale back to representative daily focus (e.g. 5 tasks per day)
        screen_time_mins=int(avg_screen * 5),
        task_completion_rate=task_completion_rate,
        sleep_hours=avg_sleep,
        exercise=exercise_logged
    )
    
    # Save to database predictions table
    pred_data = {
        "burnout_risk": predictions_dict["burnout_risk"],
        "productivity_trend_score": predictions_dict["productivity_trend_score"]
    }
    
    db_pred = Prediction(
        user_id=current_user.id,
        category="productivity",
        prediction_data=pred_data,
        SHAP_values=predictions_dict["shap_importance"],
        explanation={
            "daily_suggestions": predictions_dict["daily_optimization_suggestions"],
            "high_value_activities": predictions_dict["high_value_activities"]
        }
    )
    db.add(db_pred)
    db.commit()
    
    return predictions_dict
