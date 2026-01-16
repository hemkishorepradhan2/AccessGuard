from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from App.dependencies import require_roles
from App.database import session as db_session
from App.database.models import User, AuditLog
from App.schemas.user import UserCreate, UserOut
from App.schemas.response import AuditLogsResponse, AuditLogEntry
from App.core.security import hash_password
from App.core.audit_logger import get_logs as core_get_logs
from datetime import datetime, timedelta
from typing import Optional, List

router = APIRouter(prefix="/admin", tags=["Admin"])

@router.get("/data")
def get_data(user=Depends(require_roles("admin"))):
    return {"message": "Admin data", "user": user}

@router.get("/settings")
def get_settings(user=Depends(require_roles("admin"))):
    return {"message": "Admin settings", "user": user}

@router.get("/logs", response_model=AuditLogsResponse)
def get_logs(
    user=Depends(require_roles("admin")),
    db: Session = Depends(db_session.provide_db),
    limit: int = Query(50, ge=1, le=500),
    offset: int = Query(0, ge=0),
    username: Optional[str] = Query(None),
    event_type: Optional[str] = Query(None),
    suspicious_only: bool = Query(False),
    hours_back: int = Query(24, ge=1, le=720),  # last 24 hours by default
):
    """
    Get audit logs with pagination and filtering.
    - limit: max results per page (1-500)
    - offset: pagination offset
    - username: filter by username
    - event_type: filter by event type (login_failed, login_success, api_call, etc.)
    - suspicious_only: show only suspicious entries
    - hours_back: only show logs from last N hours
    """
    try:
        # Calculate time window
        cutoff_time = datetime.utcnow() - timedelta(hours=hours_back)
        
        # Build query
        query = db.query(AuditLog).filter(AuditLog.timestamp >= cutoff_time)
        
        # Apply filters
        if username:
            query = query.filter(AuditLog.username == username)
        
        if event_type:
            query = query.filter(AuditLog.event_type == event_type)
        
        if suspicious_only:
            query = query.filter(AuditLog.suspicious == 1)
        
        # Get total count before pagination
        total = query.count()
        
        # Apply pagination and sort by timestamp descending
        logs = query.order_by(AuditLog.timestamp.desc()).offset(offset).limit(limit).all()
        
        # Convert to response model
        log_entries = []
        for log in logs:
            entry = AuditLogEntry(
                id=log.id,
                username=log.username,
                event_type=log.event_type,
                endpoint=log.endpoint,
                risk_score=log.risk_score,
                decision=log.decision,
                ip=log.ip,
                user_agent=log.user_agent,
                details=log.details,
                suspicious=log.suspicious,
                timestamp=log.timestamp,
            )
            log_entries.append(entry)
        
        return AuditLogsResponse(
            total=total,
            limit=limit,
            offset=offset,
            logs=log_entries
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching logs: {str(e)}")

@router.get("/users", response_model=List[UserOut])
def get_users(
    user=Depends(require_roles("admin")),
    db: Session = Depends(db_session.provide_db),
    role: Optional[str] = Query(None, description="Filter by role (admin or user)")
):
    """
    Get all users with optional role filtering.
    - role: Optional filter by role (admin or user)
    """
    try:
        query = db.query(User)
        
        # Filter by role if specified
        if role:
            if role not in ["admin", "user"]:
                raise HTTPException(status_code=400, detail="Invalid role. Must be 'admin' or 'user'")
            query = query.filter(User.role == role)
        
        users = query.order_by(User.username).all()
        return users
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching users: {str(e)}")

@router.get("/reports")
def get_reports(user=Depends(require_roles("admin"))):
    return {"message": "Admin reports", "user": user}
@router.post("/users/create", response_model=UserOut)
def create_user(
    user_data: UserCreate,
    user=Depends(require_roles("admin")),
    db: Session = Depends(db_session.provide_db)
):

    # Check if username or email already exists
    existing_user = db.query(User).filter(
        (User.username == user_data.username) | (User.email == user_data.email)
    ).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Username or email already exists")

    # Hash password before saving
    new_user = User(
        username=user_data.username,
        email=user_data.email,
        password=hash_password(user_data.password),
        role=user_data.role
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user