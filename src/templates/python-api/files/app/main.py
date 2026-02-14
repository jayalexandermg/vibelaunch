from fastapi import FastAPI
from app.database import engine, Base
from app.routes import items

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="{{projectName}}",
    description="{{description}}",
    version="0.1.0",
)


@app.get("/")
def root():
    return {
        "name": "{{projectName}}",
        "description": "{{description}}",
        "status": "running",
    }


@app.get("/health")
def health():
    return {"status": "ok"}


app.include_router(items.router, prefix="/items", tags=["items"])
