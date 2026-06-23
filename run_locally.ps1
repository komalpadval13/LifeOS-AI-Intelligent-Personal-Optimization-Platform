# LifeOS AI local launcher script for Windows PowerShell

Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "         LifeOS AI Local Setup & Start       " -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan

# 1. Database Setup (SQLite fallback)
Write-Host "[1/5] Using SQLite database for local runtime (no PostgreSQL service required)." -ForegroundColor Yellow
Write-Host "Database file will be created/maintained at backend/lifeos.db." -ForegroundColor Cyan

# 2. Setup Python virtual environment
Write-Host "[2/5] Initializing Python virtual environment..." -ForegroundColor Yellow
if (-not (Test-Path "backend\venv")) {
    python -m venv backend\venv
}

# Activate virtualenv and install requirements
Write-Host "Installing backend packages..." -ForegroundColor Yellow
& "backend\venv\Scripts\pip.exe" install -r backend\requirements.txt
if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed to install backend Python requirements." -ForegroundColor Red
    exit 1
}

# 3. Seed Database & Train XGBoost Models
Write-Host "[3/5] Seeding SQLite database and training models..." -ForegroundColor Yellow
# Set local environment variables for seeding/running
$env:DATABASE_URL="sqlite:///lifeos.db"
$env:SECRET_KEY="394857dghf48937rghfb298734hfbnsdfjds93874"
$env:JWT_ALGORITHM="HS256"

# Run seed script
& "backend\venv\Scripts\python.exe" backend\app\seed_data.py
if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed to seed database." -ForegroundColor Red
    exit 1
}

# Run training script
& "backend\venv\Scripts\python.exe" backend\app\ml/train.py
if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed to train models." -ForegroundColor Red
    exit 1
}

# 4. Start backend (FastAPI) in a new terminal window
Write-Host "[4/5] Launching FastAPI backend server..." -ForegroundColor Yellow
$backendCmd = @"
`$env:DATABASE_URL='sqlite:///lifeos.db'; `$env:SECRET_KEY='394857dghf48937rghfb298734hfbnsdfjds93874'; `$env:JWT_ALGORITHM='HS256'; Set-Location backend; .\venv\Scripts\uvicorn app.main:app --reload --port 8000
"@
Start-Process powershell -ArgumentList "-NoExit", "-Command", $backendCmd

# 5. Start frontend (Next.js) in a new terminal window
Write-Host "[5/5] Launching Next.js frontend dev server..." -ForegroundColor Yellow
$frontendCmd = @"
Set-Location frontend; npm run dev
"@
Start-Process powershell -ArgumentList "-NoExit", "-Command", $frontendCmd

Write-Host "=============================================" -ForegroundColor Green
Write-Host "Servers launched in separate windows!" -ForegroundColor Green
Write-Host "Frontend: http://localhost:3000" -ForegroundColor Green
Write-Host "Backend API docs: http://localhost:8000/docs" -ForegroundColor Green
Write-Host "=============================================" -ForegroundColor Green
