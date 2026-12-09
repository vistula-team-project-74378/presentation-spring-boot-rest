# Technical Presentation: Spring Boot - Building a Complete REST Application (Topic A11)

Course: **Team Project - IT** (Vistula University)
Track: **Advanced Track (120+ minutes, targeting grades 4.0 to 5.0)**
Topic Allocation: **A11 - Spring Boot: Building a Complete REST Application**

## Team & Authors

| Role | Student ID | GitHub Account | Primary Contributions |
| :--- | :--- | :--- | :--- |
| Member 1 | **74378** | [`vistula-team-project-74378`](https://github.com/vistula-team-project-74378) | Spring Boot 3.5 bootstrap, Maven & Docker packaging, REST controllers (`/api/customers`, `/api/orders`, `/api/info`), DTO validation, `@RestControllerAdvice`, Mockito unit & MockMvc integration tests, presentation deck assembly |
| Member 2 | **72564** | [`vistula-team-project-72564`](https://github.com/vistula-team-project-72564) | Relational 1:N schema (`customers` -> `orders`), ER diagram, Flyway migrations (`V1`/`V2`), JPA entities & `@EntityGraph` repositories, practical SQL analytics (`examples/database/queries.sql`), `@Transactional` boundaries, web console & live demo walkthrough |

## Required Submission Links

> **Note before Platon submission:** Replace the YouTube placeholder below with your unlisted/public YouTube recording link once uploaded, then commit and push to both repositories (`vistula-team-project-74378` and `vistula-team-project-72564`).

- **GitHub Repository (`74378`):** `https://github.com/vistula-team-project-74378/presentation-spring-boot-rest`
- **GitHub Repository (`72564`):** `https://github.com/vistula-team-project-72564/presentation-spring-boot-rest`
- **Editable PowerPoint (`.pptx`):** `https://github.com/vistula-team-project-74378/presentation-spring-boot-rest/blob/main/presentation.pptx`
- **YouTube Recording (120+ min):** `[PASTE_UNLISTED_YOUTUBE_URL_HERE]`

## Learning Objectives

1. Explain how Spring Boot auto-configuration, starters, profiles, and constructor Dependency Injection remove boilerplate while preserving explicit control.
2. Design a normalized 1:N relational SQL schema (`customers` and `orders`) managed via versioned Flyway migrations and verified with `ddl-auto=validate`.
3. Implement clean layered REST APIs (`Controller -> Service -> Repository`) using Java 21 `record` DTOs, Jakarta Bean Validation (`@Valid`), and centralized JSON error handling (`@RestControllerAdvice`).
4. Write and explain practical SQL queries (`INNER JOIN`, `LEFT JOIN`, `GROUP BY`, `HAVING`, aggregates, and foreign key indexes) alongside `@Transactional` service boundaries.
5. Verify behavior automatically with fast Mockito unit tests and full-stack `@SpringBootTest` + `MockMvc` integration tests.
6. Package the application into a reproducible fat JAR and multi-stage Docker image that switches cleanly between H2 (local) and PostgreSQL (production profile) via environment variables.

## 120-Minute Presentation Outline (`presentation.pptx` - 44 Slides)

| Time Block | Section | Slides | Presenter | Topics Covered |
| :--- | :--- | :---: | :---: | :--- |
| `00:00 - 12:00` | Part 1: Overview & Architecture | 1 - 4 | 74378 | Team intro, agenda, why Spring Boot 3.5, end-to-end layered architecture |
| `12:00 - 28:00` | Part 2: Bootstrap, Profiles & IoC/DI | 5 - 10 | 74378 | Repo structure, Maven starters, H2/Postgres profiles, constructor DI, DispatcherServlet pipeline |
| `28:00 - 48:00` | Part 3: Relational SQL, JPA & Flyway | 11 - 17 | 72564 | 1:N ER model, Flyway V1/V2, `ddl-auto=validate`, `@ManyToOne(LAZY)`, `@EntityGraph`, JOIN SQL |
| `48:00 - 64:00` | Part 4: SQL Analytics & Transactions | 18 - 22 | 72564 | `GROUP BY`/`HAVING`, indexing strategy, `@Transactional`, `ON DELETE CASCADE`, service rules |
| `64:00 - 86:00` | Part 5: REST Controllers & Validation | 23 - 30 | 74378 | 11-endpoint contract, `record` DTOs, controllers, `@Valid`, `@RestControllerAdvice`, Swagger UI |
| `86:00 - 102:00` | Part 6: Live Demo, Console & Logs | 31 - 35 | 72564 | Live web UI walkthrough, `fetch()` trace bar, happy & error flows, SLF4J + Hibernate SQL logs |
| `102:00 - 116:00` | Part 7: Automated Testing | 36 - 40 | 74378 | Test pyramid, Mockito unit tests (3), MockMvc integration tests (4), H2 isolation lesson |
| `116:00 - 128:00` | Part 8: Docker, Postgres & Tradeoffs | 41 - 44 | Both | Multi-stage Dockerfile, PostgreSQL profile switch, production checklist, summary & references |

## Repository Structure

```text
presentation-spring-boot-rest/
|-- README.md
|-- presentation.pptx                  # Editable 44-slide deck with 120+ min speaker notes
|-- doc/
|   |-- DESIGN.md                      # Architectural assumptions & decision log
|   |-- architecture.png               # Layered Spring Boot request lifecycle diagram
|   |-- database-schema.png            # 1:N customers -> orders ER diagram
|   |-- screenshot-web-ui.png          # Real Chrome screenshot of running web console
|   |-- screenshot-swagger-ui.png      # Real Chrome screenshot of OpenAPI 3.1 Swagger UI
|   |-- screenshot-api-info.png        # Real Chrome screenshot of GET /api/info
|   |-- screenshot-api-customers.png   # Real Chrome screenshot of GET /api/customers
|   |-- screenshot-api-orders.png      # Real Chrome screenshot of GET /api/orders
|-- examples/
|   |-- backend/                       # Runnable Java 21 + Spring Boot 3.5.16 project
|   |   |-- pom.xml, Dockerfile, requests.http, mvnw, mvnw.cmd, README.md
|   |   |-- src/main/java/pl/vistula/orders/
|   |   |-- src/main/resources/db/migration/
|   |   |-- src/main/resources/static/
|   |   |-- src/test/java/pl/vistula/orders/
|   |-- database/
|       |-- schema.sql                 # DDL matching Flyway V1
|       |-- seed.sql                   # Demo dataset matching Flyway V2
|       |-- queries.sql                # Practical SQL JOIN / GROUP BY / HAVING queries
```

## Architecture Overview

```mermaid
flowchart LR
    Client["Clients: Web Console / Swagger UI / curl / MockMvc"] -->|HTTP JSON| Controller["Web Layer: CustomerRestController, OrderRestController, InfoController"]
    Controller -->|Validated DTOs| Service["Service Layer: CustomerService, OrderService (@Transactional)"]
    Service -->|Entities| Repo["Persistence Layer: Spring Data JPA Repositories"]
    Repo -->|JDBC SQL| DB[("Relational SQL DB: H2 default / PostgreSQL profile")]
    Flyway["Flyway V1 & V2 Migrations"] -->|Creates & seeds| DB
    Controller -.->|Exceptions| Advice["@RestControllerAdvice: 400 / 404 JSON"]
```

![System Architecture](doc/architecture.png)

### Relational Schema (1:N Customers to Orders)

![Database Schema](doc/database-schema.png)

## Quick Start: Build, Run, and Test

### Prerequisites
- Java 21 LTS (`java -version`)
- No local database installation required (default profile boots H2 in `MODE=PostgreSQL` and executes Flyway migrations automatically)

### 1. Run Automated Unit & Integration Tests

```bash
cd examples/backend

# Windows
.\mvnw.cmd test

# macOS / Linux
./mvnw test
```

Verified result: **7 tests run, 0 failures, 0 errors** (`CustomerServiceUnitTest`: 3, `CustomerOrderIntegrationTest`: 4).

### 2. Start the Application Locally

```bash
cd examples/backend
./mvnw spring-boot:run
```

Open in your browser:
- Live Web Console: `http://localhost:8080/`
- Interactive Swagger UI: `http://localhost:8080/swagger-ui.html`
- Application Metadata: `http://localhost:8080/api/info`

### 3. Run Against PostgreSQL (Optional Production Profile)

Set credentials through environment variables (never commit passwords to Git):

```bash
export DB_URL="jdbc:postgresql://localhost:5432/orders_demo"
export DB_USER="postgres"
export DB_PASSWORD="your-password"

cd examples/backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=postgres
```

### 4. Build and Run with Docker

```bash
cd examples/backend
docker build -t orders-rest-demo:1.0.0 .
docker run -p 8080:8080 orders-rest-demo:1.0.0
```

## REST API Endpoints & Examples

| Method | Endpoint | Description | Typical Status |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/info` | Topic A11 metadata and team student IDs (`74378`, `72564`) | `200 OK` |
| `GET` | `/api/customers` | List all customers (optional `?name=Anna` filter) | `200 OK` |
| `GET` | `/api/customers/{id}` | Get customer by ID with `orderCount` | `200 OK`, `404` |
| `POST` | `/api/customers` | Create customer (returns `Location` header) | `201`, `400` |
| `PUT` | `/api/customers/{id}` | Update customer fields | `200`, `400`, `404` |
| `DELETE` | `/api/customers/{id}` | Delete customer and cascade child orders | `204`, `404` |
| `GET` | `/api/orders` | List orders (optional `?customerId=1&status=PAID`) | `200`, `400` |
| `GET` | `/api/orders/{id}` | Get order by ID with computed `totalAmount` | `200 OK`, `404` |
| `POST` | `/api/orders` | Place a new order for an existing customer | `201`, `400`, `404` |
| `PATCH` | `/api/orders/{id}/status` | Transition status (`PENDING`, `PAID`, `SHIPPED`, `CANCELLED`) | `200`, `400`, `404` |
| `DELETE` | `/api/orders/{id}` | Delete an order | `204`, `404` |

Example `curl` commands (also stored in `examples/backend/requests.http`):

```bash
# Place a new order (201 Created)
curl -i -X POST http://localhost:8080/api/orders \
  -H "Content-Type: application/json" \
  -d '{"customerId":1,"productName":"Desk Lamp","quantity":2,"unitPrice":75.00}'

# Update order status (200 OK)
curl -X PATCH http://localhost:8080/api/orders/5/status \
  -H "Content-Type: application/json" \
  -d '{"status":"PAID"}'

# Trigger 400 validation error
curl -i -X POST http://localhost:8080/api/customers \
  -H "Content-Type: application/json" \
  -d '{"firstName":"","lastName":"Test","email":"invalid"}'
```

## Real Application Screenshots

### Live Web Console (`http://localhost:8080/`)
![Web Console](doc/screenshot-web-ui.png)

### OpenAPI 3.1 Swagger UI (`http://localhost:8080/swagger-ui/index.html`)
![Swagger UI](doc/screenshot-swagger-ui.png)

## Practical SQL Reference

See [`examples/database/queries.sql`](examples/database/queries.sql) for runnable PostgreSQL/H2 queries covering `INNER JOIN` line totals, `LEFT JOIN` + `COALESCE` customer spend, `GROUP BY` + `HAVING` thresholds, and indexed status rollups.

## References

- Spring Boot 3.5 Reference Documentation: https://docs.spring.io/spring-boot/index.html
- Spring Data JPA Documentation: https://docs.spring.io/spring-data/jpa/reference/
- Flyway Migrations Documentation: https://documentation.red-gate.com/fd/
- Springdoc OpenAPI 3 Documentation: https://springdoc.org/
- Vistula Team Project IT Course Grading & Repository Guide: https://vistula.devlabs.pl/grading/
