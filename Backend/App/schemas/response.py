from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class MessageResponse(BaseModel):
    message: str

class ErrorResponse(BaseModel):
    detail: str

class RiskResponse(BaseModel):
    username: str
    endpoint: str
    risk_score: int
    decision: str

class AuditLogEntry(BaseModel):
    id: int
    username: Optional[str]
    event_type: Optional[str]
    endpoint: Optional[str]
    risk_score: Optional[int]
    decision: Optional[str]
    ip: Optional[str]
    user_agent: Optional[str]
    details: Optional[str]
    suspicious: int
    timestamp: Optional[datetime]

    class Config:
        from_attributes = True

class AuditLogsResponse(BaseModel):
    total: int
    limit: int
    offset: int
    logs: List[AuditLogEntry]
