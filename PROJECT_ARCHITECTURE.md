# Project Architecture — Online Job Portal (Phase 1)

## 1. Backend Layered Architecture

The backend follows a clean, decoupled layered architecture under `com.jobportal`:

```text
HTTP Client
   │
   ▼
[ Security Filter Chain ]  (JwtAuthenticationFilter, RestAuthenticationEntryPoint, RestAccessDeniedHandler)
   │
   ▼
[ Controller Layer ]       (REST endpoints, @Valid DTO validation, @PreAuthorize, Pageable binding)
   │
   ▼
[ Service Layer ]          (Transactional business logic, ownership checks, DTO mapping)
   │
   ▼
[ Repository Layer ]       (Spring Data JPA repositories + JobSpecification dynamic queries)
   │
   ▼
[ Entity / Database ]      (JPA Entities + MySQL `online_job_portal`)
```

Cross-cutting layers:
- **`config/`**: Typed `@ConfigurationProperties` (`JwtProperties`, `FileStorageProperties`, `CorsProperties`), `AppConfig`, and `JpaAuditingConfig`.
- **`exception/`**: Centralized `GlobalExceptionHandler` translating validation, security, and domain exceptions into `ApiError` JSON payloads.
- **`validation/`**: Custom Bean Validation constraints (`@StrongPassword`, `@ValidSalaryRange`).

---

## 2. Package Structure

| Package | Responsibility | Key Classes |
| --- | --- | --- |
| `com.jobportal` | Application entry point | `OnlineJobPortalApplication` |
| `com.jobportal.config` | Externalized env config & JPA auditing | `AppConfig`, `JwtProperties`, `FileStorageProperties`, `CorsProperties`, `JpaAuditingConfig` |
| `com.jobportal.controller` | 10 REST controllers (`/api/v1/...`) | `AuthController`, `JobSeekerProfileController`, `EmployerProfileController`, `JobController`, `EmployerJobController`, `JobApplicationController`, `SavedJobController`, `ResumeController`, `ContactMessageController`, `AdminController` |
| `com.jobportal.dto.request` | Validated immutable request records | `JobSeekerRegisterRequest`, `EmployerRegisterRequest`, `LoginRequest`, `JobSeekerProfileUpdateRequest`, `EmployerProfileUpdateRequest`, `JobRequest`, `JobApplicationRequest`, `ApplicationStatusUpdateRequest`, `ContactMessageRequest`, `ContactMessageReplyRequest`, `UserStatusUpdateRequest`, `EmployerVerificationRequest` |
| `com.jobportal.dto.response` | Immutable response records & pagination wrapper | `AuthResponse`, `UserSummaryResponse`, `JobSeekerProfileResponse`, `EmployerProfileResponse`, `JobResponse`, `ResumeResponse`, `JobApplicationResponse`, `SavedJobResponse`, `ContactMessageResponse`, `AdminDashboardResponse`, `PagedResponse<T>` |
| `com.jobportal.entity` | JPA domain entities with audit timestamps | `User`, `JobSeekerProfile`, `EmployerProfile`, `Job`, `Resume`, `JobApplication`, `SavedJob`, `ContactMessage` |
| `com.jobportal.entity.enums` | Domain enums stored as strings | `UserRole`, `AccountStatus`, `JobType`, `WorkMode`, `ExperienceLevel`, `JobStatus`, `ApplicationStatus`, `ContactMessageStatus` |
| `com.jobportal.exception` | Domain exceptions & global advice | `ApiError`, `GlobalExceptionHandler`, `ResourceNotFoundException`, `BadRequestException`, `DuplicateResourceException`, `UnauthorizedException`, `ForbiddenException`, `FileStorageException` |
| `com.jobportal.repository` | Spring Data JPA repositories | `UserRepository`, `JobSeekerProfileRepository`, `EmployerProfileRepository`, `JobRepository`, `ResumeRepository`, `JobApplicationRepository`, `SavedJobRepository`, `ContactMessageRepository` |
| `com.jobportal.security` | Stateless JWT auth & RBAC | `SecurityConfig`, `JwtService`, `JwtAuthenticationFilter`, `CustomUserDetailsService`, `UserPrincipal`, `RestAuthenticationEntryPoint`, `RestAccessDeniedHandler` |
| `com.jobportal.service` | Business rules & specifications | `AuthService`, `JobSeekerProfileService`, `EmployerProfileService`, `JobService`, `JobSpecification`, `ResumeService`, `JobApplicationService`, `SavedJobService`, `ContactMessageService`, `AdminService` |
| `com.jobportal.validation` | Custom Bean Validation validators | `StrongPassword`, `StrongPasswordValidator`, `ValidSalaryRange`, `SalaryRangeValidator` |

---

## 3. Entity Relationships & Database Design

Database: `online_job_portal` (`utf8mb4` / `InnoDB`, defined in [database/schema.sql](file:///Users/omkarshewale/Desktop/Projects/Online%20Job%20Portal/database/schema.sql)).

### Relationship Overview
- **`users` 1 — 0..1 `job_seeker_profiles`** (`job_seeker_profiles.user_id` unique FK -> `users.id`, `ON DELETE CASCADE`)
- **`users` 1 — 0..1 `employer_profiles`** (`employer_profiles.user_id` unique FK -> `users.id`, `ON DELETE CASCADE`)
- **`employer_profiles` 1 — N `jobs`** (`jobs.employer_id` FK -> `employer_profiles.id`, `ON DELETE CASCADE`)
- **`job_seeker_profiles` 1 — N `resumes`** (`resumes.job_seeker_id` FK -> `job_seeker_profiles.id`, `ON DELETE CASCADE`)
- **`jobs` 1 — N `job_applications`** (`job_applications.job_id` FK -> `jobs.id`, `ON DELETE CASCADE`)
- **`job_seeker_profiles` 1 — N `job_applications`** (`job_applications.job_seeker_id` FK -> `job_seeker_profiles.id`, `ON DELETE CASCADE`)
- **`resumes` 0..1 — N `job_applications`** (`job_applications.resume_id` FK -> `resumes.id`, `ON DELETE SET NULL`)
- **`jobs` 1 — N `saved_jobs` N — 1 `job_seeker_profiles`** (`saved_jobs.job_id` & `saved_jobs.job_seeker_id`, `ON DELETE CASCADE`)
- **`users` 0..1 — N `contact_messages`** (`contact_messages.user_id` FK -> `users.id`, `ON DELETE SET NULL`)

### Key Constraints & Auditing
- **Unique Constraints**:
  - `uk_users_email` on `users(email)`
  - `uk_job_seeker_user` on `job_seeker_profiles(user_id)`
  - `uk_employer_user` on `employer_profiles(user_id)`
  - `uk_resumes_stored_file_name` on `resumes(stored_file_name)`
  - `uk_job_applications_job_seeker` on `job_applications(job_id, job_seeker_id)` (prevents duplicate applications)
  - `uk_saved_jobs_job_seeker` on `saved_jobs(job_id, job_seeker_id)` (prevents duplicate saves)
- **Timestamps**: Managed via Spring Data JPA `@EntityListeners(AuditingEntityListener.class)` (`@CreatedDate`, `@LastModifiedDate`) and mirrored with `DATETIME(6)` `DEFAULT CURRENT_TIMESTAMP(6)` / `ON UPDATE CURRENT_TIMESTAMP(6)` in `schema.sql`.
- **Indexes**: Placed on foreign keys, `jobs.status`, `jobs.category`, `jobs.location`, `jobs.job_type`, `jobs.work_mode`, `jobs.experience_level`, `jobs.created_at`, `users.role`, `users.status`, `employer_profiles.verified`, and `contact_messages.status`.

---

## 4. Authentication & JWT Security Flow

### Registration & Login Flow
1. **Registration** (`POST /api/v1/auth/register/job-seeker` or `/employer`):
   - Validates input DTO (`@Email`, `@StrongPassword`, required fields).
   - Checks `userRepository.existsByEmailIgnoreCase` (returns `409 Conflict` if duplicate).
   - Hashes password with `BCryptPasswordEncoder`, persists `User` (`ACTIVE`) and creates the corresponding `JobSeekerProfile` or unverified `EmployerProfile`.
   - Signs and returns an HS256 JWT (`AuthResponse`).
2. **Login** (`POST /api/v1/auth/login`):
   - Delegates to `AuthenticationManager` (`DaoAuthenticationProvider` + `CustomUserDetailsService` + `BCryptPasswordEncoder`).
   - Checks `UserPrincipal.isEnabled()` (`ACTIVE`) and `isAccountNonLocked()` (`!= SUSPENDED`).
   - Issues an HS256 JWT containing `sub` (email), `userId`, `role`, `iat`, and `exp`.

### Request Authorization Flow (`JwtAuthenticationFilter`)
1. Reads `Authorization: Bearer <token>` header. If missing or malformed, passes through unauthenticated.
2. Extracts username via `JwtService`, loads `UserPrincipal` via `CustomUserDetailsService`, and verifies signature, expiration, and account status (`ACTIVE` and non-locked).
3. Sets `UsernamePasswordAuthenticationToken` in `SecurityContextHolder`.
4. `SecurityConfig` enforces route rules:
   - Public: `POST /api/v1/auth/register/**`, `POST /api/v1/auth/login`, `POST /api/v1/contact`, `GET /api/v1/jobs/**`, `GET /api/v1/employers/**`, `GET /actuator/health`.
   - `ROLE_JOB_SEEKER`: `/api/v1/job-seeker/**`, `/api/v1/applications/**`, `/api/v1/saved-jobs/**`, `/api/v1/resumes/**`.
   - `ROLE_EMPLOYER`: `/api/v1/employer/**`.
   - `ROLE_ADMIN`: `/api/v1/admin/**`.
   - All other endpoints (including `GET /api/v1/auth/me`) require authentication.
5. Unauthenticated requests receive `401 Unauthorized` (`RestAuthenticationEntryPoint`), and unauthorized role access receives `403 Forbidden` (`RestAccessDeniedHandler`) in uniform `ApiError` JSON format.

---

## 5. REST API Architecture Principles

- **DTO Isolation:** Entities are never serialized directly by controllers; all inputs/outputs use immutable Java records in `dto.request` and `dto.response`.
- **Dynamic Filtering & Pagination:** `JobService` uses `JobSpecification` (`JpaSpecificationExecutor`) for composable open-job search criteria combined with Spring `Pageable` wrapped in `PagedResponse<T>`.
- **N+1 Query Prevention:** `JobRepository`, `JobApplicationRepository`, `SavedJobRepository`, and `EmployerProfileRepository` declare `@EntityGraph` fetch plans on paginated queries so `open-in-view: false` operates without extra lazy round-trips.
- **Ownership Verification:** Employers can only modify/delete jobs and view/update/download applications belonging to their own `EmployerProfile`; job seekers can only access/modify their own profiles, resumes, saved jobs, and applications. Public `GET /api/v1/jobs/{jobId}` excludes `DRAFT` listings.
- **Exception Uniformity:** `GlobalExceptionHandler` handles validation errors, malformed payloads, upload size limits, data integrity conflicts, authentication/access errors, and domain exceptions cleanly.

---

## 6. Frontend Architecture (`frontend/src/`)

- **Routing & Code Splitting (`routes/AppRoutes.jsx`):** Uses React Router v7 with `React.lazy` + `Suspense` route-level splitting across public, auth, `JOB_SEEKER`, `EMPLOYER`, and `ADMIN` routes, guarded by `ProtectedRoute`.
- **State Management (`context/`):** `AuthContext` restores sessions via `GET /api/v1/auth/me` and clears tokens on `401`/`403`; `NotificationContext` renders dismissible toast feedback.
- **Service Layer (`services/`):** Centralized Axios client (`api.js`) injects Bearer tokens, removes `Content-Type` on `FormData` uploads, and normalizes error payloads (`400/401/403/404/409/413/500`, network, `Blob`).
- **UI & Layouts (`components/`, `layouts/`, `styles/theme.css`):** Responsive Bootstrap 5 + custom CSS theme with mobile-collapsible sidebars and reusable `DataTable`, `FilterPanel`, `JobCard`, `Pagination`, `ConfirmationModal`, `FormInput`, `FormSelect`, and `StatusBadge`.

---

## 7. Deployment Architecture

- **Backend:** Self-contained Spring Boot JAR (`java -jar`) configured solely via environment variables (`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `RESUME_UPLOAD_DIR`, `CORS_ALLOWED_ORIGINS`).
- **Frontend:** Static Vite production bundle (`frontend/dist/`) configured at build time via `VITE_API_BASE_URL` and served behind an SPA fallback rule (`try_files $uri $uri/ /index.html;`).
