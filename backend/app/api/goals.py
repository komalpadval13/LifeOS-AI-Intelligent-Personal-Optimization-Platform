from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.base import User, Goal
from app.schemas.goals import GoalCreate, GoalResponse
from app.api.deps import get_current_user
from datetime import datetime
from uuid import UUID

router = APIRouter()

@router.post("/", response_model=GoalResponse)
def create_goal(
    goal_in: GoalCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    milestones_data = [m.model_dump() for m in goal_in.milestones]
    
    # Calculate initial progress
    completed_milestones = sum(1 for m in milestones_data if m["completed"])
    total_milestones = len(milestones_data)
    initial_progress = (completed_milestones / total_milestones) * 100.0 if total_milestones > 0 else 0.0
    
    db_goal = Goal(
        user_id=current_user.id,
        title=goal_in.title,
        goal_type=goal_in.goal_type,
        target_value=goal_in.target_value,
        progress=initial_progress,
        milestones_json=milestones_data,
        status="active",
        deadline=goal_in.deadline
    )
    db.add(db_goal)
    db.commit()
    db.refresh(db_goal)
    return db_goal

@router.get("/", response_model=list[GoalResponse])
def get_user_goals(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(Goal).filter(Goal.user_id == current_user.id).order_by(Goal.deadline.asc()).all()

@router.put("/{goal_id}", response_model=GoalResponse)
def update_goal_milestones(
    goal_id: UUID,
    milestones: list[dict],  # list of {"milestone": str, "completed": bool}
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    goal = db.query(Goal).filter(Goal.id == goal_id, Goal.user_id == current_user.id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
        
    # Calculate progress
    completed = sum(1 for m in milestones if m.get("completed", False))
    total = len(milestones)
    progress = (completed / total) * 100.0 if total > 0 else 0.0
    
    goal.milestones_json = milestones
    goal.progress = progress
    if progress == 100.0:
        goal.status = "completed"
    else:
        goal.status = "active"
        
    db.commit()
    db.refresh(goal)
    return goal
