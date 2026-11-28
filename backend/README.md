# Lotus Academy LMS & Language School - Backend Microservices

Production-grade, domain-driven microservice architecture built with **Java 17**, **Spring Boot 3.3.5**, **Spring Cloud 2023.0.3**, and **Supabase (PostgreSQL, Auth JWKS, Storage)**.

---

## 1. Architecture Overview

The system decomposes all 20 Lotus Academy LMS functional modules across 4 domain clusters unified under a single **Spring Cloud API Gateway**:

```
                              [ Client Applications ]
               (Angular Frontend :4200 / React / Admin / Mobile)
                                         |
                                         v
                     +---------------------------------------+
                     |   Spring Cloud API Gateway (:8080)    |
                     | CORS, Path Routing, JWT Pre-routing   |
                     +---------------------------------------+
                                         |
         +-------------------+-----------+-----------+--------------------+
         |                   |                       |                    |
         v                   v                       v                    v
+------------------+ +-------------------+ +--------------------+ +-------------------+
|  Identity & User | | Curriculum & Class| | Academic Operations| | Communication     |
|  Service (:8081) | |  Service (:8082)  | |  Service (:8083)   | |  & CMS (:8084)    |
| (Modules 01 - 04)| | (Modules 05 - 08) | |  (Modules 09-15,18)| | (Modules 16,17,  |
+------------------+ +-------------------+ +--------------------+ |  19, 20)          |
         |                   |                       |            +-------------------+
         +-------------------+-----------+-----------+                      |
                                         |                                  |
                                         v                                  v
                     +-------------------------------------------------------------+
                     |                Supabase Cloud Platform                      |
                     |  - PostgreSQL Database (Direct JDBC / Connection Pooler)     |
                     |    * identity_schema, curriculum_schema,                     |
                     |      academic_schema, cms_schema                             |
                     |  - Supabase Auth JWKS (Stateless ES256 verification)         |
                     |  - Supabase Storage REST API (materials, avatars, certs)     |
                     +-------------------------------------------------------------+
```

---

## 2. Microservice Cluster Breakdown & 20 Modules Mapping

| Microservice | Port | Schema | Covered Modules | Core Functionality |
|---|---|---|---|---|
| **api-gateway** | 8080 | N/A | Gateway | Dynamic routing to microservices, global CORS headers, request logging |
| **identity-user-service** | 8081 | `identity_schema` | **01, 02, 03, 04** | Authentication & Authorization, Supabase Auth Bridge, Users, Scholars, Lecturers |
| **curriculum-class-service** | 8082 | `curriculum_schema` | **05, 06, 07, 08** | Language Management, Course Catalog, Modules & Lessons, Cohort Class Capacity (Max 15) |
| **academic-operations-service** | 8083 | `academic_schema` | **09, 10, 11, 12, 13, 14, 15, 18** | Enrollments & Waitlists, Timetable Conflict Detection, Materials via Storage, Assessments, Attendance Tracking, Grades, Tamper-Proof Certificates |
| **communication-cms-service** | 8084 | `cms_schema` | **16, 17, 19, 20** | Role-Targeted Announcements, 1-on-1 Scholar-Lecturer Messages, In-App Notifications, Executive KPIs, CMS Settings & Gallery |

---

## 3. Supabase Credentials & Configuration

- **Supabase URL**: `https://wjpiowwyfxullbilkfgc.supabase.co`
- **JWKS URL**: `https://wjpiowwyfxullbilkfgc.supabase.co/auth/v1/.well-known/jwks.json`
- **AWS Region**: `ap-south-1` (Mumbai)
- **Supabase Pooler Host**: `aws-0-ap-south-1.pooler.supabase.com`
- **Database Username**: `postgres.wjpiowwyfxullbilkfgc`
- **Session Pooler URL (Port 5432)**: `jdbc:postgresql://aws-0-ap-south-1.pooler.supabase.com:5432/postgres?sslmode=require`
- **Database Script**: [supabase/schema.sql](../supabase/schema.sql) | [database/lotus_academy_postgres.sql](../database/lotus_academy_postgres.sql)
- **Architecture Decisions**:
  - [ADR 0001: Microservice Domain Decomposition](../docs/adr/0001-microservice-domain-decomposition.md)
  - [ADR 0002: Supabase Hybrid Persistence and Security](../docs/adr/0002-supabase-hybrid-persistence-and-security.md)

---

## 4. Key Domain Rules & Quality Enforcements

1. **Academy Nomenclature**: Strictly adheres to [GLOSSARY.md](../GLOSSARY.md). No "campus", "tutor", or "batch" terms.
2. **Cohort Size Constraint**: Maximum 15 scholars per cohort class enforced in `ClassService` and `EnrollmentService`. Overflows automatically placed in `WAITLISTED` status.
3. **Timetable Conflict Detection**: `TimetableSessionRepository.hasLecturerConflict(...)` detects and prevents double-booking lecturers across overlapping timeframes.
4. **Graduation Eligibility**: `CertificateService` strictly enforces >= 80% attendance rate and >= 65% academic average before issuing a verifiable certificate with SHA-256 hash.

---

## 5. Building & Running

### Prerequisites
- JDK 17+
- Apache Maven 3.9+
- Supabase Project

### Compile and Package All Modules
```powershell
mvn -f backend/pom.xml clean install -DskipTests
```

### Launch All Services (Interactive PowerShell)
```powershell
.\backend\run-all-services.ps1
```

### Launch Individual Service
```powershell
mvn -f backend/pom.xml spring-boot:run -pl identity-user-service
```
