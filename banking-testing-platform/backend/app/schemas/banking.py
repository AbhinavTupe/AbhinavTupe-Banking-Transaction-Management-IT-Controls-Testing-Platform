import re
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserCreate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=72)
    role: str = Field("CUSTOMER", pattern="^(CUSTOMER|ADMIN)$")

    @field_validator("password")
    @classmethod
    def validate_strong_password(cls, value: str) -> str:
        if not re.search(r"[A-Z]", value):
            raise ValueError("Password must contain at least one uppercase letter")
        if not re.search(r"[a-z]", value):
            raise ValueError("Password must contain at least one lowercase letter")
        if not re.search(r"\d", value):
            raise ValueError("Password must contain at least one number")
        if not re.search(r"[^A-Za-z0-9]", value):
            raise ValueError("Password must contain at least one special character")
        return value


class UserOut(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    role: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class AccountCreate(BaseModel):
    account_type: str = Field(..., min_length=3, max_length=30)
    opening_balance: Decimal = Field(Decimal("0.00"), ge=0, max_digits=12, decimal_places=2)


class AccountOut(BaseModel):
    id: int
    account_number: str
    account_type: str
    balance: Decimal
    status: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class BeneficiaryCreate(BaseModel):
    nickname: str = Field(..., min_length=2, max_length=80)
    beneficiary_name: str = Field(..., min_length=2, max_length=120)
    beneficiary_bank_name: str = Field(..., min_length=2, max_length=120)
    beneficiary_account_number: str = Field(..., min_length=6, max_length=30)
    ifsc_code: str = Field(..., min_length=5, max_length=20)


class BeneficiaryOut(BaseModel):
    id: int
    nickname: str
    beneficiary_name: str
    beneficiary_bank_name: str
    beneficiary_account_number: str
    ifsc_code: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TransferCreate(BaseModel):
    account_id: int
    beneficiary_id: int
    amount: Decimal = Field(..., gt=0, max_digits=12, decimal_places=2)
    remarks: str | None = Field(None, max_length=255)


class TransactionOut(BaseModel):
    id: int
    account_id: int
    beneficiary_id: int
    reference_number: str
    amount: Decimal
    status: str
    remarks: str | None
    failure_reason: str | None
    created_at: datetime
    updated_at: datetime
    beneficiary: BeneficiaryOut | None = None

    model_config = ConfigDict(from_attributes=True)


class AuditLogOut(BaseModel):
    id: int
    user_id: int | None
    action: str
    entity_type: str
    entity_id: int | None
    status: str
    details: str | None
    ip_address: str | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
