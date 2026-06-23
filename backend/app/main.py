from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import os

from app.core.config import settings
from app.core.database import get_db, engine, Base
from app.api import auth, academic, career, financial, productivity, simulator, goals, recommendations, copilot
from app.ml.train import run_pipeline

# Create database tables on startup (if they don't exist)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    version="1.0.0",
    description="Backend prediction and decision engine for LifeOS AI Platform"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # configure specific domains in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Routers
app.include_router(auth.router, prefix=f"{settings.API_V1_STR}/auth", tags=["Authentication"])
app.include_router(academic.router, prefix=f"{settings.API_V1_STR}/academic", tags=["Academic Predictor"])
app.include_router(career.router, prefix=f"{settings.API_V1_STR}/career", tags=["Career Predictor"])
app.include_router(financial.router, prefix=f"{settings.API_V1_STR}/financial", tags=["Financial Forecast"])
app.include_router(productivity.router, prefix=f"{settings.API_V1_STR}/productivity", tags=["Productivity Analyzer"])
app.include_router(simulator.router, prefix=f"{settings.API_V1_STR}/simulator", tags=["Future Simulator"])
app.include_router(goals.router, prefix=f"{settings.API_V1_STR}/goals", tags=["Goal Intelligence"])
app.include_router(recommendations.router, prefix=f"{settings.API_V1_STR}/recommendations", tags=["Recommendation Engine"])
app.include_router(copilot.router, prefix=f"{settings.API_V1_STR}/copilot", tags=["Life Copilot AI"])

@app.post(f"{settings.API_V1_STR}/ml/train", tags=["Machine Learning"])
def retrain_models(current_user=Depends(auth.get_current_user)):
    """Triggers model training on the latest database states."""
    if current_user.role != "admin" and current_user.email != "demo@lifeos.ai":
        raise HTTPException(
            status_code=403,
            detail="Only admin or demo users can trigger machine learning retraining."
        )
    try:
        run_pipeline()
        return {"status": "success", "message": "XGBoost and LightGBM models trained successfully on latest records."}
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"ML Pipeline retraining failed: {str(e)}"
        )

@app.get("/")
def read_root():
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "docs_url": "/docs"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
