# Project Progress — Online Job Portal

**Current Phase:** Phase 1 — Backend Foundation & Testing (Complete, pending live MySQL verification)  
**Last Updated:** 2026-12-18

---

## Phase 1 Summary

| Area | Status | Details |
| --- | --- | --- |
| Project & Maven Setup | Complete | Java 25, Spring Boot `3.5.16`, Maven build in `backend/pom.xml` |
| Environment Configuration | Complete | Externalized env vars in `application.yml`, test profile in `application-test.yml`, `.env.example`, `.gitignore` |
| Database Schema & Seed SQL | Complete | `database/schema.sql` (8 tables, PKs, FKs, unique constraints, enums, indexes, timestamps) & `database/seed.sql` |
| Entities, Enums & Repositories | Complete | 8 entities, 8 enums, 8 JPA repositories (including `JpaSpecificationExecutor`) |
| Security & JWT Authentication | Complete | Stateless JWT (`HS256`), BCrypt hashing, `SecurityConfig`, RBAC (`JOB_SEEKER`, `EMPLOYER`, `ADMIN`), custom 401/403 JSON handlers |
| Exception Handling & Validation | Complete | `GlobalExceptionHandler`, `ApiError`, 6 custom exceptions, `@StrongPassword`, `@ValidSalaryRange` |
| DTOs & Services | Complete | 12 request DTOs, 11 response DTOs, 10 service classes + `JobSpecification` |
| REST Controllers | Complete | All 10 REST controllers implemented (`92` main Java source files total) |
| Automated Testing (H2) | Complete | `15` test files (`33` JUnit 5, Mockito, `@DataJpaTest`, and `@SpringBootTest` + `MockMvc` tests) — all 33 passed |
| Packaging (`mvn clean verify`) | Complete | `BUILD SUCCESS`; generated executable JAR `backend/target/online-job-portal-backend-0.1.0-SNAPSHOT.jar` |
| Phase 1 Documentation | Complete | `README.md`, `PROJECT_ARCHITECTURE.md`, `PROJECT_PROGRESS.md`, `DEVELOPMENT_TODO.md`, `.env.example` |
| **Live MySQL Verification** | **Pending** | Local MySQL is running on `127.0.0.1:3306`, but `root@localhost` requires credentials (`ERROR 1045`). Schema execution and Hibernate `ddl-auto=validate` check against live MySQL remain pending credentials. |

---

## Automated Verification Snapshot

- Command: `mvn clean verify -o -Daether.syncContext.named.factory=noop`
- Tests run: **33**
- Passed: **33**
- Failures: **0**
- Errors: **0**
- Skipped: **0**
- Result: **BUILD SUCCESS**

---

## Next Phase Gate

Before starting Phase 2 (React Frontend):
1. Apply `database/schema.sql` (and optionally `database/seed.sql`) to local MySQL using valid credentials.
2. Start the backend with `.env` populated (`DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`) to confirm Hibernate `ddl-auto=validate` and live MySQL CRUD operations succeed.

---

## Phase 2 — React Frontend Development (Complete, pending Phase 3 Integration)

### Frontend Summary
- **Location:** `frontend/` (`91` source/config files excluding `node_modules/` and `dist/`)
- **Dependencies Installed:**
  - Production: `react` (`^19.0.0`), `react-dom` (`^19.0.0`), `react-router-dom` (`^7.1.5`), `axios` (`^1.7.9`), `bootstrap` (`^5.3.3`), `react-icons` (`^5.4.0`)
  - Development / Testing: `vite` (`^6.0.11`), `@vitejs/plugin-react` (`^4.3.4`), `vitest` (`^3.0.4`), `@testing-library/react` (`^16.2.0`), `@testing-library/jest-dom` (`^6.6.3`), `jsdom` (`^26.0.0`)
- **Folder Structure:** `frontend/public/`, `frontend/src/{assets,components,context,hooks,layouts,pages/{public,auth,job-seeker,employer,admin},routes,services,styles,test,utils}/`

### Pages Implemented
- **Public (`pages/public/`):** `HomePage`, `AboutUsPage`, `ContactUsPage`, `FindJobsPage`, `JobDetailsPage`, `NotFoundPage`
- **Authentication (`pages/auth/`):** `LoginPage`, `RegisterPage` (`JOB_SEEKER` & `EMPLOYER`), `ForgotPasswordPage`, `ResetPasswordPage`, `ChangePasswordPage`
- **Job Seeker (`pages/job-seeker/` + shared `FindJobsPage` / `JobDetailsPage` / `ChangePasswordPage`):** `JobSeekerDashboardPage`, `JobSeekerProfilePage`, `EditJobSeekerProfilePage`, `UploadResumePage`, `MyResumesPage`, `SavedJobsPage`, `MyApplicationsPage`, `ApplicationDetailsPage`
- **Employer (`pages/employer/` + shared `ChangePasswordPage`):** `EmployerDashboardPage`, `CompanyProfilePage`, `EditCompanyProfilePage`, `JobFormPage` (Post & Edit Job), `ManageJobsPage`, `EmployerJobDetailsPage`, `ViewApplicantsPage`, `ApplicantDetailsPage`
- **Admin (`pages/admin/`):** `AdminDashboardPage`, `ManageUsersPage` (All Users & Job Seekers), `ManageEmployersPage`, `ManageAdminJobsPage`, `ManageApplicationsAdminPage`, `ContactMessagesAdminPage`, `ReportsPage`

### Reusable Components & Layouts Implemented
- **Components (`src/components/`):** `Navbar`, `Footer`, `Sidebar`, `ProtectedRoute`, `JobCard`, `CompanyCard`, `SearchBar`, `FilterPanel`, `Pagination`, `DataTable`, `LoadingSpinner`, `ErrorMessage`, `EmptyState`, `ConfirmationModal`, `FormInput`, `FormSelect`, `StatusBadge`, `DashboardStatCard`, `Notification`
- **Layouts (`src/layouts/`):** `PublicLayout`, `DashboardLayout`, `JobSeekerLayout`, `EmployerLayout`, `AdminLayout`
- **Services (`src/services/`):** `api.js` (Axios + JWT/401 interceptors + `VITE_API_BASE_URL`), `authService`, `jobService`, `jobSeekerService`, `employerService`, `applicationService`, `savedJobService`, `resumeService`, `adminService`, `contactService`

### Phase 2 Verification Snapshot
- **Frontend Unit Tests (`npm test` / Vitest):** `2` test files (`validation.test.js`, `components.test.jsx`), **7 passed**, 0 failed
- **Production Build (`npm run build`):** `182 modules transformed`, built in `613ms` (`dist/` generated with 0 errors)

### Known Scope Notes & Pending Phase 3 Work
- **Backend Endpoints Not Exposed in Phase 1:** `Forgot Password`, `Reset Password`, `Change Password`, and global `Admin Manage Applications` list endpoints are not part of the Phase 1 backend API; those UI pages include full client-side validation and explicit informational notices rather than inventing endpoints or faking responses.
- **Phase 3 Pending:** Live end-to-end integration against the running Spring Boot + MySQL backend (CORS, live JWT flows, multipart resume uploads/downloads, and full browser walkthroughs).

---

## Phase 3 — Frontend + Backend Integration (Code Complete, Live MySQL Pending Credentials)

### Integration Updates Completed
- **Backend CORS & Security (`SecurityConfig.java`):** Added `Content-Disposition` to CORS `exposedHeaders` so cross-origin resume downloads preserve original filenames, added `X-Requested-With` to allowed headers, and updated `application-test.yml` with `http://localhost:5173`.
- **Authenticated Change Password API (`ChangePasswordRequest.java`, `AuthService.changePassword`, `AuthController`):** Implemented `PATCH /api/v1/auth/change-password` verifying current BCrypt hash and enforcing `@StrongPassword`.
- **Frontend Axios & Multipart Integration (`api.js`, `resumeService.js`, `authService.js`, `AuthContext.jsx`, `ChangePasswordPage.jsx`):**
  - Updated Axios request interceptor to omit manual `Content-Type` on `FormData` uploads so browsers attach multipart boundaries automatically.
  - Added centralized normalization for `400`, `401`, `403`, `404`, `409`, `413`, `500`, network errors, and `Blob` download errors.
  - Updated `AuthContext.refreshUser` to clear stored sessions on `401`/`403` without prematurely logging out on transient offline errors.
  - Wired `ChangePasswordPage.jsx` directly to `PATCH /api/v1/auth/change-password`.
  - Created `frontend/.env` pointing to `http://localhost:8080/api/v1`.

### Phase 3 Verification Snapshot
- **Backend (`mvn clean verify -o -Daether.syncContext.named.factory=noop`):** `93` main Java source files compiled, **33 tests run, 33 passed, 0 failed, 0 errors, 0 skipped**, `BUILD SUCCESS` (includes CORS preflight + `Content-Disposition` exposure test and `change-password` integration tests against H2).
- **Frontend (`npm test && npm run build`):** `3` test files (`validation.test.js`, `components.test.jsx`, `api.test.js`), **9 tests passed, 0 failed**; `vite build` transformed `182` modules cleanly (`603ms`).
- **Pending Live MySQL Execution:** Local MySQL (`127.0.0.1:3306`) returned `ERROR 1045` for passwordless `root@localhost`, and root `.env` does not exist yet. Schema initialization (`database/schema.sql`) and live browser E2E verification against MySQL remain pending local credentials.

---

## Phase 4 — Final Testing, Bug Fixing, Security Audit & Deployment Readiness (Completed)

### Audit, Bug Fixes & Optimizations Applied
- **N+1 Query Elimination:** Added `@EntityGraph` fetch plans on `JobRepository`, `JobApplicationRepository`, `SavedJobRepository`, and `EmployerProfileRepository` paginated queries.
- **Public Draft Visibility Fix:** Updated `JobService.getPublicJobById` to return `404` (`ResourceNotFoundException`) for `JobStatus.DRAFT` postings (verified with unit + integration tests).
- **Filename & Header Sanitization + Integrity Handling:** Sanitized uploaded resume filenames in `ResumeService` to strip directory prefixes/unsafe characters and mapped `DataIntegrityViolationException` to `409 Conflict` in `GlobalExceptionHandler`.
- **Frontend Click-Target & State Sync Fixes:** Added `position: relative;` on `.cb-card` in `theme.css` so `.stretched-link` stays scoped per card; synced `FindJobsPage` with URL `searchParams` changes and `ViewApplicantsPage` with `routeJobId` changes; added busy-state double-click guards on `ManageJobsPage`, `MyResumesPage`, and `SavedJobsPage`.
- **Frontend Bundle Optimization:** Enabled `React.lazy` + `Suspense` route code splitting in `AppRoutes.jsx`, reducing the main JS chunk from `523.08 kB` (with >500 kB warning) to `393.71 kB` (`123.25 kB` gzip) with zero build warnings.
- **Git & Deployment Hygiene:** Updated root `.gitignore` to explicitly ignore `node_modules/`, `frontend/node_modules/`, `dist/`, `frontend/dist/`, and `coverage/`.

### Final Verification Snapshot
- **Total Project Files:** `212` source/config/doc files (`93` backend main Java, `15` backend test Java, `93` frontend files, `2` SQL scripts, `9` root config/doc/metadata files, excluding `target/`, `node_modules/`, `dist/`, `.DS_Store`).
- **Backend (`mvn clean verify -o -Daether.syncContext.named.factory=noop`):** **33 tests run, 33 passed, 0 failed, 0 errors, 0 skipped — BUILD SUCCESS**.
- **Frontend (`npm test`):** **3 test files, 9 tests passed, 0 failed**.
- **Frontend Production Build (`npm run build`):** **183 modules transformed, 0 warnings, built in 621ms**.
- **Pending Live Verification:** Live MySQL (`127.0.0.1:3306`) and live browser E2E testing against MySQL remain pending local MySQL credentials; Forgot/Reset Password email delivery remains pending SMTP configuration.
