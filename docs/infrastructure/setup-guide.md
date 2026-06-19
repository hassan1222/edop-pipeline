# Manual Infrastructure Setup & Verification Guide

This guide describes how to verify, configure, and manage the native services installed on your Windows machine for the Enterprise Distributed Order Pipeline (EDOP).

Since these services are already running on your host machine, you can use the commands and checks below to verify their health and configuration.

---

## 1. PostgreSQL
- **Default Port**: `5432`
- **Username**: `postgres`
- **Password**: `admin`
- **Database Name**: `edop_db` (to be created)

### Verification
You can use `pgadmin` (which you installed) or query PostgreSQL via command line using PowerShell to ensure it's responsive:
```powershell
# Test TCP connection to PostgreSQL
Test-NetConnection -ComputerName localhost -Port 5432
```

### Initial DB Setup
Connect to PostgreSQL using pgAdmin or `psql` and create the `edop_db` database:
```sql
CREATE DATABASE edop_db;
```

---

## 2. Redis
- **Default Port**: `6379`
- **Role**: API rate limiting, inventory cache, and distributed lock engine.

### Verification
Test the connection or ping the server using the Redis CLI:
```powershell
# Send PING command to Redis
& "redis-cli" ping
# Expected response: PONG
```

---

## 3. RabbitMQ
- **Default Ports**: 
  - `5672` (AMQP Broker)
  - `15672` (Management Console HTTP)
- **Default Credentials**: `guest` / `guest`

### Verification
Open your browser and navigate to:
[http://localhost:15672](http://localhost:15672)

Alternatively, you can test the port:
```powershell
Test-NetConnection -ComputerName localhost -Port 5672
```

---

## 4. Elasticsearch
- **Default Port**: `9200`
- **Role**: Order/product indexing and fuzzy search.

### Verification
Query the Elasticsearch cluster info endpoint:
```powershell
Invoke-RestMethod -Uri http://localhost:9200
```
This should return a JSON response containing the cluster name, version, and tagline ("You Know, for Search").

---

## 5. Prometheus
- **Default Port**: `9090`
- **Role**: Scraping and storing timeseries metrics from microservices.

### Verification
Open your browser and navigate to:
[http://localhost:9090](http://localhost:9090)

---

## 6. Grafana
- **Default Port**: `3000`
- **Default Credentials**: `admin` / `admin` (or custom configured)
- **Role**: Dashboard visualization of revenue, consumer lag, and error rates.

### Verification
Open your browser and navigate to:
[http://localhost:3000](http://localhost:3000)
