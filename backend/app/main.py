import logging
from contextlib import asynccontextmanager
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI

from app.core.database import check_database, close_database
from app.routes.auth import router as auth_router

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Backend starting😊;")
    await check_database()
    logger.info("Database ready😊;")
    
    try:
        yield
    finally:
        logger.info("Backend shutting down😢;")
        await close_database()
        logger.info("Database connections closed😢;")

app = FastAPI(
    title="Backend API",
    version="0.1.0",
    lifespan=lifespan,
)

# CORS cho Frontend local
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(
    auth_router,
    prefix="/api/v1",
)

@app.get("/")
async def root():
    return {
        "success": True,
        "message": "OK👌",
        "data": None,
    }

@app.get("/health")
async def health_check():
    return {
        "success": True,
        "message": "OK",
        "data": None,
    }