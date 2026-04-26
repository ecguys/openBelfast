from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import insights, leaderboard

app = FastAPI(
    title="Open Belfast API",
    description="Postcode-based civic intelligence platform for Belfast",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(insights.router, prefix="/api")
app.include_router(leaderboard.router, prefix="/api")


@app.get("/")
async def root():
    return {
        "app": "Open Belfast API",
        "version": "1.0.0",
        "docs": "/docs",
        "endpoints": [
            "/api/insights",
            "/api/leaderboard",
            "/api/planning/{postcode}",
            "/api/forecast/{postcode}",
            "/api/compare",
            "/api/talent/{postcode}",
            "/api/signals/{postcode}",
            "/api/investment-map",
        ],
    }


@app.get("/health")
async def health():
    return {"status": "ok"}
