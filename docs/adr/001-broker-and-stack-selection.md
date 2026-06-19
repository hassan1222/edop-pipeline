# Architectural Decision Record (ADR)

## ADR-001: Broker and Stack Selection for the Enterprise Distributed Order Pipeline (EDOP)

### Status
Accepted

### Context
The EDOP system is a highly resilient, event-driven microservices ecosystem for processing high-volume transactions. 
A key requirement is that all components must run natively on the host OS (Windows) without containerization (no Docker).
The system requires:
1. A messaging backbone (Apache Kafka or RabbitMQ) for asynchronous processing.
2. A relational database (PostgreSQL) for transactional order and inventory storage.
3. A caching/distributed locking engine (Redis) for real-time stock checks and rate-limiting.
4. Search engine (Elasticsearch) for fuzzy search.
5. Observability suite (Prometheus and Grafana) for monitoring.

### Decision & Justification

#### 1. Messaging Backbone: RabbitMQ vs. Apache Kafka
We select **RabbitMQ** as the messaging backbone for the following reasons:
- **Native OS Simplicity (Windows)**: Setting up Apache Kafka natively on Windows requires installing Java, managing Zookeeper/KRaft, and dealing with Windows-specific file path issues for commit logs. RabbitMQ, on the other hand, runs cleanly on Erlang and has a first-class Windows installer with a built-in Service manager.
- **Routing Capabilities**: RabbitMQ's exchange-queue binding topology (Direct, Topic, and Fanout exchanges) is highly suited for microservice workflows (e.g. routing `order.created` to `inventory` and `notification` services, routing rollback events, etc.) without requiring complex consumer group routing logic.
- **Management Console**: RabbitMQ comes with a built-in web-based management UI (`localhost:15672`), making local development, inspection of queues, and event tracking straightforward.

#### 2. Caching & Rate-Limiting: Redis
- Redis is chosen as the in-memory cache and locking mechanism.
- It will be used for API rate-limiting in the Gateway (token bucket algorithm) and fast inventory availability checks in the Inventory Service to prevent redundant DB hits.

#### 3. Database: PostgreSQL
- PostgreSQL will be the source of truth for persistent data.
- We will implement **Optimistic Concurrency Control (OCC)** using a `version` column in the `inventory` table. This prevents double-allocation of stock during high concurrent checkout volumes.

#### 4. Search Engine: Elasticsearch
- Used for indexing products and orders.
- Provides fuzzy matching capability for product catalogs and order searches.
- Handled by a dedicated search service that consumes events to keep the Elasticsearch index in sync with PostgreSQL.

#### 5. Observability: Prometheus & Grafana
- Prometheus will scrape metrics exported from the microservices (e.g., Express middleware tracking API latency and custom counters tracking business metrics).
- Grafana will visualize these metrics in a dashboard including:
  - Revenue per minute (calculated from completed order values).
  - Consumer lag (retrieved from RabbitMQ metrics).
  - Error rates (percentage of HTTP 5xx responses or failed payment events).

### Consequences
- **Erlang Dependency**: The system requires Erlang installed on the host machine to run RabbitMQ.
- **No Event Replay by Default**: Unlike Kafka, which keeps messages on disk indefinitely, RabbitMQ deletes messages once consumed and acknowledged. To address this, our Saga pattern and persistent DB records will act as the source of truth, and Elasticsearch will store queryable history.
- **Port Management**: Running all microservices and databases natively requires careful port planning to avoid local conflicts. The default ports are:
  - Gateway: 8000
  - Order Service: 8001
  - Inventory Service: 8002
  - Payment Service: 8003
  - Notification Service: 8004
  - Search Service: 8005
  - PostgreSQL: 5432
  - RabbitMQ: 5672 (AMQP) & 15672 (Management HTTP)
  - Redis: 6379
  - Elasticsearch: 9200
  - Prometheus: 9090
  - Grafana: 3000
  - React Frontend: 5173
