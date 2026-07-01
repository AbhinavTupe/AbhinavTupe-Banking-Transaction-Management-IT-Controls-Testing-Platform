# Banking Transaction Management & IT Controls Testing Platform

A complete MVP banking web application for demonstrating transaction workflows, manual testing, API testing, SQL verification, and IT controls testing. It is intentionally simple enough for a portfolio review while still modeling realistic banking controls such as JWT authorization, duplicate beneficiary prevention, sufficient-balance validation, duplicate transfer blocking, transaction retention, and audit logging.

## Features

- Register and login with JWT authentication
- Customer/Admin role support
- Protected dashboard with welcome summary, account balance, recent transactions, and quick actions
- Account creation and account detail listing
- Beneficiary creation with duplicate prevention
- Fund transfer with positive amount validation, sufficient-balance control, duplicate-transfer control, and transaction storage
- Transaction history with status filter and reference search
- Audit logs for login, logout, account creation, beneficiary creation, and money transfer
- Postman collection, SQL verification queries, and 30 manual test cases

## Tech Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS, React Router, Axios
- Backend: FastAPI, SQLAlchemy, JWT, Pydantic
- Database: SQLite
- Testing Artifacts: Postman, SQL verification scripts, manual test cases

## Folder Structure

```text
banking-testing-platform/
  backend/
    app/
      core/
      database/
      features/
        accounts/
        audit_logs/
        auth/
        beneficiaries/
        transactions/
        transfers/
      models/
      schemas/
    main.py
    requirements.txt
  database/
    schema_reference.sql
  documentation/
    testing_strategy.md
  frontend/
    src/
      api/
      components/
      pages/
      state/
    package.json
  postman/
    banking-platform.postman_collection.json
  testing/
    manual_test_cases.md
    sql_verification_queries.sql
  README.md
```

## Installation

### Backend

```powershell
cd banking-testing-platform
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r backend\requirements.txt
uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

The API will run at `http://127.0.0.1:8000`. The SQLite database is created automatically at `database/banking_platform.db`.

### Frontend

Open a second terminal:

```powershell
cd banking-testing-platform\frontend
npm install
npm run dev
```

The web app will run at `http://localhost:5173`.

## API Endpoints

| Area | Method | Endpoint | Description |
|---|---:|---|---|
| Health | GET | `/health` | API health check |
| Auth | POST | `/api/auth/register` | Register Customer/Admin user |
| Auth | POST | `/api/auth/login` | Login and receive JWT |
| Auth | GET | `/api/auth/me` | Get current user |
| Auth | POST | `/api/auth/logout` | Create logout audit log |
| Accounts | POST | `/api/accounts` | Create account |
| Accounts | GET | `/api/accounts` | List current user's accounts |
| Accounts | GET | `/api/accounts/{account_id}` | View account details |
| Beneficiaries | POST | `/api/beneficiaries` | Add beneficiary |
| Beneficiaries | GET | `/api/beneficiaries` | List beneficiaries |
| Transfers | POST | `/api/transfers` | Transfer money |
| Transactions | GET | `/api/transactions` | List/search/filter transactions |
| Audit Logs | GET | `/api/audit-logs` | List current user's logs, or all logs for Admin |
| Audit Logs | GET | `/api/audit-logs/admin` | Admin-only audit log listing |

Interactive Swagger docs are available at `http://127.0.0.1:8000/docs`.

## Database Schema

All tables include `id`, `created_at`, and `updated_at`.

- `users`: user identity, email, hashed password, role
- `accounts`: customer account number, account type, balance, status
- `beneficiaries`: payee details and unique beneficiary account per user
- `transactions`: transfer reference, amount, status, remarks, failure reason
- `audit_logs`: action, entity, status, details, IP address

The schema reference is in `database/schema_reference.sql`.

## Validation And Controls

- Email format is validated by Pydantic.
- Password must include uppercase, lowercase, number, and special character.
- JWT is required for protected APIs.
- Opening balance cannot be negative.
- Transfer amount must be greater than zero.
- Transfer amount cannot exceed account balance.
- Duplicate beneficiary account numbers are blocked per user.
- Duplicate successful transfers with the same account, beneficiary, and amount are blocked within 120 seconds.
- Login, logout, account creation, beneficiary creation, and money transfer events are audit logged.

## Testing

Manual test cases:

```text
testing/manual_test_cases.md
```

SQL verification:

```powershell
sqlite3 database/banking_platform.db < testing/sql_verification_queries.sql
```

Postman:

1. Import `postman/banking-platform.postman_collection.json`.
2. Run `Register Customer`.
3. Run `Login Customer`; the JWT is saved into the `token` collection variable.
4. Run account, beneficiary, transfer, transaction, and audit log requests.

## Suggested Demo Flow

1. Register a customer with `Audit@123` as a valid strong password.
2. Create a savings account with an opening balance.
3. Add a beneficiary.
4. Execute a successful transfer.
5. Repeat the same transfer immediately to trigger duplicate transfer control.
6. Attempt a transfer above the balance to trigger insufficient-balance control.
7. Review transaction history and audit logs.
8. Run SQL verification queries for evidence.
