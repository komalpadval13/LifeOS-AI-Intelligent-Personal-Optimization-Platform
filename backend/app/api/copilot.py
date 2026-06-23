from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from app.core.database import get_db
from app.models.base import User, AcademicRecord, CareerProfile, FinancialRecord, Task, Goal, Prediction
from app.api.deps import get_current_user
import os
import httpx
import json

router = APIRouter()

class ChatRequest(BaseModel):
    message: str

class ChatResponse(BaseModel):
    reply: str
    context_used: dict

def build_user_context(db: Session, user_id: str) -> dict:
    """Retrieves all user records to build a comprehensive context dictionary."""
    academic = db.query(AcademicRecord).filter(AcademicRecord.user_id == user_id).order_by(AcademicRecord.recorded_at.desc()).first()
    career = db.query(CareerProfile).filter(CareerProfile.user_id == user_id).first()
    financial = db.query(FinancialRecord).filter(FinancialRecord.user_id == user_id).order_by(FinancialRecord.recorded_at.desc()).first()
    goals = db.query(Goal).filter(Goal.user_id == user_id, Goal.status == "active").all()
    tasks = db.query(Task).filter(Task.user_id == user_id).all()
    predictions = db.query(Prediction).filter(Prediction.user_id == user_id).order_by(Prediction.predicted_at.desc()).limit(4).all()
    
    # Process tasks completion rate
    task_count = len(tasks)
    completed_tasks = sum(1 for t in tasks if t.status == "completed")
    task_rate = (completed_tasks / task_count) * 100 if task_count > 0 else 0.0
    
    # Build readable dictionary
    context = {
        "academic": {
            "cgpa": academic.cgpa if academic else "Not provided",
            "attendance": academic.attendance if academic else "Not provided",
            "study_hours_per_day": academic.study_hours_per_day if academic else "Not provided"
        } if academic else None,
        "career": {
            "skills": career.skills_json,
            "certifications": career.certifications_json,
            "commits_per_month": career.coding_commits_per_month,
            "projects_count": len(career.projects_json)
        } if career else None,
        "financial": {
            "income": financial.monthly_income,
            "expenses": financial.monthly_expenses,
            "savings": financial.savings,
            "investments": financial.investments,
            "spending_categories": financial.spending_categories
        } if financial else None,
        "goals": [{"title": g.title, "type": g.goal_type, "progress": g.progress, "deadline": str(g.deadline.date())} for g in goals],
        "productivity": {
            "task_count": task_count,
            "task_completion_rate": round(task_rate, 1)
        },
        "predictions": {p.category: p.prediction_data for p in predictions}
    }
    return context

def generate_local_response(message: str, ctx: dict) -> str:
    """Analytical fallback query processor when external API key is absent."""
    msg = message.lower()
    
    # Check if there is missing data
    if not (ctx.get("academic") or ctx.get("career") or ctx.get("financial")):
        return (
            "Hello! I am your Life Copilot. I analyze your profile to give custom advice. "
            "It looks like you haven't filled out your Academic, Career, or Financial records yet. "
            "Please add these details on the dashboard so I can unlock full predictions and advice!"
        )

    # 1. FINANCIAL TOPIC
    if any(k in msg for k in ["money", "savings", "financial", "income", "expense", "budget", "spend"]):
        fin = ctx.get("financial") or {}
        inc = fin.get("income", 0)
        exp = fin.get("expenses", 0)
        net = inc - exp
        
        reply = f"### Financial Audit & Forecast Analysis\n\n"
        reply += f"Based on your registered logs, your monthly income is **₹{inc:,.2f}** and expenses are **₹{exp:,.2f}**, leaving a net balance of **₹{net:,.2f}**.\n\n"
        
        if net < 0:
            reply += "⚠️ **Risk Alert**: You are currently operating at a financial deficit (spending more than you earn). You should immediately audit your discretionary categories like Entertainment and scale back expenses.\n\n"
        else:
            save_rate = (net / inc) * 100 if inc > 0 else 0
            reply += f"Your savings rate is **{save_rate:.1f}%**. "
            if save_rate < 20:
                reply += "This is slightly below the recommended 20% mark. Try to set up automatic drafts to transfer savings before paying bills.\n\n"
            else:
                reply += "Excellent! You are maintaining a healthy savings buffer.\n\n"
                
        # Propose Next Action
        reply += "💡 **Recommended Next Actions**:\n"
        reply += "1. Allocate 20% of income directly into index funds/investments at the start of the month.\n"
        reply += "2. Set up a Goal in the goal tracker targeting 3 months of emergency expenses."
        return reply

    # 2. ACADEMIC / CGPA TOPIC
    if any(k in msg for k in ["gpa", "cgpa", "exam", "grade", "study", "backlog", "attendance"]):
        acad = ctx.get("academic") or {}
        gpa = acad.get("cgpa", 0.0)
        att = acad.get("attendance", 0.0)
        hrs = acad.get("study_hours_per_day", 0.0)
        
        reply = f"### Academic Performance Review\n\n"
        reply += f"Your recorded CGPA is **{gpa}/10.0** with an attendance of **{att}%** and average study hours of **{hrs} hours/day**.\n\n"
        
        if att < 75:
            reply += "⚠️ **Backlog Risk Alert**: Your attendance is below the mandatory 75% threshold in most universities. This significantly increases your backlog risk and hurts your internals. Proactively meet with professors to discuss attendance waivers.\n\n"
        if hrs < 2.5:
            reply += "📈 **Study habits**: 2.5 hours/day is the average benchmark for consistent grade security. Raising your study time by even 45 minutes daily will compound into a much higher GPA prediction.\n\n"
            
        reply += "💡 **Recommended Next Actions**:\n"
        reply += f"1. Run a counterfactual test in the **Future Simulator** ('What if I study 2 extra hours daily?') to verify impact.\n"
        reply += "2. Block out a dedicated 90-minute study window every morning before screen time."
        return reply

    # 3. CAREER / JOB TOPIC
    if any(k in msg for k in ["job", "placement", "career", "skill", "resume", "certify", "project"]):
        car = ctx.get("career") or {}
        skills = car.get("skills", [])
        commits = car.get("commits_per_month", 0)
        projects = car.get("projects_count", 0)
        
        reply = f"### Career & Placement Readiness Assessment\n\n"
        reply += f"Your profile registers **{len(skills)} skills**, **{projects} projects**, and **{commits} GitHub commits/month**.\n\n"
        
        if commits < 20:
            reply += "💻 **Coding Activity**: Your monthly commit average is on the lower side. Employers look for proof of active problem solving. Start committing your daily practice problems to show consistency.\n\n"
        if len(skills) < 5:
            reply += "🛠️ **Skillset Expansion**: You have logged under 5 core skills. To compete for top-tier roles, look at our Recommendation section to find which courses match your missing skills.\n\n"
            
        reply += "💡 **Recommended Next Actions**:\n"
        reply += "1. Complete a complex portfolio project utilizing Docker and Next.js.\n"
        reply += "2. Set up a Placement goal in the Goal Hub and log milestones."
        return reply

    # 4. DEFAULT COMPREHENSIVE ANSWER
    reply = f"### LifeOS AI Copilot Dashboard Analysis\n\n"
    reply += "I've reviewed your operational metrics across all modules. Here is your quick diagnostic summary:\n\n"
    
    acad = ctx.get("academic")
    if acad:
        reply += f"- 🎓 **Academic**: GPA: {acad['cgpa']}, Attendance: {acad['attendance']}%. "
        reply += "Stable performance." if acad['attendance'] >= 80 else "Need attendance improvement."
        reply += "\n"
        
    fin = ctx.get("financial")
    if fin:
        net = fin['income'] - fin['expenses']
        reply += f"- 💰 **Financial**: Monthly surplus is ₹{net:,.2f}. "
        reply += "Budget is healthy." if net > 0 else "Budget is in deficit! Action needed."
        reply += "\n"
        
    car = ctx.get("career")
    if car:
        reply += f"- 💼 **Career**: You have {len(car['skills'])} skills logged. "
        reply += "Commit rates are high." if car['commits_per_month'] > 40 else "Commit rate needs improvement."
        reply += "\n"
        
    reply += "\nAsk me specific questions like: *'How can I improve my savings?'*, *'Am I ready for placement?'*, or *'What is my backlog risk?'* to get specialized analytics."
    return reply

@router.post("/chat", response_model=ChatResponse)
async def chat_copilot(
    payload: ChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    ctx = build_user_context(db, current_user.id)
    
    # Check if OpenAI API key is configured
    openai_key = os.getenv("OPENAI_API_KEY")
    if openai_key:
        try:
            # RAG prompt construction
            system_prompt = (
                "You are LifeOS AI Copilot, a premium, analytical life advisor. "
                "Analyze the user's metrics and answer their question. Be direct, numeric, and practical. "
                "Do not use generic advice; point to the specific numbers in their context.\n\n"
                f"User Metrics Context:\n{json.dumps(ctx, indent=2)}"
            )
            
            async with httpx.AsyncClient(timeout=15.0) as client:
                response = await client.post(
                    "https://api.openai.com/v1/chat/completions",
                    headers={
                        "Authorization": f"Bearer {openai_key}",
                        "Content-Type": "application/json"
                    },
                    json={
                        "model": "gpt-4o-mini",
                        "messages": [
                            {"role": "system", "content": system_prompt},
                            {"role": "user", "content": payload.message}
                        ],
                        "temperature": 0.5
                    }
                )
                
                if response.status_code == 200:
                    reply = response.json()["choices"][0]["message"]["content"]
                    return {"reply": reply, "context_used": ctx}
        except Exception as e:
            print(f"OpenAI API failed: {e}. Falling back to local analytical processor.")

    # Local fallback processing
    reply = generate_local_response(payload.message, ctx)
    return {"reply": reply, "context_used": ctx}
