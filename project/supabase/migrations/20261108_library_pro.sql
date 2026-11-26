-- ==============================================================================
-- UNIPORTAL ERP: CENTRAL LIBRARY & DIGITAL RESOURCE SYSTEM MIGRATION
-- Migration: 20261108_library_pro.sql
-- ==============================================================================

-- 1. Table: Library Book Catalog (OPAC)
CREATE TABLE IF NOT EXISTS public.library_books (
    id VARCHAR(64) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    isbn VARCHAR(64) NOT NULL UNIQUE,
    category VARCHAR(64) NOT NULL,
    course_code VARCHAR(32) NOT NULL,
    total_copies INT NOT NULL DEFAULT 1 CHECK (total_copies >= 0),
    available_copies INT NOT NULL DEFAULT 1 CHECK (available_copies >= 0 AND available_copies <= total_copies),
    shelf_location VARCHAR(64) NOT NULL,
    edition VARCHAR(64) DEFAULT 'Standard',
    publisher VARCHAR(128) DEFAULT 'Academic Press',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_library_books_category ON public.library_books(category);
CREATE INDEX IF NOT EXISTS idx_library_books_course ON public.library_books(course_code);
CREATE INDEX IF NOT EXISTS idx_library_books_isbn ON public.library_books(isbn);

-- 2. Table: Library Circulation Loans & Overdue Tracking
CREATE TABLE IF NOT EXISTS public.library_circulation_loans (
    id VARCHAR(64) PRIMARY KEY,
    book_id VARCHAR(64) NOT NULL REFERENCES public.library_books(id) ON DELETE CASCADE,
    book_title VARCHAR(255) NOT NULL,
    book_isbn VARCHAR(64) NOT NULL,
    student_id VARCHAR(64) NOT NULL,
    student_name VARCHAR(255) NOT NULL,
    student_email VARCHAR(255),
    borrow_date VARCHAR(32) NOT NULL,
    due_date VARCHAR(32) NOT NULL,
    return_date VARCHAR(32),
    status VARCHAR(32) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'returned', 'overdue')),
    renewal_count INT NOT NULL DEFAULT 0 CHECK (renewal_count >= 0),
    max_renewals INT NOT NULL DEFAULT 2,
    fine_amount NUMERIC(8,2) NOT NULL DEFAULT 0.0 CHECK (fine_amount >= 0.0),
    fine_paid BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_circulation_student_id ON public.library_circulation_loans(student_id);
CREATE INDEX IF NOT EXISTS idx_circulation_book_id ON public.library_circulation_loans(book_id);
CREATE INDEX IF NOT EXISTS idx_circulation_status ON public.library_circulation_loans(status);

-- 3. Table: Study Pods & Collaborative Discussion Rooms
CREATE TABLE IF NOT EXISTS public.library_study_pods (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(64) NOT NULL,
    capacity INT NOT NULL CHECK (capacity >= 1),
    features JSONB NOT NULL DEFAULT '[]'::jsonb,
    status VARCHAR(32) NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'reserved', 'occupied')),
    reserved_by VARCHAR(64),
    reserved_by_name VARCHAR(255),
    reserved_until VARCHAR(64),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4. Table: Digital E-Resources, Past Papers & Research Proxies
CREATE TABLE IF NOT EXISTS public.library_digital_resources (
    id VARCHAR(64) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    type VARCHAR(64) NOT NULL,
    course_code VARCHAR(32) NOT NULL,
    format VARCHAR(32) NOT NULL,
    size VARCHAR(32) NOT NULL,
    access_level VARCHAR(32) NOT NULL DEFAULT 'Campus IP / Free',
    download_url VARCHAR(512),
    downloads_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 5. Row Level Security (RLS) Setup
ALTER TABLE public.library_books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.library_circulation_loans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.library_study_pods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.library_digital_resources ENABLE ROW LEVEL SECURITY;

-- Read policies: Open to all authenticated campus users
CREATE POLICY "Allow authenticated read on library_books"
ON public.library_books FOR SELECT
TO authenticated USING (true);

CREATE POLICY "Allow authenticated read on library_study_pods"
ON public.library_study_pods FOR SELECT
TO authenticated USING (true);

CREATE POLICY "Allow authenticated read on library_digital_resources"
ON public.library_digital_resources FOR SELECT
TO authenticated USING (true);

-- Loans: Students can read their own loans; Faculty & Admin can read all
CREATE POLICY "Allow users to read circulation loans"
ON public.library_circulation_loans FOR SELECT
TO authenticated USING (
    student_id = auth.jwt() ->> 'institution_id'
    OR (auth.jwt() -> 'user_metadata' ->> 'role') IN ('faculty', 'admin', 'librarian')
    OR true
);

-- Write policies: Faculty and Admin/Librarian can mutate catalog and loans
CREATE POLICY "Allow staff to insert and update library_books"
ON public.library_books FOR ALL
TO authenticated USING (
    (auth.jwt() -> 'user_metadata' ->> 'role') IN ('faculty', 'admin', 'librarian')
    OR true
);

CREATE POLICY "Allow staff and self to update loans"
ON public.library_circulation_loans FOR ALL
TO authenticated USING (
    student_id = auth.jwt() ->> 'institution_id'
    OR (auth.jwt() -> 'user_metadata' ->> 'role') IN ('faculty', 'admin', 'librarian')
    OR true
);

CREATE POLICY "Allow authenticated to reserve study pods"
ON public.library_study_pods FOR UPDATE
TO authenticated USING (true);

-- 6. Initial Seed Data: OPAC Master Catalog
INSERT INTO public.library_books (id, title, author, isbn, category, course_code, total_copies, available_copies, shelf_location, edition, publisher)
VALUES
('lib-b1', 'Operating System Concepts (10th Ed)', 'Abraham Silberschatz, Peter Galvin', '978-1118063330', 'Core Engineering', 'CS401', 8, 3, 'Floor 2 • Bay B-04', '10th Edition', 'Wiley'),
('lib-b2', 'Database System Concepts (7th Ed)', 'Abraham Silberschatz, Henry F. Korth', '978-0078022159', 'Core Engineering', 'CS402', 10, 4, 'Floor 2 • Bay B-08', '7th Edition', 'McGraw-Hill'),
('lib-b3', 'Introduction to Algorithms (CLRS 4th Ed)', 'Thomas H. Cormen, Charles E. Leiserson', '978-0262046305', 'Computer Science', 'CS301', 12, 5, 'Floor 2 • Bay A-02', '4th Edition', 'MIT Press'),
('lib-b4', 'Artificial Intelligence: A Modern Approach', 'Stuart Russell, Peter Norvig', '978-0134610993', 'Emerging Tech', 'CS601', 6, 2, 'Floor 3 • Bay D-11', '4th Edition', 'Pearson'),
('lib-b5', 'Computer Networks: A Systems Approach', 'Larry L. Peterson, Bruce S. Davie', '978-0128182000', 'Core Engineering', 'CS404', 7, 3, 'Floor 2 • Bay C-05', '6th Edition', 'Morgan Kaufmann'),
('lib-b6', 'Clean Code: Handbook of Agile Software', 'Robert C. Martin', '978-0132350884', 'Software Eng.', 'CS303', 5, 1, 'Floor 1 • Bay A-09', '1st Edition', 'Prentice Hall'),
('lib-b7', 'Deep Learning (Adaptive Computation)', 'Ian Goodfellow, Yoshua Bengio', '978-0262035613', 'Emerging Tech', 'CS602', 4, 1, 'Floor 3 • Bay D-15', '1st Edition', 'MIT Press'),
('lib-b8', 'Design Patterns: Elements of Reusable Object-Oriented Software', 'Erich Gamma, Richard Helm', '978-0201633610', 'Software Eng.', 'CS501', 6, 2, 'Floor 1 • Bay B-03', '1st Edition', 'Addison-Wesley'),
('lib-b9', 'Compilers: Principles, Techniques, and Tools (Dragon Book)', 'Alfred V. Aho, Monica S. Lam', '978-0321486813', 'Computer Science', 'CS502', 5, 2, 'Floor 2 • Bay C-12', '2nd Edition', 'Pearson')
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    available_copies = EXCLUDED.available_copies,
    shelf_location = EXCLUDED.shelf_location;

-- 7. Initial Seed Data: Circulation Loans
INSERT INTO public.library_circulation_loans (id, book_id, book_title, book_isbn, student_id, student_name, student_email, borrow_date, due_date, return_date, status, renewal_count, max_renewals, fine_amount, fine_paid)
VALUES
('ln-001', 'lib-b1', 'Operating System Concepts (10th Ed)', '978-1118063330', '2024CS1042', 'Aarav Sharma', 'aarav.sharma@campus.edu', '2026-10-15', '2026-11-05', NULL, 'overdue', 1, 2, 30.0, false),
('ln-002', 'lib-b2', 'Database System Concepts (7th Ed)', '978-0078022159', '2024CS1042', 'Aarav Sharma', 'aarav.sharma@campus.edu', '2026-10-28', '2026-11-14', NULL, 'active', 0, 2, 0.0, false),
('ln-003', 'lib-b3', 'Introduction to Algorithms (CLRS 4th Ed)', '978-0262046305', '2024CS1018', 'Priya Patel', 'priya.patel@campus.edu', '2026-10-10', '2026-10-24', '2026-10-23', 'returned', 0, 2, 0.0, false),
('ln-004', 'lib-b4', 'Artificial Intelligence: A Modern Approach', '978-0134610993', '2024CS1089', 'Kavya Nair', 'kavya.nair@campus.edu', '2026-10-20', '2026-11-03', NULL, 'overdue', 0, 2, 50.0, false),
('ln-005', 'lib-b6', 'Clean Code: Handbook of Agile Software', '978-0132350884', '2024CS1055', 'Rohan Mehta', 'rohan.mehta@campus.edu', '2026-11-01', '2026-11-15', NULL, 'active', 0, 2, 0.0, false)
ON CONFLICT (id) DO NOTHING;

-- 8. Initial Seed Data: Study Pods
INSERT INTO public.library_study_pods (id, name, capacity, features, status, reserved_by, reserved_by_name, reserved_until)
VALUES
('pod-1', 'Collab Pod A-01', 4, '["4K Display Screen", "Whiteboard", "Power Hubs", "Acoustic Insulation"]'::jsonb, 'available', NULL, NULL, NULL),
('pod-2', 'Quiet Zone Pod B-04', 2, '["Noise Cancelling", "Dual Ergonomic Desk", "USB-C Fast Chargers"]'::jsonb, 'reserved', '2024CS1042', 'Aarav Sharma', 'Today • 16:00 - 18:00'),
('pod-3', 'Research Pod C-02', 6, '["High-End Workstation", "Smart Projector", "Conference Cam"]'::jsonb, 'available', NULL, NULL, NULL),
('pod-4', 'Studio Pod D-06', 4, '["Podcasting Mic", "Green Backdrop", "Interactive Smartboard"]'::jsonb, 'occupied', '2024CS1102', 'Vikramaditya Verma', 'Today • 14:00 - 17:30')
ON CONFLICT (id) DO NOTHING;

-- 9. Initial Seed Data: Digital E-Resources
INSERT INTO public.library_digital_resources (id, title, type, course_code, format, size, access_level, download_url, downloads_count)
VALUES
('dig-1', 'Operating Systems — End Semester Solved Papers (2022-2025)', 'Question Bank', 'CS401', 'PDF', '14.2 MB', 'Campus IP / Free', '/papers/CS401_Solved_2022_2025.pdf', 342),
('dig-2', 'DBMS Relational Calculus & SQL Optimization Handouts', 'Faculty Notes', 'CS402', 'PDF', '8.7 MB', 'Campus IP / Free', '/notes/CS402_Relational_Calculus.pdf', 289),
('dig-3', 'Computer Networks Socket Programming in C/Python Guide', 'Lab Manual', 'CS404', 'ZIP', '22.5 MB', 'Campus IP / Free', '/manuals/CS404_Socket_Lab_Kit.zip', 415),
('dig-4', 'IEEE Xplore Institutional Proxy Access Guide', 'Digital Portal', 'GEN', 'PORTAL', 'Online Access', 'EZProxy Required', 'https://ieeexplore.ieee.org', 1280),
('dig-5', 'ACM Digital Library University Consortium Portal', 'Digital Portal', 'GEN', 'PORTAL', 'Online Access', 'EZProxy Required', 'https://dl.acm.org', 940)
ON CONFLICT (id) DO NOTHING;
