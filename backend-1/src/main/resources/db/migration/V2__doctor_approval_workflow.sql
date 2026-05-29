ALTER TABLE doctors
    ADD COLUMN IF NOT EXISTS approval_status VARCHAR(30) NULL,
    ADD COLUMN IF NOT EXISTS certificate_url VARCHAR(1200) NULL,
    ADD COLUMN IF NOT EXISTS certificate_details VARCHAR(1200) NULL,
    ADD COLUMN IF NOT EXISTS review_notes VARCHAR(1200) NULL;

UPDATE doctors
SET approval_status = 'APPROVED'
WHERE approval_status IS NULL;

CREATE INDEX IF NOT EXISTS idx_doctors_approval_status ON doctors (approval_status);
CREATE INDEX IF NOT EXISTS idx_doctors_hospital_approval ON doctors (hospital_id, approval_status);
