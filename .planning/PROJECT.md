# Project Charter: Enterprise Staffing & Placement Engine (Recruitment Portal)

## 1. Executive Summary
The **Recruitment Portal** is an end-to-end recruitment management and candidate matching platform designed for corporate staffing agencies, enterprise employers, and internal hiring operations. It provides automated candidate ingestion (including bulk Excel & resume ZIP archives), candidate profile management with skills tagging, job requirements management, compliance/audit logging, and role-based access control (Admin, Staff, Company).

---

## 2. Technology Stack Overview
- **Frontend**: Next.js 14 (App Router), React 18, Bootstrap 5, Axios, Day.js
- **Backend**: Node.js, Express.js, Prisma ORM (v5), MySQL (WAMP stack)
- **Document Processing**: ExcelJS (Spreadsheets), AdmZip (Resume Archives), PDFKit (Candidate Exports)
- **Authentication**: JWT (JSON Web Tokens), bcryptjs, role-based middleware guards
- **Testing**: Jest, Supertest

---

## 3. Core Modules & Capabilities
1. **Authentication & Multi-Tenant RBAC**
   - User roles: `admin` (super-administrative authority), `staff` (internal recruiters/account managers), `company` (external hiring clients).
   - Session management with automatic regeneration on active interaction.
2. **Company Management**
   - Registration, review/approval workflow, compliance verification, GST/PAN/CIN tracking with uppercase enforcement.
3. **Candidate Management**
   - CRUD candidate profiles, multi-select interactive skills tagging, resume streaming, bulk spreadsheet & ZIP archive ingestion with duplicate detection.
4. **Job Orders & Requirements**
   - Requirement posting, job assignment to staff, skills matching algorithm.
5. **System Audit & Compliance Log**
   - Immutable audit trail tracking state mutations, user authorizations, and operational actions across all modules.

---

## 4. Key Constraints & Design Principles
- Strict soft-deletion boundary (`deleted_at: null`) across critical business models.
- Transactional integrity on multi-record bulk operations using Prisma transactions (`prisma.$transaction`).
- Separation of concerns: Controller -> Service -> Prisma ORM -> MySQL.
- Defensive validation using Zod schemas on all API inputs.
