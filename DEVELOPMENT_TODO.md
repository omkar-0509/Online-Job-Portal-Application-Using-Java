# Development TODO — Online Job Portal

## Remaining Live MySQL & E2E Verification
- [ ] Configure root `.env` from `.env.example` with valid local MySQL credentials (`DB_USERNAME`, `DB_PASSWORD`) and a generated `JWT_SECRET` (`openssl rand -base64 32`)
- [ ] Execute `database/schema.sql` on local MySQL (`127.0.0.1:3306`) to initialize `online_job_portal`
- [ ] Optionally load `database/seed.sql` for local development accounts and sample listings
- [ ] Start backend (`mvn spring-boot:run`) and verify Hibernate `ddl-auto=validate` passes against live MySQL
- [ ] Run live browser E2E verification across Job Seeker, Employer, and Admin workflows (`http://localhost:5173` -> `http://localhost:8080/api/v1`)

---

## Phase 2 — React Frontend (Completed)
- [x] Initialize React + Vite frontend application under `frontend/`
- [x] Configure routing, Axios API client with JWT/401 interceptors, and `AuthContext` / `NotificationContext`
- [x] Build public pages: Home, Find Jobs, Job Details, About Us, Contact Us, 404
- [x] Build authentication pages: Job Seeker Registration, Employer Registration, Login, Forgot/Reset/Change Password
- [x] Build Job Seeker dashboard: Overview, Profile, Edit Profile, Upload/Manage Resumes, Browse Jobs, Saved Jobs, Applications & Tracking
- [x] Build Employer dashboard: Overview, Company Profile, Post/Edit/Manage Jobs, Applicants & Status Updates, Resume Download
- [x] Build Admin dashboard: Overview, Users, Job Seekers, Employers Verification, Jobs Moderation, Contact Replies, Reports & Statistics

---

## Phase 3 — Frontend-Backend Integration (Code Complete, Live MySQL Pending)
- [x] Configure and verify CORS (`http://localhost:5173` -> `http://localhost:8080`, `Authorization`, `Content-Disposition` exposed)
- [x] Integrate JWT auth, `PATCH /api/v1/auth/change-password`, role-based route guards, and session restoration via `/api/v1/auth/me`
- [x] Fix multipart `FormData` boundary handling and `Blob` error normalization for resume upload/download
- [x] Verify automated backend (`mvn clean verify`: 33/33 passed) and frontend (`npm test`: 9/9 passed, `npm run build` succeeded)

---

## Phase 4 — Final Audit, Optimization & Deployment Readiness (Completed)
- [x] Eliminate N+1 JPA queries with `@EntityGraph` on paginated repository queries
- [x] Prevent `DRAFT` job exposure on public `GET /api/v1/jobs/{jobId}`
- [x] Harden filename sanitization and map `DataIntegrityViolationException` to `409 Conflict`
- [x] Fix `.cb-card` stretched-link scoping, URL/route state syncing, and double-click button guards
- [x] Implement `React.lazy` + `Suspense` route code splitting (`< 400 kB` main chunk, 0 Vite warnings)
- [x] Update `.gitignore`, `README.md`, `PROJECT_ARCHITECTURE.md`, `PROJECT_PROGRESS.md`, and `.env.example`

---

## Optional Future Enhancements
- [ ] Add `password_reset_tokens` table + SMTP mail delivery (`spring-boot-starter-mail`) to enable `/api/v1/auth/forgot-password` and `/api/v1/auth/reset-password`
- [ ] Add global `GET /api/v1/admin/applications` endpoint if cross-employer application moderation is required by Admins
- [ ] Add production deployment manifests (Docker Compose, reverse proxy, HTTPS, CI pipeline)
