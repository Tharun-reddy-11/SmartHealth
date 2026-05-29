ALTER TABLE care_requests
    ADD COLUMN IF NOT EXISTS amount_paid DOUBLE NULL,
    ADD COLUMN IF NOT EXISTS payment_status VARCHAR(30) NULL,
    ADD COLUMN IF NOT EXISTS payment_method VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS payment_reference VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS paid_at DATETIME(6) NULL;

UPDATE care_requests
SET payment_status = CASE
    WHEN bill_amount IS NULL THEN 'NOT_REQUESTED'
    ELSE 'PAYMENT_DUE'
END
WHERE payment_status IS NULL;

CREATE INDEX IF NOT EXISTS idx_care_requests_payment_status ON care_requests (payment_status);
CREATE INDEX IF NOT EXISTS idx_care_requests_hospital_payment ON care_requests (hospital_id, payment_status);
