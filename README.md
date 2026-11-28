# Lotus Academy LMS & Language School

Comprehensive learning management system for Lotus Academy (No. 188, Welipenna Road, Aluthgama, Sri Lanka).

## Architecture

- **Frontend**: Angular 19 application (`angular-frontend/`) running at **`http://localhost:4200`** (proxying `/api` and `/api/v1` to `:3000`)
- **Primary Backend API**: Express REST API (`server.ts`) running at **`http://localhost:3000`**
- **Microservices Cluster**: Spring Boot 3.3.5 + Spring Cloud Gateway (`backend/`, ports **`8080–8084`**)
- **Database**: Local PostgreSQL 17 (`localhost:5432`, database **`lotus_academy`**) synchronized with `data/db.json`

## Quick Start

### Option 1: Full-Stack One-Click Launcher (Frontend + Express + Spring Boot + PostgreSQL)
Double-click:
- **`START-ALL-SERVERS.bat`**

### Option 2: Express + Angular + PostgreSQL Launcher
Double-click:
- **`START-LMS.bat`** (or right-click `START-LMS.ps1` -> "Run with PowerShell")

### Option 3: Individual Service Launchers
- **`database\start-postgres.ps1`**: Starts local PostgreSQL 17 on `localhost:5432` (pass `-ApplySchema` to apply `database\lotus_academy_postgres.sql`, `-Stop` to stop)
- **`run-backend.bat`**: Ensures PostgreSQL is running and starts Express API backend on `http://localhost:3000`
- **`run-frontend.bat`**: Starts Angular 19 frontend on `http://localhost:4200`
- **`backend\run-all-services.ps1`**: Starts the Spring Boot microservices cluster (`8080–8084`)

### Option 4: Terminal
```bash
npm run server       # Starts Express backend API on http://localhost:3000
npm run dev:angular  # Starts Angular Frontend on http://localhost:4200
```
