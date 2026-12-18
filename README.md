# Online Job Portal

Full-stack **Online Job Portal** built with **Java 25**, **Spring Boot 3.5.16**, **Spring Security (JWT)**, **Spring Data JPA**, **MySQL**, and a **React + Vite + Bootstrap 5** frontend.

> **Project Status:** Phase 1 (Backend), Phase 2 (React Frontend), and Phase 3 (Frontend-Backend Integration, CORS, JWT, Change Password, and Automated Test Suites) are complete. Live MySQL database initialization and browser E2E execution against live MySQL remain pending local MySQL credentials (`DB_USERNAME` / `DB_PASSWORD`).

---

## Features

- **Role-Based Authentication & Security**
  - Separate registration flows for **Job Seekers** and **Employers**
  - Secure login with **BCrypt** password hashing and **HMAC-SHA256 JWT** tokens
  - Role-based authorization (`JOB_SEEKER`, `EMPLOYER`, `ADMIN`)
  - Account status enforcement (`ACTIVE`, `INACTIVE`, `SUSPENDED`)
- **Job Seeker Capabilities**
  - Manage personal profile (`headline`, `bio`, `skills`, `experienceYears`, `expectedSalary`, links, `openToWork`)
  - Upload, list, download, delete, and set primary resumes (`PDF`, `DOC`, `DOCX`)
  - Search and filter open jobs with pagination and sorting
  - Apply to open jobs (with duplicate-application prevention and resume attachment), view applications, and withdraw applications
  - Save and unsave jobs
- **Employer Capabilities**
  - Manage company profile (`companyName`, `industry`, `companySize`, `website`, `location`, `description`, `foundedYear`)
  - Create, update, delete, and list own job postings (with ownership enforcement)
  - Review job applicants, filter by application status, update status + employer notes, and download applicant resumes
- **Public & Admin Capabilities**
  - Public job search/filtering (`keyword`, `location`, `category`, `jobType`, `workMode`, `experienceLevel`, `minSalary`, `maxSalary`)
  - Public verified employer directory & company profiles
  - Public contact message submission (`POST /api/v1/contact`)
  - Admin dashboard summary, user status management, employer verification, job moderation, and contact message replies
- **Validation & Error Handling**
  - Jakarta Bean Validation + custom validators (`@StrongPassword`, `@ValidSalaryRange`)
  - Structured `ApiError` JSON responses via `GlobalExceptionHandler`

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| Language | Java 25 |
| Framework | Spring Boot 3.5.16 |
| Web / Validation | Spring Web, Spring Boot Starter Validation |
| Security | Spring Security, JJWT 0.12.7 (`HS256`), BCrypt |
| Data / ORM | Spring Data JPA, Hibernate 6 |
| Database (Runtime) | MySQL (`mysql-connector-j`) |
| Database (Tests) | H2 (`MODE=MySQL`) |
| Monitoring | Spring Boot Actuator (`/actuator/health`) |
| Build & Testing | Maven, JUnit 5, Mockito, Spring Boot Test, MockMvc |

---

## Project Structure

```text
Online Job Portal/
├── .env.example
├── .gitignore
├── README.md
├── PROJECT_ARCHITECTURE.md
├── PROJECT_PROGRESS.md
├── DEVELOPMENT_TODO.md
├── database/
│   ├── schema.sql
│   └── seed.sql
└── backend/
    ├── pom.xml
    └── src/
        ├── main/
        │   ├── java/com/jobportal/
        │   │   ├── OnlineJobPortalApplication.java
        │   │   ├── config/
        │   │   ├── controller/
        │   │   ├── dto/
        │   │   │   ├── request/
        │   │   │   └── response/
        │   │   ├── entity/
        │   │   │   └── enums/
        │   │   ├── exception/
        │   │   ├── repository/
        │   │   ├── security/
        │   │   ├── service/
        │   │   └── validation/
        │   └── resources/
        │       └── application.yml
        └── test/
            ├── java/com/jobportal/
            │   ├── controller/
            │   ├── repository/
            │   ├── security/
            │   └── service/
            └── resources/
                └── application-test.yml
```

---

## Database Setup (MySQL)

1. Ensure MySQL 8+ is running locally on port `3306` (or update `DB_URL`).
2. Create the database and tables using `database/schema.sql`:
   ```bash
   mysql -u <your_mysql_username> -p < database/schema.sql
   ```
3. *(Optional, development only)* Load sample seed data:
   ```bash
   mysql -u <your_mysql_username> -p < database/seed.sql
   ```
   > **Note:** `database/seed.sql` contains sample development records only. Never deploy sample accounts to production.

---

## Environment Variables Setup

1. Copy `.env.example` to `.env` (`.env` is excluded from Git via `.gitignore`):
   ```bash
   cp .env.example .env
   ```
2. Generate a 256-bit Base64 JWT secret:
   ```bash
   openssl rand -base64 32
   ```
3. Configure all required variables in your shell or `.env`:

| Variable | Description | Default / Example |
| --- | --- | --- |
| `SERVER_PORT` | HTTP server port | `8080` |
| `DB_URL` | MySQL JDBC URL | `jdbc:mysql://localhost:3306/online_job_portal?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC` |
| `DB_USERNAME` | MySQL username (required) | `your_mysql_username` |
| `DB_PASSWORD` | MySQL password (required) | `your_mysql_password` |
| `JPA_DDL_AUTO` | Hibernate DDL mode | `validate` |
| `JPA_SHOW_SQL` | Log SQL queries | `false` |
| `JWT_SECRET` | Base64 or >=32-byte HS256 signing key (required) | *(generated via `openssl rand -base64 32`)* |
| `JWT_EXPIRATION_MS` | Token lifetime in milliseconds | `86400000` (24 hours) |
| `RESUME_UPLOAD_DIR` | Local directory for uploaded resumes | `./uploads/resumes` |
| `MAX_FILE_SIZE` | Max single upload file size | `5MB` |
| `MAX_REQUEST_SIZE` | Max multipart request size | `10MB` |
| `CORS_ALLOWED_ORIGINS` | Comma-separated allowed origins | `http://localhost:3000,http://localhost:5173` |
| `LOG_LEVEL` | Application log level (`com.jobportal`) | `INFO` |

---

## Backend Installation & Run Commands

### Build & Package

```bash
cd backend
mvn clean package -DskipTests
```

### Run the Backend

Export the environment variables (for example from `.env`), then start Spring Boot:

```bash
cd backend
set -a && source ../.env && set +a
mvn spring-boot:run
```

Or run the packaged executable JAR:

```bash
set -a && source .env && set +a
java -jar backend/target/online-job-portal-backend-0.1.0-SNAPSHOT.jar
```

Health check endpoint:

```bash
curl http://localhost:8080/actuator/health
```

---

## API Endpoint Documentation

All REST API endpoints are prefixed with `/api/v1`. Protected endpoints require `Authorization: Bearer <accessToken>`.

### Authentication (`/api/v1/auth`)
| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register/job-seeker` | Public | Register a job seeker (`201 Created`) |
| `POST` | `/api/v1/auth/register/employer` | Public | Register an employer (`201 Created`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and receive JWT (`200 OK`) |
| `GET` | `/api/v1/auth/me` | Authenticated | Get current authenticated user summary (`200 OK`) |
| `PATCH` | `/api/v1/auth/change-password` | Authenticated | Verify current password and update to a new strong password (`204 No Content`) |

### Public Jobs, Employers & Contact
| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/jobs` | Public | Search & filter open jobs (`keyword`, `location`, `category`, `jobType`, `workMode`, `experienceLevel`, `minSalary`, `maxSalary`, `page`, `size`, `sort`) |
| `GET` | `/api/v1/jobs/{jobId}` | Public | Get job details by ID |
| `GET` | `/api/v1/employers` | Public | List verified employers (paginated) |
| `GET` | `/api/v1/employers/{employerId}` | Public | Get public employer profile |
| `POST` | `/api/v1/contact` | Public (links `userId` if authenticated) | Submit a contact message (`201 Created`) |

### Job Seeker Endpoints (`ROLE_JOB_SEEKER`)
| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/v1/job-seeker/profile` | Get own job seeker profile |
| `PUT` | `/api/v1/job-seeker/profile` | Update own job seeker profile |
| `POST` | `/api/v1/resumes` | Upload resume (`multipart/form-data`: `file`, optional `title`, optional `primary`) |
| `GET` | `/api/v1/resumes` | List own resumes |
| `PATCH` | `/api/v1/resumes/{resumeId}/primary` | Set a resume as primary |
| `GET` | `/api/v1/resumes/{resumeId}/download` | Download own resume file |
| `DELETE` | `/api/v1/resumes/{resumeId}` | Delete own resume |
| `POST` | `/api/v1/applications` | Apply to an open job (`201 Created`) |
| `GET` | `/api/v1/applications` | List own job applications (paginated) |
| `PATCH` | `/api/v1/applications/{applicationId}/withdraw` | Withdraw own application |
| `POST` | `/api/v1/saved-jobs/{jobId}` | Save a job (`201 Created`) |
| `GET` | `/api/v1/saved-jobs` | List saved jobs (paginated) |
| `DELETE` | `/api/v1/saved-jobs/{jobId}` | Unsave a job (`204 No Content`) |

### Employer Endpoints (`ROLE_EMPLOYER`)
| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/v1/employer/profile` | Get own employer profile |
| `PUT` | `/api/v1/employer/profile` | Update own employer profile |
| `POST` | `/api/v1/employer/jobs` | Create a job posting (`201 Created`) |
| `GET` | `/api/v1/employer/jobs` | List own job postings (paginated) |
| `GET` | `/api/v1/employer/jobs/{jobId}` | Get own job posting details |
| `PUT` | `/api/v1/employer/jobs/{jobId}` | Update own job posting |
| `DELETE` | `/api/v1/employer/jobs/{jobId}` | Delete own job posting (`204 No Content`) |
| `GET` | `/api/v1/employer/jobs/{jobId}/applications` | List applications for own job (optional `status` filter) |
| `PATCH` | `/api/v1/employer/applications/{applicationId}/status` | Update application status and notes |
| `GET` | `/api/v1/employer/applications/{applicationId}/resume/download` | Download applicant resume for own job |

### Admin Endpoints (`ROLE_ADMIN`)
| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/v1/admin/dashboard` | Get platform aggregate metrics |
| `GET` | `/api/v1/admin/users` | List users (optional `role` filter, paginated) |
| `PATCH` | `/api/v1/admin/users/{userId}/status` | Update user account status (`ACTIVE`, `INACTIVE`, `SUSPENDED`) |
| `GET` | `/api/v1/admin/employers` | List employers (optional `verified` filter, paginated) |
| `PATCH` | `/api/v1/admin/employers/{employerId}/verify` | Verify or unverify an employer profile |
| `GET` | `/api/v1/admin/jobs` | List all jobs (optional `status` filter, paginated) |
| `PATCH` | `/api/v1/admin/jobs/{jobId}/status` | Update job status (`status` query param) |
| `GET` | `/api/v1/admin/contact-messages` | List contact messages (optional `status` filter, paginated) |
| `PATCH` | `/api/v1/admin/contact-messages/{messageId}/reply` | Update contact message status and admin reply |

---

## Frontend Setup, Run & Integration Architecture

### Frontend Environment Variables (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env`:

```bash
cd frontend
cp .env.example .env
```

`frontend/.env.example`:

```dotenv
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

### Run & Build Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

Production build:

```bash
cd frontend
npm run build
```

### Frontend-Backend Integration & CORS

- **Axios Client (`frontend/src/services/api.js`):** Attaches `Authorization: Bearer <token>` on every request, automatically strips `Content-Type` for `FormData` multipart resume uploads so the browser sets the multipart boundary, clears invalid/expired sessions on `401`, and normalizes `400/401/403/404/409/413/500`, network, and `Blob` error responses.
- **CORS (`SecurityConfig.java`):** Permits `CORS_ALLOWED_ORIGINS` (default `http://localhost:3000,http://localhost:5173`), methods `GET, POST, PUT, PATCH, DELETE, OPTIONS`, headers `Authorization, Content-Type, Accept, X-Requested-With`, and exposes `Content-Disposition` so cross-origin resume downloads preserve filenames.
- **Remaining Limitations:** `Forgot Password` and `Reset Password` backend endpoints are intentionally omitted until an email/SMTP provider and expiring reset-token persistence table are added.

---

## Testing Commands

### Backend Tests (H2 in MySQL mode)

```bash
cd backend
mvn test
```

Full clean build, test run, and packaging verification:

```bash
cd backend
mvn clean verify
```

(Offline mode when dependencies are already cached: `mvn clean verify -o -Daether.syncContext.named.factory=noop`.)

### Frontend Tests (Vitest + React Testing Library)

```bash
cd frontend
npm test
```

---

## Sample API Workflow

```bash
# 1. Register an Employer
curl -X POST http://localhost:8080/api/v1/auth/register/employer \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Elena Vance",
    "email": "hiring@acmetech.example",
    "password": "StrongPassword1",
    "companyName": "Acme Tech",
    "industry": "Software",
    "location": "San Francisco, CA"
  }'

# 2. Post a Job (using employer JWT)
curl -X POST http://localhost:8080/api/v1/employer/jobs \
  -H "Authorization: Bearer <EMPLOYER_JWT>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Java Backend Engineer",
    "description": "Build Spring Boot microservices.",
    "category": "Software Engineering",
    "location": "Remote",
    "jobType": "FULL_TIME",
    "workMode": "REMOTE",
    "experienceLevel": "MID",
    "minSalary": 110000,
    "maxSalary": 145000
  }'

# 3. Search Open Jobs (public)
curl "http://localhost:8080/api/v1/jobs?keyword=Java&workMode=REMOTE"

# 4. Register a Job Seeker & Apply
curl -X POST http://localhost:8080/api/v1/auth/register/job-seeker \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Alex Rivera",
    "email": "alex@example.com",
    "password": "StrongPassword1",
    "headline": "Backend Engineer",
    "location": "Remote"
  }'

curl -X POST http://localhost:8080/api/v1/applications \
  -H "Authorization: Bearer <JOB_SEEKER_JWT>" \
  -H "Content-Type: application/json" \
  -d '{"jobId": 1, "coverLetter": "Excited to contribute to Acme Tech."}'
```

---

## Security Information

- **Password Storage:** Passwords are hashed using `BCryptPasswordEncoder` and validated with `@StrongPassword` (minimum 8 characters with uppercase, lowercase, and digit).
- **Stateless JWT Auth:** Sessions are `STATELESS`. `JwtService` validates that `JWT_SECRET` is configured and at least 256 bits (32 bytes); blank or weak secrets fail startup immediately.
- **No Hardcoded Secrets:** Database credentials and `JWT_SECRET` are injected strictly via environment variables. `.env` is ignored by `.gitignore`.
- **Ownership & Authorization:** URL-level rules in `SecurityConfig` and method-level `@PreAuthorize` annotations enforce role boundaries, while service methods verify record ownership (`findOwnedJob`, resume ownership, application ownership). Public `GET /api/v1/jobs/{jobId}` also hides `DRAFT` postings.
- **Upload Safety:** `ResumeService` restricts uploads to `pdf`, `doc`, and `docx` MIME types/extensions, strips directory prefixes/unsafe header characters from filenames, generates UUID stored filenames, and normalizes paths to prevent directory traversal.

---

## Deployment Readiness & Production Checklist

### Backend Production Deployment
1. Provision a MySQL 8+ instance and run `database/schema.sql` (`online_job_portal`).
2. Set production environment variables (`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `JPA_DDL_AUTO=validate`, `RESUME_UPLOAD_DIR`, `CORS_ALLOWED_ORIGINS` set to your production frontend origin).
3. Build the executable JAR (`cd backend && mvn clean package`) and run `java -jar backend/target/online-job-portal-backend-0.1.0-SNAPSHOT.jar`.
4. Place the service behind TLS/HTTPS (reverse proxy such as Nginx or cloud load balancer) and monitor `/actuator/health`.

### Frontend Production Deployment
1. Set `VITE_API_BASE_URL` in your production build environment to the HTTPS backend `/api/v1` URL.
2. Build static assets (`cd frontend && npm run build`) and serve `frontend/dist/`.
3. Configure SPA fallback routing on your web server so nested React Router paths (e.g., `/job-seeker/dashboard`, `/jobs/1`) resolve to `/index.html`:
   ```nginx
   location / {
     try_files $uri $uri/ /index.html;
   }
   ```

---

## Known Limitations
- **Live MySQL & Browser E2E:** Automated backend (`33/33`) and frontend (`9/9`) suites passed against H2/jsdom; live MySQL startup and browser E2E walkthroughs remain pending local MySQL credentials.
- **Forgot / Reset Password Emails:** UI forms validate inputs locally; backend password-reset token persistence and email delivery remain disabled until an SMTP provider (`spring-boot-starter-mail`) and `password_reset_tokens` table are configured.

---

## Project Completion Status
All four phases (Phase 1 Backend, Phase 2 React Frontend, Phase 3 Full-Stack Integration, and Phase 4 Audit, Optimization & Deployment Preparation) are code-complete, verified via automated tests (`33` backend + `9` frontend) and production builds (`mvn clean verify` + `vite build`).
