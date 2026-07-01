from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.app.core.config import settings
from backend.app.database.session import Base, engine
from backend.app.features.accounts.router import router as accounts_router
from backend.app.features.audit_logs.router import router as audit_logs_router
from backend.app.features.auth.router import router as auth_router
from backend.app.features.beneficiaries.router import router as beneficiaries_router
from backend.app.features.transactions.router import router as transactions_router
from backend.app.features.transfers.router import router as transfers_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Banking Transaction Management & IT Controls Testing Platform",
    version="1.0.0",
    description="Portfolio-grade banking workflow and IT controls testing API.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(accounts_router)
app.include_router(beneficiaries_router)
app.include_router(transfers_router)
app.include_router(transactions_router)
app.include_router(audit_logs_router)


@app.get("/health", tags=["Health"])
def health_check() -> dict[str, str]:
    return {"status": "ok"}
