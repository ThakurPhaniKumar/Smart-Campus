-- ==============================================================================
-- EDUPORTAL ERP: STUDENT PROFILE & ENTRANCE EXAM REGISTRATION MIGRATION
-- Migration: 20261109_student_profile_portal.sql
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.student_entrance_profiles (
    id VARCHAR(64) PRIMARY KEY,
    enrolment VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    father_name VARCHAR(255) NOT NULL,
    father_occ VARCHAR(128),
    father_mobile VARCHAR(32),
    mother_name VARCHAR(255) NOT NULL,
    mother_occ VARCHAR(128),
    mother_mobile VARCHAR(32),
    degree VARCHAR(64) DEFAULT 'UG',
    branch VARCHAR(255) DEFAULT 'Computer Science and Engineering',
    mobile VARCHAR(32),
    email VARCHAR(255),
    gender VARCHAR(32) DEFAULT 'Male',
    dob DATE DEFAULT '2006-09-25',
    blood_group VARCHAR(16) DEFAULT 'A+VE',
    
    -- Admission details
    adm_form_no VARCHAR(64),
    adm_date DATE DEFAULT '2023-08-01',
    adm_category VARCHAR(64) DEFAULT 'General',
    adm_quota VARCHAR(64) DEFAULT 'MGT',
    adm_type VARCHAR(64) DEFAULT 'Direct',
    stay_at VARCHAR(64) DEFAULT 'Home',
    id_mark_1 VARCHAR(255) DEFAULT 'Neck',
    id_mark_2 VARCHAR(255) DEFAULT 'Right hand',
    aadhar VARCHAR(32) DEFAULT '440762545624',
    apaar VARCHAR(32) DEFAULT '375410868345',
    
    -- Caste, category, income
    religion VARCHAR(64) DEFAULT 'Hindu',
    minority VARCHAR(16) DEFAULT 'No',
    caste VARCHAR(64) DEFAULT 'BC_B',
    caste_name VARCHAR(128) DEFAULT 'Vadrangi',
    caste_cert_no VARCHAR(128) DEFAULT 'OBC02220253787',
    income NUMERIC(12,2) DEFAULT 145000,
    income_cert_no VARCHAR(128) DEFAULT 'IC022334966647',
    pwd VARCHAR(16) DEFAULT 'No',
    
    -- Address
    house VARCHAR(64) DEFAULT '3-36',
    street VARCHAR(255) DEFAULT 'Vadrangi street',
    village VARCHAR(128) DEFAULT 'GUDUR',
    mandal VARCHAR(128) DEFAULT 'KAMALAPUR',
    district VARCHAR(128) DEFAULT 'WARANGAL URBAN',
    state VARCHAR(128) DEFAULT 'TELANGANA',
    pin VARCHAR(16) DEFAULT '505102',
    
    -- Academic Qualifications JSONB
    ssc_details JSONB DEFAULT '{
      "ht": "2112119976",
      "board": "Telangana BSE",
      "school": "Kerala model school",
      "address": "Kamalapur,hanamkonda,telangana",
      "year": 2021,
      "maxMarks": 100,
      "obtainedMarks": 100,
      "pct": 100,
      "passType": "SSC Regular",
      "medium": "English"
    }'::jsonb,
    
    inter_details JSONB DEFAULT '{
      "ht": "2238116433",
      "type": "Inter",
      "group": "MPC",
      "board": "Telangana IPE",
      "college": "Shivani junior college",
      "address": "Hanamkonda,telangana",
      "year": 2023,
      "maxMarks": 1000,
      "obtainedMarks": 822,
      "pct": 82.2,
      "passType": "Regular",
      "medium": "English"
    }'::jsonb,
    
    entrance_exams JSONB DEFAULT '{
      "eamcet": {
        "type": "TSEAMCET",
        "year": 2023,
        "ht": "2324W08108",
        "rank": 102500,
        "marks": 68.5,
        "catRank": "BC_B Rank #14,200",
        "math": 32.0,
        "phys": 18.5,
        "chem": 18.0,
        "ipe": 20.55
      },
      "jeeMain": {
        "app": "2303104591",
        "pct": 88.45021,
        "air": 124500,
        "catRank": "OBC-NCL #18,420",
        "math": 84.20,
        "phys": 91.50,
        "chem": 86.10,
        "session": "2023 Session 2"
      },
      "jeeAdvanced": {
        "roll": "1083421",
        "air": 38450,
        "score": 98,
        "p1": 52,
        "p2": 46,
        "math": 30,
        "phys": 36,
        "chem": 32
      }
    }'::jsonb,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.student_entrance_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow read on student_entrance_profiles"
ON public.student_entrance_profiles FOR SELECT
TO authenticated USING (true);

CREATE POLICY "Allow update on student_entrance_profiles"
ON public.student_entrance_profiles FOR ALL
TO authenticated USING (true);

-- Seed verified official record for Challuri Nanda Kishore
INSERT INTO public.student_entrance_profiles (
    id, enrolment, name, father_name, father_occ, father_mobile,
    mother_name, mother_occ, mother_mobile, degree, branch,
    mobile, email, gender, dob, blood_group, adm_form_no, adm_date,
    adm_category, adm_quota, adm_type, stay_at, aadhar, apaar,
    caste, caste_name, caste_cert_no, income, income_cert_no,
    house, street, village, mandal, district, state, pin
) VALUES (
    'sep-2303a51638', '2303A51638', 'CHALLURI NANDA KISHORE', 'CHALLURI PRABHAKAR', 'Private teacher', '9912785646',
    'RADHIKA', 'House wife', '0', 'UG', 'Computer Science and Engineering',
    '9704039181', 'challurinandakishore1435@gmail.com', 'Male', '2006-09-25', 'A+VE',
    '2303A51638', '2023-08-01', 'General', 'MGT', 'Direct', 'Home', '440762545624', '375410868345',
    'BC_B', 'Vadrangi', 'OBC02220253787', 145000, 'IC022334966647',
    '3-36', 'Vadrangi street', 'GUDUR', 'KAMALAPUR', 'WARANGAL URBAN', 'TELANGANA', '505102'
) ON CONFLICT (enrolment) DO UPDATE SET
    name = EXCLUDED.name,
    mobile = EXCLUDED.mobile,
    email = EXCLUDED.email;
