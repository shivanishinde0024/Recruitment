# Architecture & Codebase Design: Recruitment Portal

## Directory Structure
```
c:/wamp64/www/Recuitment/
├── .agent/                             # Antigravity GSD Agent Configuration
│   ├── skills/                         # 67 GSD Agent Skills (gsd-plan-phase, etc.)
│   ├── agents/                         # 33 GSD Subagent Roles (gsd-planner, etc.)
│   └── get-shit-done/                  # GSD Workflows, Templates, References
├── .planning/                          # GSD Project Management & Roadmap
│   ├── codebase/                       # Architectural analysis documents
│   ├── PROJECT.md                      # Project charter and scope
│   ├── ROADMAP.md                      # Structured milestones
│   └── STATE.md                        # Current operational state
├── client/                             # Next.js 14 Frontend Application
│   ├── src/
│   │   ├── app/                        # App Router Pages
│   │   │   ├── (auth)/                 # Login, Register, Password Recovery
│   │   │   ├── admin/                  # Admin portal (candidates, jobs, audit...)
│   │   │   ├── company/                # Company client portal
│   │   │   └── staff/                  # Staff recruiter portal
│   │   ├── components/                 # Reusable UI & Form Components
│   │   └── services/                   # Axios API client & download handlers
│   └── package.json
└── server/                             # Express.js REST API Backend
    ├── prisma/                         # Database schema & migrations
    │   └── schema.prisma               # 18 Prisma Models
    ├── src/
    │   ├── config/                     # Database, environment, upload paths
    │   ├── middleware/                 # Auth, RBAC, Multer, Validation
    │   ├── modules/                    # Domain Modules
    │   │   ├── audit/                  # Audit logging service & controller
    │   │   ├── auth/                   # Authentication & token renewal
    │   │   ├── candidates/             # Candidate CRUD & bulk upload engine
    │   │   ├── companies/              # Company profile & verification
    │   │   ├── inquiries/              # Public lead collection
    │   │   ├── jobs/                   # Job requisitions & matching
    │   │   ├── masters/                # Lookup tables (skills, locations...)
    │   │   └── staff/                  # Staff user administration
    │   └── utils/                      # ApiError, ApiResponse helpers
    └── tests/                          # Integration test suites
```

---

## Architectural Patterns
1. **Layered Modular Architecture**:
   Each backend capability is encapsulated in a dedicated module under `server/src/modules/<domain>/`:
   - `<domain>.routes.js`: Route definitions and middleware pipelines.
   - `<domain>.controller.js`: Request unwrapping and HTTP status management.
   - `<domain>.service.js`: Pure business logic, transactions, and Prisma database queries.
   - `<domain>.schema.js`: Zod validation schemas for request boundaries.

2. **Cross-Cutting Concerns**:
   - **Audit Trail**: Any state mutation (create, update, delete) records an audit log entry via `recordAudit()` in `server/src/modules/audit/audit.service.js`.
   - **Soft Delete**: Data retention policies enforce `deleted_at: null` queries on all primary entities.
