# FlashCart — Event-Driven Flash Sale Platform

FlashCart is a full-stack e-commerce engineering project designed to explore the challenges of limited-stock, high-demand flash sales. It focuses on reliable checkout, inventory consistency, asynchronous event processing, caching, real-time updates and backend observability using a MERN-based architecture.

> **Project status:** Incremental development / educational engineering lab. This README describes the target architecture of the completed build. Checkout and payments are simulated.

## Key Features

- Product catalog, timed flash sales, shopping bag and saved products.
- Guest sessions, user registration, authentication and admin authorization.
- Stock-aware checkout with optimistic concurrency control to prevent overselling.
- Idempotent checkout requests to avoid duplicate orders on retries.
- Order tracking, cancellation and inventory restoration.
- Redis-backed caching, distributed rate limiting and real-time refresh notifications.
- Asynchronous order events with Kafka and background processing with BullMQ.
- Local email notifications, scheduled sale expiry and retry handling.
- Load-balanced API instances, containerized services and monitoring dashboards.

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, JavaScript |
| Backend | Node.js, Express.js, REST APIs |
| Database | MongoDB, native MongoDB Node.js driver |
| Cache & rate limiting | Redis |
| Event streaming | Apache Kafka, KafkaJS |
| Background jobs | BullMQ |
| Real-time communication | Socket.IO, Redis Pub/Sub |
| Authentication | JWT, HTTP-only cookies, scrypt password hashing |
| Infrastructure | Docker, Docker Compose, NGINX |
| Observability | Prometheus, Grafana |
| Email testing | Mailpit |
| Testing | Unit tests, integration smoke tests, k6 |

## System Architecture

```mermaid
flowchart TD
    UI[React Client] --> LB[NGINX]
    LB --> A[Express API 1]
    LB --> B[Express API 2]
    A --> DB[(MongoDB)]
    B --> DB
    A <--> R[(Redis)]
    B <--> R
    DB --> O[Outbox Relay Worker]
    O --> K[Apache Kafka]
    K --> C[Event Consumer]
    C --> DB
    C --> Q[BullMQ Jobs]
    Q <--> R
    Q --> M[Mailpit / Maintenance]
    R -. Pub/Sub .-> A
    R -. Pub/Sub .-> B
    A -. Socket.IO .-> UI
    B -. Socket.IO .-> UI
    P[Prometheus] -. Scrapes metrics .-> A
    P -. Scrapes metrics .-> B
    P --> G[Grafana]
```

MongoDB is the authoritative data store. Redis accelerates reads and coordinates shared operational state. Kafka transports business events, while BullMQ handles background jobs and retries. NGINX distributes incoming requests across API instances.

## Backend Engineering Highlights

| Challenge | Design approach |
| --- | --- |
| Concurrent purchases for the last item | Optimistic locking using a MongoDB revision guard and atomic updates |
| Duplicate checkout requests | Idempotent request IDs and order lookup |
| Order saved but event not published | Transactional outbox pattern within the same atomic document update |
| Repeated event delivery | Inbox-based deduplication using event IDs |
| Expensive repeated reads | Redis cache-aside and cache invalidation generation tokens |
| Excessive requests | Shared Redis-backed rate limiting |
| Slow background operations | Kafka events and BullMQ jobs with retries |
| Stale client state | Redis Pub/Sub and Socket.IO refresh signals |
| Multiple backend instances | NGINX reverse proxy and load balancing |

### Checkout Workflow

1. The client submits a checkout request with a unique request ID.
2. The backend checks for an existing order associated with that request ID and validates the shopping bag and available inventory.
3. An atomic, revision-guarded MongoDB update commits stock changes, the order and an outbox event together. Conflicting writes are retried against the latest state.
4. A background worker relays pending outbox events to Kafka.
5. The event consumer deduplicates events and processes downstream work through BullMQ.
6. Redis invalidation and refresh signals notify connected clients to fetch fresh state. Background jobs handle simulated email notifications and maintenance.

### Database Design

The learning implementation stores products, orders, a revision counter and outbox events in a single `state` aggregate document. User accounts are stored separately, and an inbox records processed event IDs. This makes the stock/order/outbox update atomic without requiring a multi-document transaction.

This design is intentionally simplified: a single aggregate can become a contention hotspot and is subject to MongoDB's document size limit. A production design would separate inventory, orders and outbox records and use appropriate transactions and indexes.

## Getting Started

These instructions target the completed 40-day learning implementation.

### Prerequisites

- Node.js 22.14+ and npm
- Docker Desktop with Linux containers and Docker Compose
- A local MongoDB instance (only required for MongoDB-only mode)

### 1. Install and configure

Clone the repository using its GitHub URL, open the project root and run:

```bash
npm install
```

Copy `.env.example` to `.env` (`cp .env.example .env` in Bash, or `Copy-Item .env.example .env` in PowerShell). Replace the JWT secret and admin code placeholders with private random values. Never commit `.env`.

### 2. Start the complete stack

Stop any earlier standalone FlashCart processes or containers that use the same ports, then run:

```bash
docker compose up --build -d
docker compose ps
docker compose logs --tail 30 worker
```

Open [http://localhost:4104](http://localhost:4104).

To enable monitoring:

```bash
docker compose --profile monitor up -d
```

| Service | Local URL |
| --- | --- |
| FlashCart | http://localhost:4104 |
| Health endpoint | http://localhost:4104/health |
| Mailpit | http://localhost:8027 |
| Prometheus (monitor profile) | http://localhost:9093 |
| Grafana (monitor profile) | http://localhost:3103 |

Stop the stack while preserving its data volumes:

```bash
docker compose --profile monitor down
```

### Alternative: MongoDB-only mode

Start local MongoDB, configure `MONGO_URI` in `.env`, and leave `REDIS_URL`, `KAFKA_BROKERS` and `SMTP_HOST` blank. Then run:

```bash
npm run build
npm start
```

Open [http://localhost:4104](http://localhost:4104). Features requiring Redis, Kafka or SMTP are not available in this reduced configuration.

## Testing

```bash
# Domain/unit tests
npm test

# Integration smoke test against a running application
npm run smoke

# Optional read-load test (requires k6)
k6 run tests/load.js
```

Run smoke tests against a disposable test store with exactly one Tempo One unit in stock. The key concurrency scenario is two customers trying to purchase the final unit; only one checkout should succeed. Repeating the winning request ID should not deduct stock again.

No throughput, latency or test-pass claims are made without measured results.

## Limitations and Future Improvements

- Replace the single MongoDB aggregate with separate transactional inventory, order and outbox records.
- Add production-grade session management, infrastructure authentication, TLS and secret management.
- Deploy replicated services with failure recovery and backpressure handling.
- Integrate a real payment provider with secure webhook verification and payment reconciliation.
- Add CI/CD and cloud deployment using AWS, ECR and EKS.
- Benchmark checkout throughput, latency and cache effectiveness under realistic workloads.

The current target is a local educational system, not a production-ready payment platform. Event delivery can repeat, external email delivery is not exactly-once, and the single-broker/worker setup is not highly available. AWS/EKS deployment is a future enhancement, not part of the documented local stack.

## Author

**Satyakam Mohanty** — Computer Science and Engineering

[GitHub](https://github.com/Satya-1818-afk) · [LinkedIn](https://www.linkedin.com/in/satyakam-mohanty-7b82b9361/)
