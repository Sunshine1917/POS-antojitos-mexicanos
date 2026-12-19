import os
from dotenv import load_dotenv

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import pago, menu, orden, auth, usuarios, reportes

load_dotenv()

app = FastAPI()

origenes_permitidos = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173",
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origen.strip() for origen in origenes_permitidos if origen.strip()],
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["*"],
)

# Routers
app.include_router(pago.router)
app.include_router(menu.router)
app.include_router(orden.router)
app.include_router(auth.router)
app.include_router(usuarios.router)
app.include_router(reportes.router)


@app.get("/")
async def home():
    return "Welcome to Antojitos Mexicanos Kari"
