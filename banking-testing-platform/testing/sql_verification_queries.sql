-- Run with:
-- sqlite3 database/banking_platform.db < testing/sql_verification_queries.sql

-- 1. Verify user registration.
SELECT id, full_name, email, role, created_at
FROM users
ORDER BY created_at DESC;

-- 2. Verify account creation and balances.
SELECT u.email, a.account_number, a.account_type, a.balance, a.status, a.created_at
FROM accounts a
JOIN users u ON u.id = a.user_id
ORDER BY a.created_at DESC;

-- 3. Verify duplicate beneficiary control by account number.
SELECT user_id, beneficiary_account_number, COUNT(*) AS duplicate_count
FROM beneficiaries
GROUP BY user_id, beneficiary_account_number
HAVING COUNT(*) > 1;

-- 4. Verify beneficiary records.
SELECT u.email, b.nickname, b.beneficiary_name, b.beneficiary_bank_name,
       b.beneficiary_account_number, b.ifsc_code
FROM beneficiaries b
JOIN users u ON u.id = b.user_id
ORDER BY b.created_at DESC;

-- 5. Verify successful and failed transactions.
SELECT t.reference_number, u.email, a.account_number, b.nickname AS beneficiary,
       t.amount, t.status, t.failure_reason, t.created_at
FROM transactions t
JOIN users u ON u.id = t.user_id
JOIN accounts a ON a.id = t.account_id
JOIN beneficiaries b ON b.id = t.beneficiary_id
ORDER BY t.created_at DESC;

-- 6. Verify account balance impact from successful transfers.
SELECT a.account_number, a.balance,
       COALESCE(SUM(CASE WHEN t.status = 'SUCCESS' THEN t.amount ELSE 0 END), 0) AS successful_transfer_total
FROM accounts a
LEFT JOIN transactions t ON t.account_id = a.id
GROUP BY a.id, a.account_number, a.balance;

-- 7. Verify audit logs for login/logout and operational events.
SELECT l.action, l.entity_type, l.entity_id, l.status, l.details, u.email, l.created_at
FROM audit_logs l
LEFT JOIN users u ON u.id = l.user_id
ORDER BY l.created_at DESC;

-- 8. Verify failed login attempts.
SELECT action, status, details, ip_address, created_at
FROM audit_logs
WHERE action = 'LOGIN' AND status = 'FAILED'
ORDER BY created_at DESC;

-- 9. Verify money transfer control failures.
SELECT reference_number, amount, status, failure_reason, created_at
FROM transactions
WHERE status = 'FAILED'
ORDER BY created_at DESC;

-- 10. Verify required audit coverage counts.
SELECT action, status, COUNT(*) AS event_count
FROM audit_logs
GROUP BY action, status
ORDER BY action, status;
