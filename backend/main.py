import csv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from models import LeadInput, LeadResponse, ClassifyRequest, ClassifyResponse
from database import init_db, insert_lead, get_all_leads, mark_contacted
from llm_service import classify_lead

app = FastAPI(title="Lead Automation API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# set up the database on startup
init_db()

@app.get("/")
def root():
    return {"message": "Welcome to the Lead Automation API"}

@app.post("/lead", response_model=LeadResponse)
def create_lead(lead: LeadInput):
    classification, suggested_reply = classify_lead(lead.message)
    lead_id = insert_lead(
        lead.name, lead.email, lead.phone,
        lead.source, lead.message,
        classification, suggested_reply
    )
    leads = get_all_leads()
    return next(l for l in leads if l["id"] == lead_id)


@app.get("/leads", response_model=list[LeadResponse])
def list_leads(classification: str = None):
    return get_all_leads(classification_filter=classification)


@app.post("/classify", response_model=ClassifyResponse)
def classify_only(body: ClassifyRequest):
    classification, suggested_reply = classify_lead(body.message)
    return {"classification": classification, "suggested_reply": suggested_reply}


@app.patch("/leads/{lead_id}/contacted")
def mark_lead_contacted(lead_id: int):
    leads = get_all_leads()
    if not any(l["id"] == lead_id for l in leads):
        raise HTTPException(status_code=404, detail="Lead not found")
    mark_contacted(lead_id)
    return {"ok": True}


@app.post("/leads/bulk")
def bulk_import(csv_path: str = "../sample_leads.csv"):
    """Load leads from a CSV file — useful for seeding initial data."""
    imported = []
    try:
        with open(csv_path, newline="", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                classification, suggested_reply = classify_lead(row["message"])
                lead_id = insert_lead(
                    row["name"], row["email"], row.get("phone"),
                    row.get("source"), row["message"],
                    classification, suggested_reply
                )
                imported.append(lead_id)
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail=f"CSV file not found: {csv_path}")
    return {"imported": len(imported), "ids": imported}
