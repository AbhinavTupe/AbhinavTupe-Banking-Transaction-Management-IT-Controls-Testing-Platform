# Testing Strategy

This MVP is designed to demonstrate banking domain testing, API testing, SQL verification, and IT controls testing evidence.

## Manual Testing

Manual testing is documented in `testing/manual_test_cases.md`. The cases cover authentication, account opening, beneficiary maintenance, transfers, duplicate controls, transaction history, and audit logs.

## API Testing

Import `postman/banking-platform.postman_collection.json` into Postman. Run requests in this order:

1. Register Customer
2. Login Customer
3. Get Current User
4. Create Account
5. Add Beneficiary
6. Transfer Money
7. List Transactions
8. List Audit Logs
9. Logout

The login request stores the JWT as a Postman collection variable named `token`.

## SQL Verification

After executing UI or API workflows, run the SQL in `testing/sql_verification_queries.sql` against `database/banking_platform.db`.

Key control objectives:

- Every login and logout is audit logged.
- Every account creation is audit logged.
- Duplicate beneficiaries are prevented by application validation and a database unique constraint.
- Successful transfers reduce the source account balance.
- Failed transfers are retained with a failure reason.
- Duplicate transfer attempts within the configured interval are blocked.
