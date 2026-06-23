from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.base import User, Recommendation
from app.api.deps import get_current_user
from app.ml.recommender import get_hybrid_recommendations

router = APIRouter()

@router.get("/")
def get_recommendations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    recommendations_list = get_hybrid_recommendations(db, current_user.id)
    
    # Save recommended entries to database for audit logging
    # Delete old recommendations to prevent table bloat
    db.query(Recommendation).filter(Recommendation.user_id == current_user.id).delete()
    
    for rec in recommendations_list:
        db_rec = Recommendation(
            user_id=current_user.id,
            item_type=rec["item_type"],
            title=rec["title"],
            description=rec["description"],
            url=rec["url"],
            match_score=rec["match_score"]
        )
        db.add(db_rec)
        
    db.commit()
    return recommendations_list
