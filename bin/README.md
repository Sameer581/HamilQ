# HamilQ — AI-Powered Recruitment Platform

> **MCA Major Project | Capgemini Trainee | Java Spring Boot + Python AI Microservice**

HamilQ is an enterprise-grade recruitment platform where HR managers post jobs, candidates apply with resumes, and an AI/NLP engine automatically scores and ranks candidates using semantic similarity.

---

## Architecture

```
com.cg.hamilq/
├── config/              → SecurityConfig, AppConfig (RestTemplate), SwaggerConfig
├── security/            → JwtService, JwtAuthFilter, CustomUserDetailsService
├── web/controller/      → AuthController, JobController, ApplicationController, AdminController
├── dto/
│   ├── request/         → LoginRequest, RegisterRequest, JobPostRequest
│   └── response/        → AuthResponse, JobResponse, ApplicationResponse, ScoreResponse, ApiResponse<T>
├── service/             → AuthService, JobService, ApplicationService, ScoringService (interfaces)
│   └── impl/            → *ServiceImpl classes (business logic)
├── ai/                  → AiScoringClient, AiScoringRequest, AiScoringResult
├── repository/          → UserRepository, JobRepository, ApplicationRepository, ScoreRepository
├── entity/              → User, Job, Application, Score, Role (enum), ApplicationStatus (enum)
└── exception/           → GlobalExceptionHandler, ResourceNotFoundException,
                           DuplicateApplicationException, UnauthorizedActionException

scoring-service/         → Python FastAPI AI microservice
├── main.py              → FastAPI app, /score endpoint
├── scorer.py            → sentence-transformers + sklearn scoring logic
└── requirements.txt
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend Framework | Spring Boot 4.0.5 |
| Language | Java 17 |
| Security | Spring Security + JWT (JJWT 0.12.6) |
| ORM | Spring Data JPA + Hibernate |
| Database | PostgreSQL |
| API Docs | Springdoc OpenAPI (Swagger UI) |
| Validation | Jakarta Validation (@Valid) |
| AI Microservice | Python FastAPI + sentence-transformers |
| Testing | JUnit 5 + Mockito + MockMvc + @MockitoBean |

---

## Roles & Access

| Role | Permissions |
|---|---|
| `ROLE_ADMIN` | All operations + user management + analytics |
| `ROLE_HR` | Post/manage jobs, view & rank applicants, shortlist |
| `ROLE_CANDIDATE` | Browse jobs, apply with resume, view own applications |

---

## Quick Start

### 1. Prerequisites
- Java 17+
- Maven 3.8+
- PostgreSQL running on port 5432
- Python 3.10+ (for AI scoring service)

### 2. Database Setup
```sql
CREATE DATABASE hamilq_db;
```

### 3. Run the Java Spring Boot app
```bash
mvn spring-boot:run
```
App starts on: http://localhost:8080
Swagger UI: http://localhost:8080/swagger-ui.html

### 4. Run the Python AI Scoring Service
```bash
cd scoring-service
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
Scoring service health: http://localhost:8000/health
Scoring service docs: http://localhost:8000/docs

---

## API Walkthrough (Demo Flow)

### Step 1 — Register an HR user
```
POST /api/auth/register
{
  "fullName": "Priya HR",
  "email": "priya@cg.com",
  "password": "password123",
  "role": "ROLE_HR"
}
```

### Step 2 — Register a Candidate
```
POST /api/auth/register
{
  "fullName": "Rahul Dev",
  "email": "rahul@cg.com",
  "password": "password123",
  "role": "ROLE_CANDIDATE"
}
```

### Step 3 — Login (get JWT token)
```
POST /api/auth/login
{ "email": "priya@cg.com", "password": "password123" }
→ Copy token from response
```

### Step 4 — Post a Job (as HR)
```
POST /api/jobs
Authorization: Bearer <token>
{
  "title": "Java Backend Developer",
  "description": "Build scalable microservices using Spring Boot",
  "location": "Bangalore",
  "requiredSkills": "Java, Spring Boot, PostgreSQL, REST API"
}
```

### Step 5 — Apply for Job (as Candidate)
```
POST /api/applications/apply/{jobId}
Authorization: Bearer <candidate-token>
Form-data: resume = <pdf file>
```
→ AI scoring happens automatically on apply.

### Step 6 — View AI-Ranked Applicants (as HR)
```
GET /api/applications/job/{jobId}/ranked
Authorization: Bearer <hr-token>
→ Candidates sorted by AI match score (highest first)
```

### Step 7 — Auto-Shortlist Top 3
```
POST /api/applications/job/{jobId}/shortlist?topN=3
Authorization: Bearer <hr-token>
→ Top 3 candidates get SHORTLISTED status automatically
```

### Step 8 — Admin Analytics
```
GET /api/admin/analytics
Authorization: Bearer <admin-token>
→ totalUsers, totalJobs, activeJobs, totalApplications
```

---

## Running Tests
```bash
mvn test
```
Tests cover:
- `AuthControllerTest` — MockMvc + @MockitoBean (register, login, validation)
- `JobServiceTest` — Mockito unit tests (create, close, ownership checks)
- `ScoringServiceTest` — Mockito unit tests (AI scoring, fallback, re-score)
- `GlobalExceptionHandlerTest` — @WebMvcTest exception mapping (404, 403, 400)

---

## AI Scoring Logic

The Python scoring service (`scoring-service/`) uses:
1. **Semantic Similarity (60% weight)** — `sentence-transformers` (`all-MiniLM-L6-v2`) encodes both resume and job description, then computes cosine similarity
2. **Keyword Skill Match (40% weight)** — checks which required skills appear in the resume text

**Fallback:** If the Python service is unavailable, `AiScoringClient.java` falls back to a pure Java keyword-matching algorithm so the app never crashes.

---

## Project by
**MCA 4th Semester — Major Project**
Trainee, Capgemini India
