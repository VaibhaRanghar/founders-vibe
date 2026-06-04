from pydantic import BaseModel
from typing import Optional


class LeadInput(BaseModel):
    name: str
    email: str
    phone: Optional[str] = None
    source: Optional[str] = None
    message: str


class LeadResponse(BaseModel):
    id: int
    name: str
    email: str
    phone: Optional[str]
    source: Optional[str]
    message: str
    classification: Optional[str]
    suggested_reply: Optional[str]
    contacted: bool
    created_at: str


class ClassifyRequest(BaseModel):
    message: str


class ClassifyResponse(BaseModel):
    classification: str
    suggested_reply: str
