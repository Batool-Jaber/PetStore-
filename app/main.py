from fastapi import FastAPI

from app.routers import auth

app = FastAPI(title="Royal Pet Store API")

app.include_router(auth.router)


@app.get("/")
def root():
    return {"message": "Royal Pet Store API is running"}