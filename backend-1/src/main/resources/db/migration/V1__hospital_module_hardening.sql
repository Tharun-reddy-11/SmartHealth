ALTER TABLE users
    ADD COLUMN IF NOT EXISTS hospital_id BIGINT NULL;

ALTER TABLE hospitals
    ADD COLUMN IF NOT EXISTS emergency_contact VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS email VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS state VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS blood_bank_available BIT NULL,
    ADD COLUMN IF NOT EXISTS icu_available BIT NULL,
    ADD COLUMN IF NOT EXISTS twenty_four_seven BIT NULL,
    ADD COLUMN IF NOT EXISTS bed_availability INT NULL,
    ADD COLUMN IF NOT EXISTS reviews_count INT NULL,
    ADD COLUMN IF NOT EXISTS popularity_score INT NULL,
    ADD COLUMN IF NOT EXISTS short_description VARCHAR(1200) NULL,
    ADD COLUMN IF NOT EXISTS blood_groups_available VARCHAR(1200) NULL,
    ADD COLUMN IF NOT EXISTS gallery_images VARCHAR(2500) NULL;

ALTER TABLE care_requests
    ADD COLUMN IF NOT EXISTS attachment_image LONGTEXT NULL;

CREATE INDEX IF NOT EXISTS idx_hospitals_name ON hospitals (hospital_name);
CREATE INDEX IF NOT EXISTS idx_hospitals_location ON hospitals (location);
CREATE INDEX IF NOT EXISTS idx_hospitals_center_type ON hospitals (center_type);
CREATE INDEX IF NOT EXISTS idx_hospitals_rating ON hospitals (rating);
CREATE INDEX IF NOT EXISTS idx_hospitals_popularity ON hospitals (popularity_score);

CREATE INDEX IF NOT EXISTS idx_care_requests_patient_created ON care_requests (patient_id, created_at);
CREATE INDEX IF NOT EXISTS idx_care_requests_hospital_created ON care_requests (hospital_id, created_at);
CREATE INDEX IF NOT EXISTS idx_care_requests_status ON care_requests (status);
