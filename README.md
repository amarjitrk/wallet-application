# Wallet Application

A small full-stack wallet application built with React, Spring Boot, and MySQL.

## Stack
- Java 21, Spring Boot 3.4, Spring Web, Spring Data JPA, Bean Validation
- MySQL 8
- React 18, Vite, Material UI, Axios
- JUnit 5, Mockito, Spring Boot Test

## Features
- View wallet balance
- Credit and debit funds
- View paginated transaction history
- Prevent negative balances
- Atomic balance + transaction-history updates
- Pessimistic account-row locking to serialize concurrent balance mutations
- API validation and consistent error responses

## Architecture
`React -> REST Controller -> WalletService (@Transactional) -> JPA Repositories -> MySQL`

The account row is locked with `SELECT ... FOR UPDATE` before checking/updating its balance. This prevents two concurrent debit operations from both reading the same old balance and overdrawing the wallet. The balance update and transaction insert happen in the same database transaction.

## Run locally

### 1. Start MySQL
```bash
docker compose up -d
```
MySQL is exposed on `localhost:3306`. Database/user/password are configured in `docker-compose.yml`.

### 2. Start backend
Requires JDK 21 and Maven 3.9+ (or use the included Maven wrapper if you add one).
```bash
cd backend
mvn spring-boot:run
```
Backend: `http://localhost:8080`

The application creates a demo account with ID `1` and initial balance `1000.00` on first startup.

### 3. Start frontend
Requires Node.js 20+.
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

## API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/accounts/{accountId}` | Account balance/details |
| POST | `/api/accounts/{accountId}/credit` | Credit funds |
| POST | `/api/accounts/{accountId}/debit` | Debit funds |
| GET | `/api/accounts/{accountId}/transactions?page=0&size=10` | Paginated history |

Credit/debit request:
```json
{ "amount": 125.50, "description": "Salary" }
```

Money amounts must be positive and have at most two decimal places. Debit returns HTTP 422 when funds are insufficient. Invalid input returns HTTP 400; missing account returns HTTP 404.

## Tests
```bash
cd backend
mvn test
```
Unit tests cover credit, debit, insufficient balance, invalid amounts, and transaction persistence behavior. A repository-level locking query is included for MySQL.

## Notes / production considerations
This is intentionally a small interview exercise, not a production banking platform. A production system should additionally consider authentication/authorization, idempotency keys for retry-safe mutations, audit controls, rate limiting, reconciliation, currency support, and observability. A database constraint also protects against negative persisted balances. The demo account seeder is for local evaluation only.
