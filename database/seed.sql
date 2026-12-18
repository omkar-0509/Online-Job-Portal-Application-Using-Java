-- Online Job Portal - Development Sample Seed Data
-- Note: Replace or remove sample accounts before deploying to production.
-- Sample BCrypt hash below is for development testing only (e.g., generated via BCryptPasswordEncoder).

USE online_job_portal;

-- Sample Users (ADMIN, EMPLOYER, JOB_SEEKER)
INSERT INTO users (id, email, password_hash, full_name, phone, role, status)
VALUES
    (1, 'admin@jobportal.local', '$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5R4kW2Q3d5F6g7H8i9J0k1L2m3N4O', 'Portal Administrator', '+1-555-0100', 'ADMIN', 'ACTIVE'),
    (2, 'hiring@acmetech.local', '$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5R4kW2Q3d5F6g7H8i9J0k1L2m3N4O', 'Elena Vance', '+1-555-0101', 'EMPLOYER', 'ACTIVE'),
    (3, 'talent@cloudnova.local', '$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5R4kW2Q3d5F6g7H8i9J0k1L2m3N4O', 'Marcus Chen', '+1-555-0102', 'EMPLOYER', 'ACTIVE'),
    (4, 'alex.rivera@example.local', '$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5R4kW2Q3d5F6g7H8i9J0k1L2m3N4O', 'Alex Rivera', '+1-555-0201', 'JOB_SEEKER', 'ACTIVE'),
    (5, 'priya.sharma@example.local', '$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5R4kW2Q3d5F6g7H8i9J0k1L2m3N4O', 'Priya Sharma', '+1-555-0202', 'JOB_SEEKER', 'ACTIVE');

-- Employer Profiles
INSERT INTO employer_profiles (id, user_id, company_name, industry, company_size, website, location, description, founded_year, verified)
VALUES
    (1, 2, 'Acme Tech Solutions', 'Software & Cloud', '201-500', 'https://acmetech.example.com', 'San Francisco, CA', 'Building reliable distributed enterprise platforms.', 2018, TRUE),
    (2, 3, 'CloudNova Labs', 'Artificial Intelligence', '51-200', 'https://cloudnova.example.com', 'Austin, TX', 'Applied ML tooling and developer productivity products.', 2021, TRUE);

-- Job Seeker Profiles
INSERT INTO job_seeker_profiles (id, user_id, headline, bio, location, skills, experience_years, education, current_title, expected_salary, open_to_work)
VALUES
    (1, 4, 'Senior Java & Spring Boot Engineer', 'Backend engineer focused on resilient microservices and MySQL optimization.', 'Remote, US', 'Java,Spring Boot,MySQL,Docker,Kubernetes', 5, 'B.S. Computer Science', 'Backend Software Engineer', 145000.00, TRUE),
    (2, 5, 'Full Stack Developer', 'Passionate about REST APIs, clean architecture, and modern web applications.', 'Austin, TX', 'Java,Spring Boot,React,TypeScript,SQL', 3, 'M.S. Software Engineering', 'Software Engineer', 120000.00, TRUE);

-- Sample Jobs
INSERT INTO jobs (id, employer_id, title, description, requirements, responsibilities, category, location, job_type, work_mode, experience_level, min_salary, max_salary, salary_currency, skills_required, openings_count, application_deadline, status)
VALUES
    (1, 1, 'Senior Java Backend Engineer',
     'Design and scale core backend services powering enterprise hiring workflows.',
     '5+ years with Java and Spring Boot, strong MySQL schema design, REST API security.',
     'Architect microservices, mentor engineers, maintain high test coverage.',
     'Software Engineering', 'San Francisco, CA', 'FULL_TIME', 'HYBRID', 'SENIOR',
     140000.00, 175000.00, 'USD', 'Java,Spring Boot,MySQL,JWT,JUnit', 2, '2027-03-31', 'OPEN'),
    (2, 1, 'DevOps Platform Engineer',
     'Automate CI/CD pipelines and manage container orchestration across cloud environments.',
     'Experience with Docker, Kubernetes, Terraform, and observability tools.',
     'Own deployment pipelines, reliability metrics, and database backups.',
     'DevOps & Infrastructure', 'Remote, US', 'FULL_TIME', 'REMOTE', 'MID',
     125000.00, 155000.00, 'USD', 'Docker,Kubernetes,Terraform,Linux', 1, '2027-04-15', 'OPEN'),
    (3, 2, 'Backend Software Engineer (Spring Boot)',
     'Build scalable APIs for developer analytics and intelligent search.',
     '2+ years Java/Spring Boot, relational databases, clean code practices.',
     'Implement REST endpoints, optimize SQL queries, write automated unit/integration tests.',
     'Software Engineering', 'Austin, TX', 'FULL_TIME', 'ONSITE', 'MID',
     115000.00, 140000.00, 'USD', 'Java,Spring Boot,MySQL,REST', 3, '2027-05-01', 'OPEN');

-- Sample Resumes
INSERT INTO resumes (id, job_seeker_id, title, file_name, stored_file_name, file_path, content_type, file_size, is_primary)
VALUES
    (1, 1, 'Alex Rivera - Backend Resume 2026', 'alex_rivera_resume.pdf', 'seed-alex-rivera-resume.pdf', './uploads/resumes/seed-alex-rivera-resume.pdf', 'application/pdf', 245760, TRUE),
    (2, 2, 'Priya Sharma - Full Stack Resume', 'priya_sharma_resume.pdf', 'seed-priya-sharma-resume.pdf', './uploads/resumes/seed-priya-sharma-resume.pdf', 'application/pdf', 198400, TRUE);

-- Sample Job Applications
INSERT INTO job_applications (id, job_id, job_seeker_id, resume_id, cover_letter, status)
VALUES
    (1, 1, 1, 1, 'Excited to bring 5 years of Java and Spring Boot experience to Acme Tech Solutions.', 'SHORTLISTED'),
    (2, 3, 2, 2, 'Looking forward to contributing to CloudNova Labs backend platform in Austin.', 'APPLIED');

-- Sample Saved Jobs
INSERT INTO saved_jobs (id, job_id, job_seeker_id)
VALUES
    (1, 2, 1),
    (2, 1, 2);

-- Sample Contact Messages
INSERT INTO contact_messages (id, user_id, name, email, subject, message, status)
VALUES
    (1, 4, 'Alex Rivera', 'alex.rivera@example.local', 'Profile verification question', 'How long does employer verification typically take?', 'NEW');
