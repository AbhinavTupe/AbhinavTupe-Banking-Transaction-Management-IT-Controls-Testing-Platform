from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.app.database.session import get_db
from backend.app.features.common import get_current_user, write_audit_log
from backend.app.models import Beneficiary, User
from backend.app.schemas.banking import BeneficiaryCreate, BeneficiaryOut

router = APIRouter(prefix="/api/beneficiaries", tags=["Beneficiaries"])


@router.post("", response_model=BeneficiaryOut, status_code=status.HTTP_201_CREATED)
def create_beneficiary(
    payload: BeneficiaryCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Beneficiary:
    duplicate = db.scalar(
        select(Beneficiary).where(
            Beneficiary.user_id == current_user.id,
            Beneficiary.beneficiary_account_number == payload.beneficiary_account_number,
        )
    )
    if duplicate:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Beneficiary account already exists for this user",
        )

    beneficiary = Beneficiary(user_id=current_user.id, **payload.model_dump())
    db.add(beneficiary)
    db.flush()
    write_audit_log(
        db,
        user_id=current_user.id,
        action="BENEFICIARY_CREATION",
        entity_type="Beneficiary",
        entity_id=beneficiary.id,
        details=f"Beneficiary {beneficiary.nickname} added",
        request=request,
    )
    db.commit()
    db.refresh(beneficiary)
    return beneficiary


@router.get("", response_model=list[BeneficiaryOut])
def list_beneficiaries(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[Beneficiary]:
    return list(
        db.scalars(
            select(Beneficiary)
            .where(Beneficiary.user_id == current_user.id)
            .order_by(Beneficiary.nickname)
        )
    )
