from fastapi import FastAPI
from pydantic import BaseModel
from typing import List
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pathlib import Path
from logic import efficient_frontier

app = FastAPI()

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"

# Serve JS, CSS, images, etc.
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

@app.get("/")
async def serve_index():
    return FileResponse(STATIC_DIR / "index.html")


class InvestmentRequest(BaseModel):
    tickers: List[str]
    short_selling: bool


@app.post("/submit")
def submit_investment(data: InvestmentRequest):
    return efficient_frontier(data.tickers, data.short_selling)