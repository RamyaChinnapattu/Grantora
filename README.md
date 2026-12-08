# Grantora — Government Subsidy & Grant Disbursement Tracking System

Grantora is a full-stack web application for managing government subsidy and grant schemes, beneficiary profiles, automated eligibility scoring, multi-level verification workflows, stage-specific compliance tracking, staged disbursement planning, simulated installment payment recording, and post-release expenditure reporting.

> [!NOTE]
> **Payment Simulation Notice:** Grantora records installment disbursements, payment references (UTR/transaction IDs), and payment methods for administrative tracking and audit purposes only. **No real banking, treasury, PFMS, or payment-gateway transactions are executed.**

---

## Table of Contents

- [Problem Statement](#problem-statement)
- [Project Objectives](#project-objectives)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Project Folder Structure](#project-folder-structure)
- [User Roles and Responsibilities](#user-roles-and-responsibilities)
- [Core Workflows](#core-workflows)
  - [Application Workflow](#1-application-workflow)
  - [Eligibility Scoring Workflow](#2-eligibility-scoring-workflow)
  - [Multi-Level Verification Workflow](#3-multi-level-verification-workflow)
  - [Compliance Management Workflow](#4-compliance-management-workflow)
  - [Disbursement Management](#5-disbursement-management)
  - [Expenditure and Fund Utilization](#6-expenditure-and-fund-utilization)
- [Analytics and Reporting](#analytics-and-reporting)
- [Authentication and Security](#authentication-and-security)
- [Database Design and Main Entities](#database-design-and-main-entities)
- [API Overview](#api-overview)
- [Prerequisites](#prerequisites)
- [Installation and Setup](#installation-and-setup)
- [Testing Instructions](#testing-instructions)
- [Known Limitations](#known-limitations)
- [Future Enhancements](#future-enhancements)
- [Author / Project Information](#author--project-information)

---

## Problem Statement

Public subsidy and grant programs often rely on fragmented spreadsheets, manual document verification, and disconnected approval chains. This leads to inconsistent eligibility assessments, delayed multi-tier reviews, weak compliance enforcement before fund release, limited visibility into post-disbursement fund utilization, and incomplete audit trails.

Grantora addresses these gaps by providing a unified, role-based digital platform that enforces eligibility rules, routes applications by jurisdiction, tracks stage-wise compliance with document versioning, gates simulated installment releases, and audits every action.

---

## Project Objectives

- Centralize multi-scheme and multi-region grant administration on a single platform.
- Automate beneficiary eligibility evaluation against mandatory criteria and weighted 100-point questionnaires.
- Enforce a jurisdiction-aware three-tier verification pipeline (**Field Officer → District Officer → Finance Officer**).
- Gate staged fund releases behind milestone completion, sequential compliance approvals, and prior-stage utilization checks.
- Maintain immutable document version histories, review cycles, and system-wide audit logs.
- Provide live scheme-wise and region-wise fund utilization analytics and CSV exports.

---

## Key Features

- **Role-Based Portals:** Dedicated UI experiences for **Admin**, **Beneficiary**, **Field Officer**, **District Officer**, and **Finance Officer** (backed by `ROLE_ADMIN`, `ROLE_BENEFICIARY`, and `ROLE_OFFICER` with `LEVEL_FIELD`, `LEVEL_DISTRICT`, and `LEVEL_FINANCE` authorities).
- **Scheme & Eligibility Engine:** Admin-configurable schemes with budget caps, date windows, mandatory age/income/category rules, and 100-point weighted eligibility questionnaires (`EligibilityScoringService`).
- **Application Lifecycle:** Draft saving, supporting document uploads (stored in MySQL `LONGBLOB`), eligibility-gated submission, correction resubmission, and withdrawal.
- **Automated Routing & Escalation:** Jurisdiction-matched round-robin Field Officer assignment, score/amount-based `VerificationRoutingRule` priority assignment, scheduled deadline scanning (`@Scheduled`), and escalation tracking (`WorkflowAutomationService`).
- **Compliance Management & Versioning:** Stage-targeted `ComplianceRequirement` rules, immutable `ComplianceDocumentVersion` history on every upload/resubmission, sequential `FIELD → DISTRICT → FINANCE` review cycles, `CORRECTION_REQUIRED` vs `REJECTED` handling, Admin `reopen` with reason, and justified Admin waivers (`ComplianceOperationsService`).
- **Disbursement & Simulated Payment Recording:** Staged `DisbursementPlan` and `DisbursementInstallment` scheduling, budget reservation checks, `PESSIMISTIC_WRITE` concurrency locking, DB-unique `payment_reference`, and Finance Officer simulated payment recording (`DisbursementService`).
- **Expenditure & Utilization Reporting:** Beneficiary expenditure submission with versioned receipts (`GrantUtilizationService`), sequential `FIELD → DISTRICT → FINANCE` officer review, and installment gating when prior released stages require an approved utilization report.
- **Analytics, Notifications & Audit:** Real-time fund utilization summaries, regional analytics, CSV report downloads (`Milestone3ReportController`), in-app notifications, and unified audit logs (`AuditService`).

---

## Technology Stack

| Layer | Technology | Verified Version / Details |
|---|---|---|
| **Backend Language** | Java | `17` (`<java.version>17</java.version>`) |
| **Backend Framework** | Spring Boot | `4.1.2` (Maven Wrapper included) |
| **Web & Validation** | Spring Web MVC, Bean Validation | `spring-boot-starter-webmvc`, `spring-boot-starter-validation` |
| **Security & Auth** | Spring Security, JJWT | `spring-boot-starter-security`, `jjwt` `0.12.6`, BCrypt |
| **Persistence** | Spring Data JPA, Hibernate | `spring-boot-starter-data-jpa`, MySQL Dialect |
| **Email Support** | Spring Boot Mail | `spring-boot-starter-mail` (configurable, disabled by default) |
| **Database** | MySQL | `mysql-connector-j` (`grantora_new` schema) |
| **Frontend Library** | React | `^18.3.1` (`react`, `react-dom`) |
| **Routing** | React Router DOM | `^7.18.7` |
| **HTTP Client** | Axios | `^1.21.0` |
| **Icons** | Lucide React | `^0.468.0` |
| **Build Tooling** | Vite, `@vitejs/plugin-react` | `^6.0.5`, `^4.3.4` |

---

## System Architecture

Grantora follows a decoupled client–server REST architecture:

```mermaid
flowchart LR
    subgraph Clients["User Portals (React + Vite SPA)"]
        B["Beneficiary"]
        A["Admin"]
        FO["Field Officer"]
        DO["District Officer"]
        FIN["Finance Officer"]
    end

    subgraph Security["Spring Security Layer"]
        JWT["JwtAuthenticationFilter\n(ROLE_* & LEVEL_* Authorities)"]
    end

    subgraph Backend["Spring Boot REST Backend"]
        CTRL["REST Controllers\n(/api/**)"]
        SVC["Service Layer\n(Scoring, Workflow, Compliance,\nDisbursement, Utilization, Analytics)"]
        SCHED["WorkflowAutomationService\n(@Scheduled Escalations & Reminders)"]
        REPO["Spring Data JPA Repositories"]
    end

    DB[("MySQL Database\n(grantora_new)")]

    Clients -->|"HTTPS / JSON + Bearer JWT"| JWT
    JWT --> CTRL
    CTRL --> SVC
    SCHED --> SVC
    SVC --> REPO
    REPO --> DB
```

---

## Project Folder Structure

```text
Grantora/
├── .env.example                                  # Sample environment variables
├── .gitignore                                    # Root git ignore rules
├── .thunder-client/                              # Thunder Client API collection & env template
├── README.md                                     # Project documentation
├── backend/
│   ├── .gitignore
│   ├── mvnw / mvnw.cmd                           # Maven Wrapper scripts
│   ├── pom.xml                                   # Maven configuration (com.grantora:grantora-backend)
│   └── src/
│       ├── main/
│       │   ├── java/com/grantora/
│       │   │   ├── GrantoraApplication.java      # Spring Boot entry point (@EnableScheduling)
│       │   │   ├── bootstrap/                    # Initial Admin bootstrap runner
│       │   │   ├── controller/                   # 17 REST controllers
│       │   │   ├── dto/                          # Request/response records & DTOs
│       │   │   ├── entity/                       # JPA entities, converters & status enums
│       │   │   ├── exception/                    # GlobalExceptionHandler (@RestControllerAdvice)
│       │   │   ├── repository/                   # Spring Data JPA repositories
│       │   │   ├── security/                     # SecurityConfig & JwtAuthenticationFilter
│       │   │   ├── service/                      # Core business logic & scheduled automation
│       │   │   └── util/                         # LocationNormalizer utility
│       │   └── resources/
│       │       └── application.properties.example
│       └── test/
│           ├── java/com/grantora/                # Unit & controller tests
│           └── resources/mockito-extensions/     # Mockito MockMaker configuration
└── frontend/
    ├── .gitignore
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── public/
    │   └── favicon.svg
    └── src/
        ├── App.jsx                               # Route definitions & role guards
        ├── main.jsx                              # React root mount
        ├── index.css                             # Global design tokens & base styles
        ├── components/                           # Layouts, navigation, ProtectedRoute, UI primitives
        ├── pages/                                # Role-specific pages & consolidated workspaces
        ├── services/                             # Axios API client & domain service modules
        ├── styles/                               # Page and component CSS modules
        └── utils/                                # Disbursement helpers, chart utils & unit tests
```

---

## User Roles and Responsibilities

| Role | Backend Authority | Primary Responsibilities |
|---|---|---|
| **Admin** | `ROLE_ADMIN` | Manage users and officers (with level and state/district jurisdiction); create/update/activate schemes and eligibility criteria; configure routing rules and workflow deadlines; create disbursement plans and compliance requirements; reopen rejected compliance items or grant justified waivers; view unified audit logs and fund analytics. |
| **Beneficiary** | `ROLE_BENEFICIARY` | Self-register and maintain beneficiary profile (DOB, income, category, state, district); check scheme eligibility; create, upload documents for, submit, correct, or withdraw applications; upload compliance documents; submit expenditure/utilization reports; view disbursement schedules and notifications. |
| **Field Officer** | `ROLE_OFFICER` + `LEVEL_FIELD` | First-level verification of jurisdiction-matched applications; Stage 1 review of compliance submissions and expenditure reports; update milestone progress; escalate applications when needed. |
| **District Officer** | `ROLE_OFFICER` + `LEVEL_DISTRICT` | Second-level verification of field-verified applications within jurisdiction; Stage 2 review of compliance submissions and expenditure reports. |
| **Finance Officer** | `ROLE_OFFICER` + `LEVEL_FINANCE` | Final financial approval of district-verified applications; Stage 3 review of compliance submissions and expenditure reports; record simulated installment payments with unique payment references. |

---

## Core Workflows

### 1. Application Workflow

```mermaid
flowchart LR
    D["DRAFT"] -->|"Submit (Eligibility >= Threshold)"| FV["FIELD_VERIFICATION"]
    FV -->|"NEEDS_CORRECTION"| NC["NEEDS_CORRECTION"]
    NC -->|"Beneficiary Resubmits"| FV
    FV -->|"VERIFIED"| DR["DISTRICT_REVIEW"]
    DR -->|"NEEDS_CORRECTION"| NC
    DR -->|"APPROVED"| FR["FINANCE_REVIEW"]
    FR -->|"APPROVED"| APP["APPROVED"]
    FV & DR & FR -->|"REJECTED"| REJ["REJECTED"]
    D & NC -->|"Withdraw"| WDR["WITHDRAWN"]
```

- A beneficiary can submit **at most one application per scheme** (enforced by a unique `(beneficiary_id, scheme_id)` constraint).
- Drafts and `NEEDS_CORRECTION` applications can be edited, updated with documents, or withdrawn by the beneficiary.

### 2. Eligibility Scoring Workflow

`EligibilityScoringService` evaluates each application in two phases:
1. **Mandatory Criteria:**
   - **Age:** Derived from `Beneficiary.dateOfBirth` against `Scheme.minAge` and `Scheme.maxAge`.
   - **Annual Income:** `Beneficiary.annualIncome <= Scheme.maxAnnualIncome`.
   - **Category:** `Beneficiary.category` must match `Scheme.eligibleCategories` (if configured).
2. **Weighted Questionnaire (100-Point Scale):**
   - Each `SchemeEligibilityQuestion` (`YES_NO` or `SINGLE_CHOICE`) defines `maximumPoints` and answer options with `points` and `meetsEligibilityCondition`.
   - Score = `(pointsEarned / totalMaxPoints) * 100`.
   - Result is `ELIGIBLE` when all mandatory checks pass and score `>= Scheme.eligibilityThreshold` (default `70`), `NEEDS_MORE_INFORMATION` when required answers are missing, or `INELIGIBLE` otherwise.

### 3. Multi-Level Verification Workflow

- On submission, `VerificationWorkflowService` assigns a jurisdiction-matched **Field Officer** (`state` + `district` normalized via `LocationNormalizer`) using round-robin selection by application ID.
- `VerificationRoutingRuleService` evaluates score and requested-amount bands to assign `RoutingPriority` (`HIGH`, `NORMAL`, `LOW`).
- Each stage records an immutable `ApplicationVerification` entry (decision, remarks, verification checklists for identity, address, documents, and application details) and a `GrantApplicationStatusHistory` entry.
- Officers cannot act on their own applications or outside their assigned jurisdiction.

### 4. Compliance Management Workflow

- Admins define `ComplianceRequirement` items per scheme/milestone/application and `DisbursementPlan` compliance tasks.
- Every beneficiary upload or resubmission creates an immutable `ComplianceDocumentVersion` record (file metadata + `LONGBLOB`).
- Submissions progress sequentially through **Field Officer → District Officer → Finance Officer** (`ComplianceStageReview` tracked per `(compliance_id, review_cycle, stage)`).
- **Correction vs Rejection:** Officers can return an item as `CORRECTION_REQUIRED` (beneficiary uploads a new document version) or `REJECTED`.
- **Admin Reopen & Waiver:** Only an Admin can `reopen` a `REJECTED` compliance item with a reason (incrementing the review cycle) or grant a justified `WAIVED` status.

### 5. Disbursement Management

- For `APPROVED` applications, an Admin creates a `DisbursementPlan` with staged `DisbursementInstallment` records whose percentages/amounts sum to `totalApprovedAmount`.
- Plan creation checks that `approvedAmount <= scheme.allocatedFunds - totalCommitted` across active/non-cancelled plans.
- **Installment Release Gate:** A **Finance Officer** (`LEVEL_FINANCE`) records simulated installment payments (`POST /api/disbursements/installments/{id}/disburse`) only after:
  - All prior installments are `DISBURSED` (sequential release).
  - All installment milestones are `COMPLETED` at `100%` progress and not marked non-compliant.
  - All mandatory compliance items for the stage are `VERIFIED`, `APPROVED`, or `WAIVED`.
  - Any required prior-stage expenditure/utilization report is `APPROVED`.
  - A unique `paymentReference` (UTR/reference ID) is provided (duplicates blocked at service and DB level).

### 6. Expenditure and Fund Utilization

- After an installment is disbursed, the beneficiary submits a `GrantUtilizationRecord` with utilization amount, description, and versioned supporting receipts (`UtilizationDocumentVersion`).
- Total utilized amount cannot exceed the released installment amount.
- Reports undergo sequential **Field → District → Finance** officer review (`UtilizationStageReview` + `UtilizationReviewHistory`).

---

## Analytics and Reporting

All analytics are computed from live MySQL records:
- **Fund Utilization Summary** (`/api/disbursements/fund-utilization`): Total allocated, approved, scheduled, disbursed, and remaining funds, plus scheme-wise and installment-status breakdowns.
- **Regional Analytics** (`/api/disbursements/regional-analytics`): State/district-grouped application counts, approval/rejection totals, disbursed amounts, compliance rates, and utilization rates.
- **Filtered Fund Analytics** (`/api/fund-analytics`): Admin filtering by scheme, state, district, date range, and disbursement status.
- **CSV Report Exports** (`/api/reports/milestone-3/{type}.csv`): Downloadable CSV reports for Admin reporting.

---

## Authentication and Security

- **Stateless JWT:** `JwtService` issues HMAC-SHA256 signed JWTs (`subject = email`, `claims = userId, role`, default 24h expiration).
- **Filter Chain:** `JwtAuthenticationFilter` validates Bearer tokens, verifies the user is `active`, and loads `ROLE_*` and `LEVEL_*` authorities into `SecurityContextHolder`.
- **Method & URL Security:** `SecurityConfig` enforces role-based URL matchers alongside `@EnableMethodSecurity(prePostEnabled = true)`.
- **Password Hashing:** `BCryptPasswordEncoder` for all user passwords.
- **Production Secret Guard:** `JwtService` rejects the development fallback JWT secret unless `dev`, `local`, or `test` profile is active.
- **CORS:** Configured for `http://localhost:5173`.
- **Exception Handling:** `GlobalExceptionHandler` returns structured `ApiErrorResponse` payloads without exposing stack traces.

---

## Database Design and Main Entities

Hibernate (`spring.jpa.hibernate.ddl-auto=update`) manages the MySQL schema (`grantora_new`). Key entities include:

| Domain | Main Entities |
|---|---|
| **Identity & Access** | `User`, `Role`, `Beneficiary` |
| **Schemes & Eligibility** | `Scheme`, `SchemeEligibilityQuestion`, `SchemeEligibilityRule`, `SchemeDocumentRequirement`, `EligibilityEvaluationHistory` |
| **Applications & Documents** | `GrantApplication`, `ApplicationDocument`, `ApplicationVerification`, `GrantApplicationStatusHistory`, `VerificationRoutingRule` |
| **Disbursements** | `DisbursementPlan`, `DisbursementInstallment`, `DisbursementMilestone`, `DisbursementPlanAudit`, `DisbursementReminderConfig` |
| **Compliance** | `ComplianceRequirement`, `MilestoneCompliance`, `ComplianceDocumentVersion`, `ComplianceStageReview`, `ComplianceReviewHistory`, `ComplianceNonCompliance`, `NonComplianceHistory`, `ComplianceReminderHistory` |
| **Utilization & Reporting** | `GrantUtilizationRecord`, `UtilizationDocumentVersion`, `UtilizationStageReview`, `UtilizationReviewHistory` |
| **Governance & Automation** | `SystemAuditLog`, `InAppNotification`, `BeneficiaryEmailLog`, `WorkflowDeadlineConfig`, `WorkflowEscalation` |

---

## API Overview

| Controller | Base Path | Key Endpoints |
|---|---|---|
| `HealthController` | `/` | `GET /` (health check) |
| `AuthController` | `/api/auth` | `POST /register`, `POST /login` |
| `UserController` | `/api/users` | `GET /`, `GET /{id}`, `POST /`, `PUT /{id}`, `DELETE /{id}` |
| `BeneficiaryController` | `/api/beneficiaries` | `GET /me`, `POST /`, `PUT /me`, `GET /`, `GET /{id}`, `DELETE /{id}` |
| `SchemeController` | `/api/schemes` | `GET /`, `GET /{id}`, `POST /`, `PUT /{id}`, `DELETE /{id}`, `POST /{id}/evaluate-eligibility` |
| `GrantApplicationController` | `/api/applications` | `POST /`, `PUT /{id}`, `GET /me`, `GET /`, `GET /admin`, `POST /{id}/submit`, `POST /{id}/withdraw`, `POST /{id}/decision`, `POST /{id}/escalate`, `POST /{id}/assignment`, `POST /{id}/documents` |
| `VerificationRoutingRuleController` | `/api/verification/routing-rules` | `GET /`, `POST /`, `PUT /{id}`, `DELETE /{id}` |
| `WorkflowAutomationController` | `/api/workflow` | `GET/PUT /deadlines`, `GET /escalations`, `POST /escalations/{id}/resolve`, `GET /notifications`, `POST /notifications/{id}/read`, `POST /notifications/read-all` |
| `DisbursementController` | `/api/disbursements` | `POST /plans`, `GET /plans`, `GET /plans/mine`, `GET /plans/{id}`, `POST /installments/{id}/disburse`, `PATCH /milestones/{id}/progress`, `GET /fund-utilization`, `GET /regional-analytics` |
| `ComplianceController` | `/api/compliance` | `GET/POST /requirements`, `GET /mine`, `POST /submissions/{id}`, `GET /review-queue`, `PATCH /submissions/{id}/review`, `PATCH /submissions/{id}/waive`, `PATCH /submissions/{id}/reopen`, `GET /submissions/{id}/document`, `GET /non-compliances` |
| `GrantUtilizationController` | `/api/utilization` | `GET /mine`, `POST /`, `POST /submit-with-document`, `PUT /{id}`, `GET /review-queue`, `PATCH /{id}/review`, `GET /{id}/document` |
| `FundAnalyticsController` | `/api/fund-analytics` | `GET /` (filtered analytics) |
| `Milestone3DashboardController` | `/api/milestone-3` | `GET /admin-dashboard`, `GET /assigned-milestones` |
| `Milestone3ReportController` | `/api/reports/milestone-3` | `GET /{type}.csv` |
| `AuditController` | `/api/audit` | `GET /logs` |

A Thunder Client collection is also included in `.thunder-client/collection.json` for manual API testing.

---

## Prerequisites

- **Java JDK 17** (or newer JDK compatible with Java 17 target)
- **Node.js 18+** and **npm**
- **MySQL 8.0+** running locally or accessible over the network
- **Maven** (optional — `backend/mvnw` and `backend/mvnw.cmd` are included)

---

## Installation and Setup

### 1. Database Setup (MySQL)

Start your MySQL server and ensure a user has privileges to create/access `grantora_new` (the JDBC URL includes `createDatabaseIfNotExist=true`):

```sql
CREATE DATABASE IF NOT EXISTS grantora_new
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

### 2. Environment Variable Configuration

Copy `.env.example` at the repository root and `backend/src/main/resources/application.properties.example` to `backend/src/main/resources/application.properties` (both `.env` and `application.properties` are gitignored):

**Windows (PowerShell):**
```powershell
Copy-Item .env.example .env
Copy-Item backend\src\main\resources\application.properties.example backend\src\main\resources\application.properties
```

**Linux / macOS:**
```bash
cp .env.example .env
cp backend/src/main/resources/application.properties.example backend/src/main/resources/application.properties
```

Update `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`, `JWT_SECRET` (Base64-encoded 256-bit+ key), and `GRANTORA_BOOTSTRAP_ADMIN_PASSWORD` in your local `application.properties` or environment variables.

### 3. Backend Execution

**Windows (PowerShell):**
```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

**Linux / macOS:**
```bash
cd backend
chmod +x mvnw
./mvnw spring-boot:run
```

The backend starts on `http://localhost:8080`. On first startup, `AdminBootstrapRunner` creates the initial Admin account if none exists.

### 4. Frontend Execution

**Windows (PowerShell) & Linux / macOS:**
```bash
cd frontend
npm install
npm run dev
```

The frontend starts on `http://localhost:5173`.

---

## Testing Instructions

### Backend Tests

Run all unit and controller tests (excludes `GrantoraApplicationTests` if MySQL is not running):

**Windows (PowerShell):**
```powershell
cd backend
.\mvnw.cmd test "-Dtest=!GrantoraApplicationTests"
```

**Linux / macOS:**
```bash
cd backend
./mvnw test -Dtest='!GrantoraApplicationTests'
```

To run the full suite including `GrantoraApplicationTests` (requires a running MySQL instance configured in `application.properties`):
```bash
./mvnw test
```

### Frontend Tests & Production Build

```bash
cd frontend
npm test
npm run build
```

---

## Known Limitations

- **Simulated Disbursements:** Payment references and disbursement records are administrative simulations; no external banking, treasury, or PFMS API is integrated.
- **Database-Stored Documents:** Uploaded application, compliance, and utilization files are stored as `LONGBLOB` in MySQL (10 MB max per file) rather than object storage.
- **Full-Context Integration Test:** `GrantoraApplicationTests` connects to MySQL; running the full test suite without exclusions requires a live MySQL instance.
- **Email Delivery Disabled by Default:** `BeneficiaryEmailService` logs email events and requires explicit SMTP configuration (`spring.mail.*` and `grantora.mail.enabled=true`) to send live emails.

---

## Future Enhancements

- Integration with external object storage (e.g., S3 / GCS) for uploaded compliance and expenditure documents.
- Real treasury / payment-gateway webhook integration for automated UTR reconciliation.
- Dedicated H2 or Testcontainers profile for zero-setup backend integration testing in CI.
- Password reset and email verification flows for beneficiary accounts.

---

## Author / Project Information

- **Project Title:** Grantora — Government Subsidy & Grant Disbursement Tracking System
- **Academic Context:** Final-Year B.Tech Computer Science & Engineering (CSE) Project
- **Architecture:** Spring Boot 4 (Java 17) + React 18 (Vite) + MySQL
