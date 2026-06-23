import os
import sys
import uuid
import random
from datetime import datetime, timedelta
import json

# Add parent directory to path so app can be imported
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy.orm import Session
from app.core.database import SessionLocal, engine, Base
from app.core.security import get_password_hash
from app.models.base import (
    User, AcademicRecord, CareerProfile, FinancialRecord, Goal, Task, ActivityLog
)

def create_tables():
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("Tables created successfully!")

def seed_users(db: Session, num_users=200):
    # Check if we already have users
    if db.query(User).count() > 0:
        print("Database already seeded with users.")
        return
        
    print(f"Generating {num_users} users with correlated life profiles...")
    
    # Predefined pools
    skills_pool = [
        "Python", "JavaScript", "TypeScript", "React", "Next.js", "Docker", 
        "SQL", "Git", "Go", "AWS", "FastAPI", "Kubernetes", "Node.js", 
        "HTML/CSS", "Java", "C++", "NoSQL", "Machine Learning", "PyTorch"
    ]
    certifications_pool = [
        "AWS Cloud Practitioner", "AWS Solutions Architect", "Google Cloud Associate",
        "Certified Kubernetes Administrator (CKA)", "CompTIA Security+", 
        "Scrum Master", "TensorFlow Developer Certificate"
    ]
    project_titles = [
        ("E-commerce Platform", "Microservices based retail store", "Intermediate"),
        ("LifeOS Prediction Engine", "Machine learning prediction engine", "Advanced"),
        ("Smart Budget Planner", "React dashboard with local storage", "Beginner"),
        ("Distributed Chat App", "Go and WebSockets backend chat app", "Advanced"),
        ("Portfolio Website", "Static site using Next.js and Tailwind", "Beginner"),
        ("IoT Home Monitor", "Python script connecting to Arduino", "Intermediate"),
        ("Neural Network Classifier", "PyTorch model for image classification", "Intermediate")
    ]
    companies = ["Google", "Meta", "Amazon", "Stripe", "Infosys", "TCS", "Freelance"]
    roles = ["Software Engineer Intern", "Frontend Intern", "Backend Developer", "ML Engineer"]

    # Add default admin/demo user
    demo_user = User(
        email="demo@lifeos.ai",
        hashed_password=get_password_hash("password123"),
        full_name="Demo User",
        role="user",
        profile_metadata={"onboarded": True}
    )
    db.add(demo_user)
    db.flush()  # gets the ID

    user_types = ["diligent", "struggling", "coder", "overspender", "burnout"]
    
    for i in range(num_users):
        u_type = random.choice(user_types)
        email = f"user_{i}_{u_type}@lifeos.ai"
        
        user = User(
            email=email,
            hashed_password=get_password_hash("password123"),
            full_name=f"User {i} ({u_type.capitalize()})",
            role="user",
            profile_metadata={"onboarded": True, "type": u_type}
        )
        db.add(user)
        db.flush()
        
        # Determine features based on user type
        if u_type == "diligent":
            attendance = random.uniform(85, 99)
            cgpa = random.uniform(8.2, 9.8)
            study_hours = random.uniform(4.5, 8.0)
            assignment_rate = random.uniform(90, 100)
            
            skills = random.sample(skills_pool, k=random.randint(4, 7))
            certs = random.sample(certifications_pool, k=random.randint(1, 3))
            commits = random.randint(15, 45)
            
            income = random.uniform(30000, 70000)
            expenses = random.uniform(10000, 20000)
            savings = random.uniform(10000, 25000)
            investments = random.uniform(5000, 20000)
            
            focus_hours = random.uniform(5.5, 8.0)
            screen_time = random.randint(180, 360)
            sleep = random.uniform(7.0, 8.5)
            
        elif u_type == "struggling":
            attendance = random.uniform(55, 76)
            cgpa = random.uniform(5.0, 7.2)
            study_hours = random.uniform(0.5, 2.2)
            assignment_rate = random.uniform(45, 75)
            
            skills = random.sample(skills_pool, k=random.randint(1, 3))
            certs = []
            commits = random.randint(0, 5)
            
            income = random.uniform(15000, 35000)
            expenses = random.uniform(14000, 33000)
            savings = random.uniform(0, 2000)
            investments = random.uniform(0, 1000)
            
            focus_hours = random.uniform(1.0, 3.0)
            screen_time = random.randint(420, 720) # high screen time, low focus
            sleep = random.uniform(5.0, 6.5)
            
        elif u_type == "coder":
            attendance = random.uniform(75, 88)
            cgpa = random.uniform(7.5, 8.8)
            study_hours = random.uniform(2.5, 5.0)
            assignment_rate = random.uniform(80, 95)
            
            skills = random.sample(skills_pool, k=random.randint(7, 12))
            certs = random.sample(certifications_pool, k=random.randint(2, 4))
            commits = random.randint(40, 120)
            
            income = random.uniform(50000, 120000)
            expenses = random.uniform(25000, 45000)
            savings = random.uniform(15000, 45000)
            investments = random.uniform(10000, 35000)
            
            focus_hours = random.uniform(6.0, 9.0)
            screen_time = random.randint(360, 540)
            sleep = random.uniform(6.0, 7.5)
            
        elif u_type == "overspender":
            attendance = random.uniform(80, 92)
            cgpa = random.uniform(7.8, 8.9)
            study_hours = random.uniform(3.0, 5.0)
            assignment_rate = random.uniform(85, 95)
            
            skills = random.sample(skills_pool, k=random.randint(3, 6))
            certs = random.sample(certifications_pool, k=random.randint(0, 2))
            commits = random.randint(10, 25)
            
            income = random.uniform(40000, 80000)
            expenses = income * random.uniform(0.9, 1.1)  # spends everything or runs into debt
            savings = random.uniform(-1000, 2000)
            investments = random.uniform(0, 2000)
            
            focus_hours = random.uniform(4.0, 6.0)
            screen_time = random.randint(240, 450)
            sleep = random.uniform(6.5, 8.0)
            
        elif u_type == "burnout":
            attendance = random.uniform(90, 98)
            cgpa = random.uniform(8.5, 9.6)
            study_hours = random.uniform(6.0, 9.0)
            assignment_rate = random.uniform(95, 100)
            
            skills = random.sample(skills_pool, k=random.randint(5, 9))
            certs = random.sample(certifications_pool, k=random.randint(1, 3))
            commits = random.randint(30, 80)
            
            income = random.uniform(45000, 90000)
            expenses = random.uniform(20000, 35000)
            savings = random.uniform(15000, 30000)
            investments = random.uniform(5000, 20000)
            
            focus_hours = random.uniform(7.5, 10.0) # excessive working hours
            screen_time = random.randint(540, 840) # huge screen time
            sleep = random.uniform(4.0, 5.5)      # severely sleep-deprived
            
        # Write academic record
        subjects = []
        for s in random.sample(["DSA", "DBMS", "OS", "Networks", "AI", "Maths", "WebDev"], k=4):
            subjects.append({
                "subject": s,
                "marks": float(round(cgpa * 10 + random.uniform(-10, 5), 2)),
                "credits": random.choice([3, 4])
            })
            
        academic = AcademicRecord(
            user_id=user.id,
            attendance=float(round(attendance, 2)),
            cgpa=float(round(cgpa, 2)),
            subjects_json=subjects,
            assignment_completion_rate=float(round(assignment_rate, 2)),
            study_hours_per_day=float(round(study_hours, 2))
        )
        db.add(academic)
        
        # Write career profile
        selected_projects = []
        for proj in random.sample(project_titles, k=random.randint(1, 3)):
            selected_projects.append({
                "title": proj[0],
                "description": proj[1],
                "complexity": proj[2]
            })
        selected_internships = []
        if random.random() > 0.5:
            selected_internships.append({
                "company": random.choice(companies),
                "role": random.choice(roles),
                "duration_months": random.randint(2, 6)
            })
            
        career = CareerProfile(
            user_id=user.id,
            skills_json=skills,
            certifications_json=certs,
            projects_json=selected_projects,
            internships_json=selected_internships,
            coding_commits_per_month=commits
        )
        db.add(career)
        
        # Write financial record
        spending_cats = {
            "Rent": float(round(expenses * 0.4, 2)),
            "Food": float(round(expenses * 0.25, 2)),
            "Transport": float(round(expenses * 0.1, 2)),
            "Entertainment": float(round(expenses * 0.15, 2)),
            "Utilities": float(round(expenses * 0.1, 2))
        }
        financial = FinancialRecord(
            user_id=user.id,
            monthly_income=float(round(income, 2)),
            monthly_expenses=float(round(expenses, 2)),
            savings=float(round(savings, 2)),
            investments=float(round(investments, 2)),
            spending_categories=spending_cats
        )
        db.add(financial)
        
        # Write task record
        habits = {
            "sleep_hours": float(round(sleep, 2)),
            "exercise": random.random() > 0.4,
            "water_intake_ml": random.randint(1500, 3500)
        }
        for task_idx in range(5):
            is_completed = random.random() > 0.3
            task = Task(
                user_id=user.id,
                title=f"Task {task_idx} - {u_type.capitalize()}",
                status="completed" if is_completed else "pending",
                focus_hours=float(round(focus_hours / 5, 2)),
                screen_time_mins=int(screen_time / 5),
                habits_json=habits,
                due_date=datetime.utcnow() + timedelta(days=random.randint(1, 7)),
                completed_at=datetime.utcnow() if is_completed else None
            )
            db.add(task)
            
        # Write goals
        goal = Goal(
            user_id=user.id,
            title="Secure Top-tier Tech Job" if u_type in ["coder", "diligent"] else "Graduate with Good CGPA",
            goal_type="placement" if u_type in ["coder", "diligent"] else "higher_studies",
            target_value="9.0 CGPA" if u_type == "diligent" else "12 LPA Package",
            progress=float(random.randint(20, 80)),
            milestones_json=[
                {"milestone": "Master DSA basics", "completed": True},
                {"milestone": "Build 3 complex projects", "completed": False},
                {"milestone": "Pass mock placement tests", "completed": False}
            ],
            status="active",
            deadline=datetime.utcnow() + timedelta(days=random.randint(90, 365))
        )
        db.add(goal)
        
    db.commit()
    print("Database seeding completed successfully!")

if __name__ == "__main__":
    create_tables()
    db = SessionLocal()
    try:
        seed_users(db)
    finally:
        db.close()
