# Technology Stack: Recruitment Portal

## Core Runtimes & Frameworks
| Layer | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | Next.js (App Router) | 14.x | SSR / Client UI components |
| **Frontend UI** | Bootstrap 5, Sass | 5.3.x | Design system, responsive grids |
| **Client HTTP** | Axios | 1.x | API client with interceptors |
| **Date Utilities** | Day.js | 1.x | Date formatting & parsing |
| **Backend Runtime** | Node.js | 20+ (Current v24) | Server runtime |
| **Backend Framework** | Express.js | 4.x | REST API server |
| **Database ORM** | Prisma Client & CLI | 5.x | Data access & migrations |
| **Database Engine** | MySQL (WAMP) | 8.x / MariaDB | Relational database storage |
| **Spreadsheet Engine**| ExcelJS | 4.x | `.xlsx` & `.csv` streaming/parsing |
| **Archive Engine** | AdmZip | 0.5.x | `.zip` resume extraction |
| **PDF Generation** | PDFKit | 0.15.x | Candidate profile export |
| **Validation** | Zod | 3.x | Schema validation for requests |
| **Testing** | Jest, Supertest | 29.x | Integration & unit testing |

---

## Configuration Files
- `server/prisma/schema.prisma`: Complete database schema and relationships.
- `server/.env`: Database connection string (`DATABASE_URL`), JWT secrets, upload paths.
- `client/next.config.js`: Next.js build configuration.
- `client/.env.local`: API base URL (`NEXT_PUBLIC_API_URL`).
