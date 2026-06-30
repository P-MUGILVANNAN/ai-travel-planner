import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes.routes import router as ai_router
from app.config import settings

app = FastAPI(
    title="AI Travel Planner AI Service",
    description="Microservice providing AI itinerary planning and chat-based re-planning",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this to specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routes
app.include_router(ai_router, prefix="/api/ai", tags=["AI"])

@app.get("/")
def read_root():
    return {
        "status": "online",
        "service": "AI Travel Planner AI Service",
        "openai_configured": settings.has_openai_credentials,
        "groq_configured": settings.has_groq_credentials
    }

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=settings.PORT, reload=True)
    
# Empty __init__.py files are also needed to treat directories as packages
