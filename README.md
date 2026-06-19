# Enterprise Distributed Order Pipeline (EDOP)

Enterprise Distributed Order Pipeline (EDOP) is a highly resilient, event-driven microservices ecosystem designed to handle high-volume transactions with robust concurrency controls, caching, fuzzy search indexing, and real-time observability. 

This repository implements a complete end-to-end checkout pipeline running natively on the host OS without requiring Docker.

---

## 🏗️ System Architecture

The following diagram illustrates the flow of a client request through the Gateway, the asynchronous event communication over RabbitMQ, and the persistent storages:

```mermaid
graph TD
    Client[React Client / Port 5173] -->|API Requests| Gateway[API Gateway / Port 8000]
    
    subgraph Services ["Microservices (Node.js & Express)"]
        Gateway -->|Direct Proxy| OrderService[Order Service / Port 8001]
        Gateway -->|Direct Proxy| InventoryService[Inventory Service / Port 8002]
        Gateway -->|Direct Proxy| NotificationService[Notification Service / Port 8004]
        Gateway -->|Direct Proxy| SearchService[Search Service / Port 8005]
    end

    subgraph Messaging ["Message Broker (Event-Driven Backbone)"]
        RabbitMQ[RabbitMQ Broker / Port 5672]
    end

    subgraph Storage ["Databases & Cache"]
        Postgres[(PostgreSQL DB / Port 5432)]
        Redis[(Redis Cache & Locking / Port 6379)]
        Elastic[(Elasticsearch / Port 9200)]
    end

    subgraph Observability ["Observability Suite"]
        Prometheus[Prometheus / Port 9090]
        Grafana[Grafana / Port 3000]
    end

    %% Event exchanges and queues
    OrderService -.->|Publish order.created| RabbitMQ
    RabbitMQ -.->|Dispatch order.created| InventoryService
    RabbitMQ -.->|Dispatch order.created| SearchService
    
    PaymentService[Payment Service / Port 8003] -.->|Publish payment.succeeded / failed| RabbitMQ
    RabbitMQ -.->|Dispatch payment.failed| InventoryService
    RabbitMQ -.->|Dispatch payment.succeeded / failed| NotificationService
    
    %% Storage connections
    OrderService ==> Postgres
    InventoryService ==> Postgres
    InventoryService ==> Redis
    Gateway ==> Redis
    SearchService ==> Elastic
    
    %% Observability Scrapes
    Prometheus -.->|Scrape metrics| Gateway
    Prometheus -.->|Scrape metrics| OrderService
    Prometheus -.->|Scrape metrics| InventoryService
    Prometheus -.->|Scrape metrics| PaymentService
    Prometheus -.->|Scrape metrics| SearchService
    Grafana ==> Prometheus
```

---

## 🛠️ Tech Stack & Service Portfolio

| Service / Component | Port | Technology | Primary Role |
| :--- | :--- | :--- | :--- |
| **API Gateway** | `8000` | Node.js, Express, Redis | Direct routing, authentication, API rate limiting (Token Bucket via Redis). |
| **Order Service** | `8001` | Node.js, Express, PostgreSQL | Places orders, persists transactional states, publishes events. |
| **Inventory Service** | `8002` | Node.js, Express, Redis, PostgreSQL | Handles stock allocations, implements **Optimistic Concurrency Control (OCC)**, and caches stock levels. |
| **Payment Service** | `8003` | Node.js, Express | Processes payments asynchronously, simulates successes/failures, publishes payment status events. |
| **Notification Service**| `8004` | Node.js, Express, PostgreSQL | Listens for events to trigger user emails (mocked) and push notifications. |
| **Search Service** | `8005` | Node.js, Express, Elasticsearch | Indexes orders/products and provides high-performance fuzzy search matches. |
| **Frontend** | `5173` | React, Vite, CSS | Client dashboard visualization of products, inventory levels, and order histories. |
| **Shared Library** | N/A | Node.js module | Shared utilities, database connector, RabbitMQ wrapper, central logger, and metrics exporter. |

### Infrastructure Components
- **PostgreSQL (`5432`)**: Single source of truth for order, inventory, transactions, system logs, and notifications.
- **Redis (`6379`)**: In-memory store for gateway rate-limiting and fast inventory availability checks.
- **RabbitMQ (`5672`, admin: `15672`)**: Asynchronous messaging infrastructure for event dispatching and saga execution.
- **Elasticsearch (`9200`)**: Document store for catalog indexing and fast searches.
- **Prometheus (`9090`)**: Scrapes and stores timeseries metrics from each service.
- **Grafana (`3000`)**: Renders monitoring dashboards (revenue, error rates, consumer lag).

---

## 🚀 Getting Started

### 1. Prerequisites
Make sure the following services are installed and running natively on your Windows machine:
* **Node.js** (v18+)
* **PostgreSQL** (Port 5432, username: `postgres`, password: `admin`, database: `edop_db`)
* **Redis** (Port 6379)
* **RabbitMQ** (Port 5672)
* **Elasticsearch** (Port 9200)

### 2. Environment Configuration
Create a `.env` file in the root directory. You can copy the example configuration:
```bash
cp .env.example .env
```
Ensure database credentials, ports, and hosts in `.env` match your local environment.

### 3. Install Dependencies & Initialize Database
Install dependencies across all workspaces and run the database initialization script to seed catalog and inventory tables:
```bash
# Install npm packages for all workspaces
npm install

# Initialize PostgreSQL schema and seed mock data
npm run reconcile
```

### 4. Running the Pipeline
You can start the entire microservices cluster and the React frontend concurrently:
```bash
npm run dev
```

Alternatively, you can run individual services:
```bash
# Examples
npm run dev:gateway
npm run dev:order
npm run dev:frontend
```

---

## 🧪 Verification & Testing

A verification script is included in [verify.js](file:///c:/Users/user/Documents/GitHub/edop-pipeline/scripts/verify.js). This runs end-to-end integration tests: logging in, checking preferences, submitting an order, and fetching notification logs.

Run it using:
```bash
node scripts/verify.js
```

---

## 📘 Key Concepts

### Optimistic Concurrency Control (OCC)
To avoid double-allocating items during peak sales, the **Inventory Service** performs stock updates using version checks:
```sql
UPDATE inventory 
SET stock_level = stock_level - $1, version = version + 1 
WHERE product_id = $2 AND version = $3 AND stock_level >= $1;
```
If another transaction modified the same record in the meantime, the version mismatch aborts the query, and the pipeline initiates rollback logic.

### Saga Pattern & Asynchronous Rollback
When an order is created, the system reserves stock in **Inventory Service**. The **Payment Service** then attempts to process the charge. If payment fails:
1. `payment.failed` is emitted.
2. **Inventory Service** listens to this event and compensates by adding back the reserved stock level.
3. **Notification Service** alerts the user about the failure.
