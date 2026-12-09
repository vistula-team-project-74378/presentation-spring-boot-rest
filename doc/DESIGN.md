# Design & Decision Log: A11 Presentation Repository

## Understanding Summary
- **Topic:** `A11 – Spring Boot: Building a Complete REST Application` (120+ minute Advanced track, targeting grades 4.0–5.0).
- **Authors:** Student `74378` (`vistula-team-project-74378`) and Student `72564` (`vistula-team-project-72564`).
- **Scope:** Dedicated team presentation repository (`presentation-spring-boot-rest`) containing an editable `.pptx` with complete 120-minute speaker notes, architecture & ER diagrams, real screenshots, SQL schemas/queries, and a runnable Spring Boot 3.5.16 + Flyway + HTML/JS Customer & Orders REST application inside `examples/backend/`.
- **Non-goals:** Do not modify the earlier `First-Java-CRUD-REST` repository; commit zero secrets or database passwords.

## Assumptions
- **Runtime:** Java 21 + Maven Wrapper runs out-of-the-box locally with H2 in PostgreSQL compatibility mode; optional `postgres` profile connects to external PostgreSQL / Supabase via `DB_URL`, `DB_USER`, `DB_PASSWORD`.
- **Scale & Performance:** Classroom demonstration workload (< 100 rows), responses under 200 ms locally.

## Decision Log

| Decision | Options Considered | Chosen & Why |
| --- | --- | --- |
| Demo Domain | (A) Customers only, (B) Customers + Orders (1:N) | **Customers + Orders (1:N)**: directly satisfies A11's customer/order requirement, practical SQL foreign key, and transactional multi-step workflow. |
| Schema & Migrations | (A) `hibernate.ddl-auto=update`, (B) Flyway SQL migrations | **Flyway SQL migrations (`V1`, `V2`)**: reproducible DDL/seed across both H2 and PostgreSQL, hitting A11's 5.0 stretch criterion. |
| Frontend Client | (A) Thymeleaf SSR, (B) Static HTML/CSS/JS SPA calling REST | **HTML/CSS/JS SPA in `static/`**: demonstrates JSON REST consumption (`fetch`), loading/empty/error states, and clear separation between UI and API. |
| API Testing Evidence | (A) Custom HTML mockups, (B) Real Chrome + Swagger UI Execute + JUnit MockMvc | **Real browser + Swagger UI Execute + JUnit**: produces authentic evidence with zero fabricated mockups. |
| Presentation Generation | (A) Manual blank slides, (B) Programmatic `python-pptx` + `matplotlib` diagrams | **`python-pptx` + `matplotlib`**: creates a clean, editable 16:9 `.pptx` with embedded high-DPI diagrams, real screenshots, and complete 120-minute speaker notes. |
