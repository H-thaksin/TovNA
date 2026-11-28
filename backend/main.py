from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from routers.destinations import router as destinations_router
from routers.hotels import router as hotels_router
from routers.tours import router as tours_router
from routers.activities import router as activities_router
from routers.transportations import router as transportations_router
from routers.itineraries import router as itineraries_router
from routers.bookings import router as bookings_router
from routers.payments import router as payments_router
from routers.auth import router as auth_router
from routers.admin import router as admin_router
from routers.recommendations import router as recommendations_router
from routers.ai_assistant import router as ai_assistant_router

app = FastAPI()

IMAGES_DIR = Path(__file__).resolve().parent.parent / "frontend" / "public" / "images"
app.mount("/images", StaticFiles(directory=IMAGES_DIR), name="images")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:5173",
    "https://tovna-website.onrender.com",
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {
        "message": "Welcome to TovNa API"
    }
app.include_router(destinations_router)
app.include_router(hotels_router)
app.include_router(tours_router)
app.include_router(activities_router)
app.include_router(transportations_router)  
app.include_router(itineraries_router)
app.include_router(bookings_router)
app.include_router(payments_router)
app.include_router(auth_router)
app.include_router(admin_router)
app.include_router(recommendations_router)
app.include_router(ai_assistant_router)