from random import randint

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.app.database.session import get_db
from backend.app.features.common import get_current_user, write_audit_log
from backend.app.models import Account, User
from backend.app.schemas.banking import AccountCreate, AccountOut

router = APIRouter(prefix="/api/accounts", tags=["Accounts"])


def generate_account_number(db: Session) -> str:
    while True:
        account_number = f"1000{randint(10_000_000, 99_999_999)}"
        exists = db.scalar(select(Account).where(Account.account_number == account_number))
        if not exists:
            return account_number


@router.post("", response_model=AccountOut, status_code=status.HTTP_201_CREATED)
def create_account(
    payload: AccountCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Account:
    account = Account(
        user_id=current_user.id,
        account_number=generate_account_number(db),
        account_type=payload.account_type.upper(),
        balance=payload.opening_balance,
        status="ACTIVE",
    )
    db.add(account)
    db.flush()
    write_audit_log(
        db,
        user_id=current_user.id,
        action="ACCOUNT_CREATION",
        entity_type="Account",
        entity_id=account.id,
        details=f"Account {account.account_number} created",
        request=request,
    )
    db.commit()
    db.refresh(account)
    return account


@router.get("", response_model=list[AccountOut])
def list_accounts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[Account]:
    return list(
        db.scalars(select(Account).where(Account.user_id == current_user.id).order_by(Account.id))
    )


@router.get("/{account_id}", response_model=AccountOut)
def get_account(
    account_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Account:
    account = db.get(Account, account_id)
    if not account or account.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Account not found")
    return account
