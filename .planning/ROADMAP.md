# Project Roadmap: Recruitment Portal

## Milestone Overview

### Completed Milestones
- [x] **M01: Core Architecture & Database Setup**
  - Database schema definition with Prisma (`schema.prisma`).
  - Migration baseline, connection pooling, and error handling.
- [x] **M02: Multi-Role Authentication & Access Control**
  - JWT token generation, verification, and role-based authorization.
  - Session regeneration on active user interaction.
- [x] **M03: Company Management & Compliance**
  - Company directory, verification workflow (pending, approved, rejected, suspended).
  - GST, PAN, and CIN uppercase normalization and formatting persistence.
- [x] **M04: Candidate Lifecycle & Bulk Import Engine**
  - Candidate profile CRUD, multi-select skill tagging with interactive star ratings.
  - Multi-sheet Excel workbook parsing (`findCandidateWorksheet`), dynamic column fuzzy matching, normalized mobile and case-insensitive email duplicate detection.
- [x] **M05: Audit & Compliance Ledger**
  - Database relation between `audit_logs` and `users` (`fk_audit_user`).
  - Filterable audit viewer (module, action, operator, inspection modal).

---

### Upcoming Milestones & Planned Phases

#### Phase 1: Algorithmic Job-to-Candidate Matching Engine
- **Objective**: Implement automated candidate recommendation algorithms based on job requirements, mandatory skills, experience range, and location preference.
- **Tasks**:
  1. Calculate match percentage score (skills overlap, experience fit, CTC alignment).
  2. Candidate auto-recommendation tab inside Job Detail view.
  3. One-click candidate submission/mapping to open jobs (`job_candidates`).

#### Phase 2: Interview Scheduling & Pipeline Management
- **Objective**: Complete the interview scheduling pipeline with calendar view and status transitions.
- **Tasks**:
  1. Interview creation modal with round name, scheduled time, and interviewer notes.
  2. Automated candidate and company notification triggers.
  3. Status updates: `scheduled` -> `completed` -> `selected` / `rejected`.

#### Phase 3: Analytics Dashboard & Advanced Reporting
- **Objective**: Deep-dive reporting with KPI metrics for recruitment throughput.
- **Tasks**:
  1. Time-to-hire and placement conversion rate charts.
  2. Staff recruiter performance scorecard.
  3. Exportable PDF/Excel executive summary reports.
