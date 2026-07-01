from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.app.database.session import get_db
from backend.app.features.common import get_current_user, require_admin
from backend.app.models import AuditLog, User
from backend.app.schemas.banking import AuditLogOut

router = APIRouter(prefix="/api/audit-logs", tags=["Audit Logs"])


@router.get("", response_model=list[AuditLogOut])
def list_audit_logs(
    action: str | None = Query(None, max_length=80),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[AuditLog]:
    query = select(AuditLog).order_by(AuditLog.created_at.desc())
    if current_user.role != "ADMIN":
        query = query.where(AuditLog.user_id == current_user.id)
    if action:
        query = query.where(AuditLog.action == action.upper())
    return list(db.scalars(query))


@router.get("/admin", response_model=list[AuditLogOut])
def list_all_audit_logs_for_admin(
    db: Session = Depends(get_db), _: User = Depends(require_admin)
) -> list[AuditLog]:
    return list(db.scalars(select(AuditLog).order_by(AuditLog.created_at.desc())))
