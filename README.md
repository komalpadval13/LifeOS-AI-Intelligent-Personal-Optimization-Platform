<img width="1919" height="981" alt="Screenshot 2026-06-23 184052" src="https://github.com/user-attachments/assets/b32a459d-b92a-4cac-931d-504d4cb1f0c1" />
# LifeOS AI: Intelligent Personal Optimization Platform

**LifeOS AI** is an advanced personal trajectory forecasting and optimization platform. It utilizes machine learning models (XGBoost & LightGBM) combined with a FastAPI backend and a Next.js frontend to model, predict, and optimize key areas of a user's life: **Academic Performance**, **Career Trajectory**, **Financial Health**, and **Productivity / Burnout Risk**.

---

## 👤 Owner
**Komal Padval**

---

## 🚀 Key Features

* **🔮 Predictive Trajectory Modeling**:
  * **Academic Predictor**: Forecasts GPA, study burnout, and academic progress based on study habits, class attendance, and sleep.
  * **Career Predictor**: Computes placement probability, estimated starting salary packages, and suggests skill enhancements.
  * **Financial Predictor**: Models savings rates, investment growth, and calculates overall financial security scores.
  * **Productivity Tracker**: Analyzes daily tasks, calculates task complexity, and forecasts burnout risks using machine learning.
* **🔬 Scenario Simulator**: Allows users to run "what-if" scenarios (e.g., "What if I increase my sleep by 1 hour and study hours by 2 hours?") to see immediate simulated impacts on their future metrics.
* **💬 AI Copilot**: A built-in chat interface that acts as an intelligent personal advisor, offering actionable tips and recommendations.
* **🎯 Interactive Goal Planner**: Sets goals, tracks milestones, and automatically fetches customized platform-wide recommendations.

---

## 🛠️ Tech Stack

### Frontend
* **Framework**: Next.js 14+ (App Router)
* **Language**: TypeScript
* **Styling**: Tailwind CSS
* **State & APIs**: Standard Fetch client integrated with TypeScript models

### Backend
* **Framework**: FastAPI (Python 3.10+)
* **Database ORM**: SQLAlchemy
* **Database Engine**: SQLite (default lightweight local engine)
* **Auth**: JWT Bearer token authentication

### Machine Learning
* **Models**: XGBoost & LightGBM
* **Explainability**: SHAP (SHapley Additive exPlanations)
* **Libraries**: Scikit-Learn, Pandas, NumPy, Joblib

---

## 📂 Project Structure

```text
LIFE OS AI/
├── backend/
│   ├── app/
│   │   ├── api/             # API Router endpoints (Auth, Academic, Career, etc.)
│   │   ├── core/            # Database configs, security helpers, and main settings
│   │   ├── ml/              # Machine learning training & prediction logic
│   │   │   ├── saved_models/# Trained XGBoost/LightGBM model objects
│   │   │   ├── train.py     # Script to train and persist models
│   │   │   └── ...
│   │   ├── models/          # SQLAlchemy Database Models
│   │   ├── schemas/         # Pydantic Schemas for data validation
│   │   ├── seed_data.py     # Database seeder to populate dummy records
│   │   └── main.py          # FastAPI application entry point
│   ├── Dockerfile
│   ├── requirements.txt     # Python libraries
│   └── lifeos.db            # SQLite Local Database file
├── frontend/
│   ├── src/
│   │   ├── app/             # Next.js Pages (Register, Login, Dashboard, Simulator)
│   │   ├── components/      # UI Components (Sidebar, Layouts, Stats, Chat)
│   │   └── utils/           # API fetch client and helpers
│   ├── Dockerfile
│   ├── package.json         # Node.js configurations
│   └── tsconfig.json        # TypeScript configuration
├── run_locally.ps1          # Automation launcher script (Windows PowerShell)
└── .gitignore               # Ignored build & virtual env files
```

---

## ⚙️ Setup & Execution Instructions

### Prerequisites
* **Python 3.10+** (Make sure Python is added to your system environment variables)
* **Node.js 18+**

### Windows Local Start (Recommended)
We have simplified the deployment using a PowerShell automation script that handles virtual environments, packages, database setup, and ML training.

1. Open **PowerShell** and navigate to the project folder:
   ```powershell
   cd "e:\LIFE OS AI"
   ```
2. Unblock script execution and run the setup script:
   ```powershell
   Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
   .\run_locally.ps1
   ```
3. Once running, two separate terminal windows will launch representing:
   * **FastAPI Backend**: `http://localhost:8000` (Swagger Docs: `http://localhost:8000/docs`)
   * **Next.js Frontend**: `http://localhost:3000`

---

## 🤖 Machine Learning Models & Training

To manually retrain the prediction models (Academic, Career, and Productivity) using current database entries:

1. Activate the Python virtual environment:
   ```powershell
   .\backend\venv\Scripts\activate
   ```
2. Set environment variables:
   ```powershell
   $env:DATABASE_URL="sqlite:///lifeos.db"
   ```
3. Execute the training script:
   ```powershell
   python backend/app/ml/train.py
   ```
   *Trained models will be automatically serialized and saved to `backend/app/ml/saved_models/`.*
