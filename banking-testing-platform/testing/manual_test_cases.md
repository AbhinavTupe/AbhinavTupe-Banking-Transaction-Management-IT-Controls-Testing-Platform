# Manual Test Cases

| ID | Area | Scenario | Steps | Expected Result |
|---|---|---|---|---|
| TC-001 | Login | Register customer with valid data | Open Register, enter name, valid email, strong password, Customer role, submit | User is created, logged in, and redirected to dashboard |
| TC-002 | Login | Register admin with valid data | Open Register, enter valid details, select Admin, submit | Admin user is created and can view audit logs |
| TC-003 | Login | Reject duplicate email | Register a user with an email that already exists | API returns 409 and UI shows duplicate email error |
| TC-004 | Login | Reject invalid email | Enter malformed email during registration | Validation prevents registration |
| TC-005 | Login | Reject weak password | Enter password without uppercase, number, or special character | API returns validation error |
| TC-006 | Login | Login with valid credentials | Enter registered email and password | User is authenticated and dashboard loads |
| TC-007 | Login | Login with invalid password | Enter valid email and wrong password | Login fails with 401 error |
| TC-008 | Login | Protected route without token | Remove token and open dashboard URL | User is redirected to login |
| TC-009 | Login | Logout audit event | Login, click Logout, review audit logs after logging in again | Logout event is present |
| TC-010 | Account | Create savings account | Open Accounts, select Savings, enter opening balance, submit | Account is created with generated account number |
| TC-011 | Account | Create account with zero balance | Enter 0 opening balance and submit | Account is created with 0.00 balance |
| TC-012 | Account | Reject negative opening balance | Enter negative opening balance | Validation error is shown |
| TC-013 | Account | View account list | Create more than one account and open Accounts | All user-owned accounts are listed |
| TC-014 | Account | Dashboard balance summary | Create two accounts with balances | Dashboard total equals sum of account balances |
| TC-015 | Account | Account creation audit event | Create an account and open Audit Logs | ACCOUNT_CREATION event is recorded |
| TC-016 | Beneficiary | Add valid beneficiary | Open Beneficiaries, enter all required fields, submit | Beneficiary is added and appears in table |
| TC-017 | Beneficiary | Reject missing beneficiary field | Submit beneficiary form with blank bank name | Validation prevents creation |
| TC-018 | Beneficiary | Reject duplicate beneficiary account | Add the same beneficiary account twice for same user | API returns 409 and UI shows duplicate error |
| TC-019 | Beneficiary | View beneficiary list | Add multiple beneficiaries | Beneficiaries display in nickname order |
| TC-020 | Beneficiary | Beneficiary creation audit event | Add beneficiary and open Audit Logs | BENEFICIARY_CREATION event is recorded |
| TC-021 | Fund Transfer | Successful transfer | Create account and beneficiary, transfer amount below balance | Transaction succeeds, balance decreases |
| TC-022 | Fund Transfer | Reject amount above balance | Transfer amount greater than account balance | Transfer fails with insufficient balance message |
| TC-023 | Fund Transfer | Reject negative transfer amount | Enter negative amount | Validation prevents transfer |
| TC-024 | Fund Transfer | Reject zero transfer amount | Enter 0 as transfer amount | Validation prevents transfer |
| TC-025 | Fund Transfer | Prevent duplicate transfer | Submit same account, beneficiary, amount twice within 2 minutes | Second request returns duplicate transfer error |
| TC-026 | Fund Transfer | Store failed transfer | Trigger insufficient balance transfer, open Transactions | Failed transaction appears with failure reason |
| TC-027 | Fund Transfer | Transfer audit success | Complete successful transfer, open Audit Logs | MONEY_TRANSFER success audit log exists |
| TC-028 | Transaction History | Filter success transactions | Open Transactions, select Success, filter | Only SUCCESS transactions are shown |
| TC-029 | Transaction History | Filter failed transactions | Open Transactions, select Failed, filter | Only FAILED transactions are shown |
| TC-030 | Transaction History | Search by reference | Enter a known reference number and filter | Matching transaction is displayed |
