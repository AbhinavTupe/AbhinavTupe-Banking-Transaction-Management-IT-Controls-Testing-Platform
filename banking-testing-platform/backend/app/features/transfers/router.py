from datetime import datetime, timedelta, timezone
from decimal import Decimal
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.app.core.config import settings
from backend.app.database.session import get_db
from backend.app.features.common import get_current_user, write_audit_log
from backend.app.models import Account, Beneficiary, Transaction, User
from backend.app.schemas.banking import TransactionOut, TransferCreate

router = APIRouter(prefix="/api/transfers", tags=["Transfers"])


def make_reference_number() -> str:
    return f"TXN-{uuid4().hex[:12].upper()}"


def get_owned_transfer_entities(
    db: Session, current_user: User, account_id: int, beneficiary_id: int
) -> tuple[Account, Beneficiary]:
    account = db.get(Account, account_id)
    beneficiary = db.get(Beneficiary, beneficiary_id)
    if not account or account.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Account not found")
    if not beneficiary or beneficiary.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Beneficiary not found")
    if account.status != "ACTIVE":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Account is not active")
    return account, beneficiary


@router.post("", response_model=TransactionOut, status_code=status.HTTP_201_CREATED)
def transfer_money(
    payload: TransferCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Transaction:
    account, beneficiary = get_owned_transfer_entities(
        db, current_user, payload.account_id, payload.beneficiary_id
    )

    now = datetime.now(timezone.utc)
    duplicate_since = now - timedelta(seconds=settings.duplicate_transfer_window_seconds)
    duplicate = db.scalar(
        select(Transaction).where(
            Transaction.user_id == current_user.id,
            Transaction.account_id == account.id,
            Transaction.beneficiary_id == beneficiary.id,
            Transaction.amount == payload.amount,
            Transaction.status == "SUCCESS",
            Transaction.created_at >= duplicate_since,
        )
    )
    if duplicate:
        transaction = Transaction(
            user_id=current_user.id,
            account_id=account.id,
            beneficiary_id=beneficiary.id,
            reference_number=make_reference_number(),
            amount=payload.amount,
            status="FAILED",
            remarks=payload.remarks,
            failure_reason="Duplicate transfer detected within the configured interval",
        )
        db.add(transaction)
        db.flush()
        write_audit_log(
            db,
            user_id=current_user.id,
            action="MONEY_TRANSFER",
            entity_type="Transaction",
            entity_id=transaction.id,
            status_value="FAILED",
            details=transaction.failure_reason,
            request=request,
        )
        db.commit()
        db.refresh(transaction)
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail={
                "message": "Duplicate transfer detected within a short interval",
                "reference_number": transaction.reference_number,
            },
        )

    if Decimal(account.balance) < payload.amount:
        transaction = Transaction(
            user_id=current_user.id,
            account_id=account.id,
            beneficiary_id=beneficiary.id,
            reference_number=make_reference_number(),
            amount=payload.amount,
            status="FAILED",
            remarks=payload.remarks,
            failure_reason="Insufficient balance",
        )
        db.add(transaction)
        db.flush()
        write_audit_log(
            db,
            user_id=current_user.id,
            action="MONEY_TRANSFER",
            entity_type="Transaction",
            entity_id=transaction.id,
            status_value="FAILED",
            details="Transfer failed due to insufficient balance",
            request=request,
        )
        db.commit()
        db.refresh(transaction)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "message": "Cannot transfer more than account balance",
                "reference_number": transaction.reference_number,
            },
        )

    account.balance = Decimal(account.balance) - payload.amount
    transaction = Transaction(
        user_id=current_user.id,
        account_id=account.id,
        beneficiary_id=beneficiary.id,
        reference_number=make_reference_number(),
        amount=payload.amount,
        status="SUCCESS",
        remarks=payload.remarks,
    )
    db.add(transaction)
    db.flush()
    write_audit_log(
        db,
        user_id=current_user.id,
        action="MONEY_TRANSFER",
        entity_type="Transaction",
        entity_id=transaction.id,
        details=f"Transferred {payload.amount} to {beneficiary.nickname}",
        request=request,
    )
    db.commit()
    db.refresh(transaction)
    return transaction
