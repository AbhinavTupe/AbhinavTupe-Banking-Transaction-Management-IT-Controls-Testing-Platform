from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from backend.app.database.session import get_db
from backend.app.features.common import get_current_user
from backend.app.models import Transaction, User
from backend.app.schemas.banking import TransactionOut

router = APIRouter(prefix="/api/transactions", tags=["Transactions"])


@router.get("", response_model=list[TransactionOut])
def list_transactions(
    status: str | None = Query(None, pattern="^(SUCCESS|FAILED)$"),
    search: str | None = Query(None, max_length=80),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[Transaction]:
    query = (
        select(Transaction)
        .options(joinedload(Transaction.beneficiary))
        .where(Transaction.user_id == current_user.id)
        .order_by(Transaction.created_at.desc())
    )
    if status:
        query = query.where(Transaction.status == status)
    if search:
        like_pattern = f"%{search}%"
        query = query.where(Transaction.reference_number.like(like_pattern))
    return list(db.scalars(query))
