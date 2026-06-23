import numpy as np
from typing import List, Dict, Any
from sqlalchemy.orm import Session
from app.models.base import User, CareerProfile, AcademicRecord

# Catalog of available recommendations
RECOMMENDATION_CATALOG = [
    {
        "id": "c1",
        "item_type": "course",
        "title": "Advanced Next.js & TypeScript Patterns",
        "description": "Master server-side rendering, API routing, and state management in production systems.",
        "skills": ["react", "next.js", "typescript"],
        "url": "https://nextjs.org/learn"
    },
    {
        "id": "c2",
        "item_type": "course",
        "title": "FastAPI Production APIs & Databases",
        "description": "Learn asynchronous programming, security patterns, and relational mapping with PostgreSQL.",
        "skills": ["fastapi", "python", "sql"],
        "url": "https://fastapi.tiangolo.com/tutorial/"
    },
    {
        "id": "c3",
        "item_type": "course",
        "title": "Docker & Kubernetes: DevOps Blueprint",
        "description": "Deploy scalable, containerized applications to cloud registries with automated workflows.",
        "skills": ["docker", "kubernetes", "aws"],
        "url": "https://www.docker.com/get-started"
    },
    {
        "id": "c4",
        "item_type": "course",
        "title": "Deep Learning with PyTorch & TensorFlow",
        "description": "Build, evaluate, and deploy neural network models for predictive intelligence.",
        "skills": ["python", "machine learning", "pytorch"],
        "url": "https://pytorch.org/tutorials"
    },
    {
        "id": "c5",
        "item_type": "course",
        "title": "Building Distributed Systems in Go",
        "description": "Construct high-performance, concurrent network services from the ground up.",
        "skills": ["go", "docker", "sql"],
        "url": "https://go.dev/doc/tutorial/"
    },
    {
        "id": "cert1",
        "item_type": "certification",
        "title": "AWS Solutions Architect - Associate",
        "description": "Validate expertise in designing and deploying secure, robust applications on AWS.",
        "skills": ["aws", "docker"],
        "url": "https://aws.amazon.com/certification/"
    },
    {
        "id": "cert2",
        "item_type": "certification",
        "title": "Certified Kubernetes Administrator (CKA)",
        "description": "Demonstrate the ability to configure, manage, and scale production Kubernetes clusters.",
        "skills": ["kubernetes", "docker"],
        "url": "https://training.linuxfoundation.org/"
    },
    {
        "id": "p1",
        "item_type": "project",
        "title": "Real-time Event Streaming Gateway",
        "description": "Build a pub-sub communication system using WebSockets, Redis, and Go.",
        "skills": ["go", "docker", "nosql"],
        "url": None
    },
    {
        "id": "p2",
        "item_type": "project",
        "title": "Smart Financial Spending Auditor",
        "description": "Implement a machine learning model to classify financial transactions and flag anomalies.",
        "skills": ["python", "machine learning", "sql"],
        "url": None
    }
]

def get_hybrid_recommendations(
    db: Session,
    user_id: Any,
    limit: int = 5
) -> List[Dict[str, Any]]:
    
    # 1. Fetch current user data
    user_profile = db.query(CareerProfile).filter(CareerProfile.user_id == user_id).first()
    user_academic = db.query(AcademicRecord).filter(AcademicRecord.user_id == user_id).first()
    
    if not user_profile:
        # Return generic recommendations if profile doesn't exist
        return [
            {
                "item_type": item["item_type"],
                "title": item["title"],
                "description": item["description"],
                "url": item["url"],
                "match_score": 75.0
            } for item in RECOMMENDATION_CATALOG[:limit]
        ]
        
    user_skills = [s.lower() for s in user_profile.skills_json]
    user_cgpa = user_academic.cgpa if user_academic else 7.5
    
    # --- Content-Based Filtering ---
    # Score matches by finding overlap between user's missing skills and recommended content
    content_recs = []
    
    # Determine what skills this user might want to target (missing skills of target roles)
    target_skills = ["react", "next.js", "typescript", "python", "fastapi", "sql", "docker", "aws", "kubernetes"]
    missing_skills = [s for s in target_skills if s not in user_skills]
    
    for item in RECOMMENDATION_CATALOG:
        # Match score is based on:
        # - How many of the item's target skills the user is missing (high relevance to learn)
        # - How many skills they already have (prerequisite match)
        item_skills = [s.lower() for s in item["skills"]]
        
        prereqs_met = len(set(user_skills).intersection(item_skills))
        gaps_filled = len(set(missing_skills).intersection(item_skills))
        
        # Calculate matching score (normalized 0-100)
        total_item_skills = len(item_skills)
        if total_item_skills == 0:
            score = 50.0
        else:
            score = (prereqs_met * 0.4 + gaps_filled * 0.6) / total_item_skills * 100
            
        content_recs.append({
            "item_id": item["id"],
            "item_type": item["item_type"],
            "title": item["title"],
            "description": item["description"],
            "url": item["url"],
            "content_score": score
        })
        
    # --- Collaborative Filtering ---
    # Find N nearest users in terms of (CGPA, commits, skills overlap)
    all_profiles = db.query(CareerProfile).filter(CareerProfile.user_id != user_id).all()
    
    collab_scores = {}  # item_id -> score boost
    
    if len(all_profiles) > 0:
        distances = []
        for other in all_profiles[:50]:  # limit comparison set for performance
            other_skills = [s.lower() for s in other.skills_json]
            # calculate jaccard distance on skills
            intersection = len(set(user_skills).intersection(other_skills))
            union = len(set(user_skills).union(other_skills))
            skills_sim = intersection / max(1.0, union)
            
            # calculate relative commits difference
            commits_diff = abs(user_profile.coding_commits_per_month - other.coding_commits_per_month)
            commits_sim = 1.0 / (1.0 + commits_diff / 10.0)
            
            # composite user similarity
            user_sim = 0.7 * skills_sim + 0.3 * commits_sim
            distances.append((other.user_id, user_sim))
            
        # sort other users by similarity
        distances.sort(key=lambda x: x[1], reverse=True)
        top_similar_users = distances[:5]
        
        # If similar users have specific certifications or completed projects, boost those item types
        for sim_user_id, sim_weight in top_similar_users:
            sim_profile = db.query(CareerProfile).filter(CareerProfile.user_id == sim_user_id).first()
            if not sim_profile:
                continue
                
            # If the similar user has certifications, boost matching certification options
            for cert in sim_profile.certifications_json:
                for item in RECOMMENDATION_CATALOG:
                    if item["item_type"] == "certification" and cert.lower() in item["title"].lower():
                        collab_scores[item["id"]] = collab_scores.get(item["id"], 0.0) + (10.0 * sim_weight)
                        
            # If the similar user has projects, boost matching project topics
            for proj in sim_profile.projects_json:
                for item in RECOMMENDATION_CATALOG:
                    if item["item_type"] == "project" and proj.get("title", "").lower() in item["title"].lower():
                        collab_scores[item["id"]] = collab_scores.get(item["id"], 0.0) + (10.0 * sim_weight)

    # --- Combine Content + Collaborative Scores ---
    final_recs = []
    for rec in content_recs:
        item_id = rec["item_id"]
        boost = collab_scores.get(item_id, 0.0)
        
        # Combined score clamped to 100
        final_score = float(np.clip(rec["content_score"] + boost, 10.0, 99.5))
        
        final_recs.append({
            "item_type": rec["item_type"],
            "title": rec["title"],
            "description": rec["description"],
            "url": rec["url"],
            "match_score": round(final_score, 1)
        })
        
    # Sort recommendations by match score
    final_recs.sort(key=lambda x: x["match_score"], reverse=True)
    return final_recs[:limit]
