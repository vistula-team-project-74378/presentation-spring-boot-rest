# Spring Boot Orders REST Demo (`examples/backend`)

Runnable Java 21 + Spring Boot 3.5 demonstration application for **Topic A11: Spring Boot: Building a Complete REST Application** (Students `74378` and `72564`).

## Prerequisites

- Java 21 LTS (`java -version`)
- Optional: PostgreSQL 15+ (if running with the `postgres` profile) or Docker

## Quick Start (Zero External Setup)

The default profile runs an in-memory H2 database configured in PostgreSQL compatibility mode (`MODE=PostgreSQL`), executes Flyway migrations (`V1` schema + `V2` seed rows), and validates JPA entity mappings on startup.

```bash
# Windows (PowerShell / CMD)
.\mvnw.cmd spring-boot:run

# macOS / Linux
./mvnw spring-boot:run
```

Open in a browser:
- Web console: `http://localhost:8080/`
- Swagger UI: `http://localhost:8080/swagger-ui.html`
- App metadata: `http://localhost:8080/api/info`

## Running Against PostgreSQL

Set environment variables (never hardcode secrets in properties files) and activate the `postgres` profile:

```bash
export DB_URL="jdbc:postgresql://localhost:5432/orders_demo"
export DB_USER="postgres"
export DB_PASSWORD="your-local-password"
./mvnw spring-boot:run -Dspring-boot.run.profiles=postgres
```

## Running Tests

```bash
./mvnw test
```

- `CustomerServiceUnitTest`: isolated Mockito unit tests (fast feedback, no Spring context)
- `CustomerOrderIntegrationTest`: full MockMvc + Flyway + JPA integration tests covering CRUD, filtering, cascade delete, `400` validation errors, and `404` missing-resource errors
