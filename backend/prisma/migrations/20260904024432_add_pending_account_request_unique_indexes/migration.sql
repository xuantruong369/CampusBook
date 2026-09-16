-- This is an empty migration.

CREATE UNIQUE INDEX "account_requests_pending_employee_code_key"
ON "account_requests"("employee_code")
WHERE "status" = 'PENDING';

CREATE UNIQUE INDEX "account_requests_pending_email_key"
ON "account_requests"("email")
WHERE "status" = 'PENDING';