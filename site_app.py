"""Run from the repository root with python -m uvicorn site_app:app --app-dir site."""
import os
import sqlite3
from pathlib import Path
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

ROOT = Path(__file__).resolve().parent
DATABASE = Path(os.environ.get("KANON_BETA_DB", Path.home() / ".kanon" / "beta.sqlite3"))
app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)


class Application(BaseModel):
    email: str = Field(max_length=254, pattern=r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
    kind: Literal["Диссертация", "Статья", "Диплом", "Другой текст"]
    task: str = Field(default="", max_length=1500)
    consent: Literal[True]
    creative: Literal["links", "numbers", "terms", "direct"] = "direct"


@app.post("/api/applications", status_code=201)
def apply(application: Application):
    DATABASE.parent.mkdir(exist_ok=True, parents=True)
    db = sqlite3.connect(DATABASE)
    try:
        with db:
            db.execute("""CREATE TABLE IF NOT EXISTS applications (
                email TEXT PRIMARY KEY COLLATE NOCASE, kind TEXT NOT NULL, task TEXT NOT NULL,
                consent INTEGER NOT NULL, received TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)""")
            inserted = db.execute("""INSERT INTO applications(email,kind,task,consent) VALUES (?,?,?,1)
                        ON CONFLICT(email) DO NOTHING""",
                       (application.email.strip(), application.kind, application.task.strip()))
            if inserted.rowcount:
                db.execute("""CREATE TABLE IF NOT EXISTS application_creatives (
                    email TEXT PRIMARY KEY COLLATE NOCASE, creative TEXT NOT NULL)""")
                db.execute("INSERT INTO application_creatives VALUES (?, ?)",
                           (application.email.strip(), application.creative))
    except sqlite3.Error as error:
        raise HTTPException(503, "Заявка временно недоступна") from error
    finally:
        db.close()
    return {"received": True}


app.mount("/", StaticFiles(directory=ROOT / "docs", html=True))
