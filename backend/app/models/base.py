import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, Integer, DateTime, ForeignKey, JSON
from sqlalchemy.types import TypeDecorator, CHAR
from sqlalchemy.dialects.postgresql import UUID as pgUUID
from sqlalchemy.orm import relationship
from app.core.database import Base

class GUID(TypeDecorator):
    """Platform-independent GUID type.
    Uses PostgreSQL's UUID type, otherwise uses CHAR(36), storing as string.
    """
    impl = CHAR
    cache_ok = True

    def load_dialect_impl(self, dialect):
        if dialect.name == 'postgresql':
            return dialect.type_descriptor(pgUUID(as_uuid=True))
        else:
            return dialect.type_descriptor(CHAR(36))

    def process_bind_param(self, value, dialect):
        if value is None:
            return value
        elif dialect.name == 'postgresql':
            return value
        else:
            if isinstance(value, uuid.UUID):
                return str(value)
            return value

    def process_result_value(self, value, dialect):
        if value is None:
            return value
        elif dialect.name == 'postgresql':
            return value
        else:
            if not isinstance(value, uuid.UUID):
                return uuid.UUID(value)
            return value

class User(Base):
    __tablename__ = "users"
    
    id = Column(GUID(), primary_key=True, default=uuid.uuid4)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=False)
    role = Column(String, default="user")
    profile_metadata = Column(JSON, nullable=True)  # custom settings/attributes
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    academic_records = relationship("AcademicRecord", back_populates="user", cascade="all, delete-orphan")
    career_profiles = relationship("CareerProfile", back_populates="user", cascade="all, delete-orphan")
    financial_records = relationship("FinancialRecord", back_populates="user", cascade="all, delete-orphan")
    goals = relationship("Goal", back_populates="user", cascade="all, delete-orphan")
    tasks = relationship("Task", back_populates="user", cascade="all, delete-orphan")
    predictions = relationship("Prediction", back_populates="user", cascade="all, delete-orphan")
    recommendations = relationship("Recommendation", back_populates="user", cascade="all, delete-orphan")
    simulation_results = relationship("SimulationResult", back_populates="user", cascade="all, delete-orphan")
    activity_logs = relationship("ActivityLog", back_populates="user", cascade="all, delete-orphan")


class AcademicRecord(Base):
    __tablename__ = "academic_records"
    
    id = Column(GUID(), primary_key=True, default=uuid.uuid4)
    user_id = Column(GUID(), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    attendance = Column(Float, nullable=False)  # e.g., percentage 0-100
    cgpa = Column(Float, nullable=False)        # e.g., 0.0 to 10.0
    subjects_json = Column(JSON, nullable=False)  # List of dicts: {"subject": str, "marks": float, "credits": int}
    assignment_completion_rate = Column(Float, nullable=False) # e.g., percentage 0-100
    study_hours_per_day = Column(Float, nullable=False)
    recorded_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="academic_records")


class CareerProfile(Base):
    __tablename__ = "career_profiles"
    
    id = Column(GUID(), primary_key=True, default=uuid.uuid4)
    user_id = Column(GUID(), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    skills_json = Column(JSON, nullable=False)         # List of strings: ["Python", "Docker"]
    certifications_json = Column(JSON, nullable=False) # List of strings
    projects_json = Column(JSON, nullable=False)       # List of dicts: {"title": str, "description": str, "complexity": str}
    internships_json = Column(JSON, nullable=False)    # List of dicts
    coding_commits_per_month = Column(Integer, default=0)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="career_profiles")


class FinancialRecord(Base):
    __tablename__ = "financial_records"
    
    id = Column(GUID(), primary_key=True, default=uuid.uuid4)
    user_id = Column(GUID(), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    monthly_income = Column(Float, nullable=False)
    monthly_expenses = Column(Float, nullable=False)
    savings = Column(Float, nullable=False)
    investments = Column(Float, nullable=False)
    spending_categories = Column(JSON, nullable=False)  # Dict: {"rent": 10000, "food": 5000}
    recorded_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="financial_records")


class Goal(Base):
    __tablename__ = "goals"
    
    id = Column(GUID(), primary_key=True, default=uuid.uuid4)
    user_id = Column(GUID(), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String, nullable=False)
    goal_type = Column(String, nullable=False)  # e.g., "placement", "higher_studies", "startup", "financial_independence"
    target_value = Column(String, nullable=False)
    progress = Column(Float, default=0.0)      # 0.0 to 100.0
    milestones_json = Column(JSON, nullable=False)  # List of dicts: {"milestone": str, "completed": bool}
    status = Column(String, default="active")   # "active", "completed", "delayed"
    deadline = Column(DateTime, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="goals")


class Task(Base):
    __tablename__ = "tasks"
    
    id = Column(GUID(), primary_key=True, default=uuid.uuid4)
    user_id = Column(GUID(), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String, nullable=False)
    status = Column(String, default="pending")  # "pending", "completed"
    focus_hours = Column(Float, default=0.0)
    screen_time_mins = Column(Integer, default=0)
    habits_json = Column(JSON, nullable=False)  # Dict: {"sleep_hours": 7.0, "exercise": True, "water_intake_ml": 2000}
    due_date = Column(DateTime, nullable=False)
    completed_at = Column(DateTime, nullable=True)

    user = relationship("User", back_populates="tasks")


class Prediction(Base):
    __tablename__ = "predictions"
    
    id = Column(GUID(), primary_key=True, default=uuid.uuid4)
    user_id = Column(GUID(), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    category = Column(String, nullable=False)  # "academic", "career", "financial", "productivity"
    prediction_data = Column(JSON, nullable=False)  # Predictions like gpa, backlog risk, salary
    SHAP_values = Column(JSON, nullable=False)      # Feature importance values
    explanation = Column(JSON, nullable=False)      # AI suggestions
    predicted_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="predictions")


class Recommendation(Base):
    __tablename__ = "recommendations"
    
    id = Column(GUID(), primary_key=True, default=uuid.uuid4)
    user_id = Column(GUID(), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    item_type = Column(String, nullable=False)  # "course", "certification", "project", "study_plan"
    title = Column(String, nullable=False)
    description = Column(String, nullable=False)
    url = Column(String, nullable=True)
    match_score = Column(Float, nullable=False)  # Confidence score / Match percentage 0-100
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="recommendations")


class SimulationResult(Base):
    __tablename__ = "simulation_results"
    
    id = Column(GUID(), primary_key=True, default=uuid.uuid4)
    user_id = Column(GUID(), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    scenario_query = Column(String, nullable=False)
    base_outcomes = Column(JSON, nullable=False)
    simulated_outcomes = Column(JSON, nullable=False)
    percentage_improvement = Column(Float, nullable=False)
    simulated_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="simulation_results")


class ActivityLog(Base):
    __tablename__ = "activity_logs"
    
    id = Column(GUID(), primary_key=True, default=uuid.uuid4)
    user_id = Column(GUID(), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    action = Column(String, nullable=False)
    details = Column(String, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="activity_logs")
