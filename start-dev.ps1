# start-dev.ps1
# يشغّل Backend (FastAPI) و Frontend (React) كل واحد بنافذة منفصلة

$root = $PSScriptRoot

Write-Host "Starting Backend..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\backend'; venv\Scripts\activate; uvicorn app.main:app --reload"

Write-Host "Starting Frontend..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\frontend'; npm run dev"

Write-Host "Done. Backend: http://localhost:8000/docs | Frontend: http://localhost:5173" -ForegroundColor Green