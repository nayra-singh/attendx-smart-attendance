# System Architecture

## High-Level Flow

```
┌──────────┐
│ RFID Card │
└─────┬─────┘
      │ tap
      ▼
┌──────────────┐
│  MFRC522     │  ← SPI bus
│  RFID Reader │
└──────┬───────┘
       │ UID
       ▼
┌──────────────┐
│    ESP32     │  ← Arduino firmware
│              │
│  - Read UID  │
│  - Debounce  │
│  - LED/Buzzer│
└──────┬───────┘
       │ HTTPS POST /api/device/attendance
       │ { rfidUid, deviceId }
       │ + X-API-Key header
       ▼
┌──────────────────┐
│  Next.js Route   │
│  Handler (API)   │
│                  │
│  - Auth device   │
│  - Find student  │
│  - Check session │
│  - Mark attend.  │
│  - Audit log     │
└──────┬───────────┘
       │ Prisma ORM
       ▼
┌──────────────┐
│  PostgreSQL  │
│  Database    │
└──────┬───────┘
       │
       ▼
┌──────────────────┐
│  Web Dashboard   │
│                  │
│  - React/Next.js │
│  - Tailwind CSS  │
│  - Recharts      │
│  - RBAC          │
└──────────────────┘
```

## Component Breakdown

### 1. Hardware Layer
- **ESP32 DevKit V1**: Microcontroller with Wi-Fi, reads RFID via SPI
- **MFRC522**: RFID reader module, 13.56 MHz, SPI interface
- **Passive RFID cards**: 13.56 MHz tags with unique UID
- **LEDs/Buzzer**: User feedback for scan results
- **OLED (optional)**: Display student name and status

### 2. Communication Layer
- **SPI**: Serial communication between ESP32 and MFRC522
- **Wi-Fi**: ESP32 connects to local network
- **HTTPS**: Encrypted communication between ESP32 and server

### 3. Backend (Next.js Route Handlers)
- REST API endpoints under `/api/`
- Zod validation for all inputs
- Server-side RBAC enforcement
- Device authentication via API key hashing
- Session management via JWT cookies

### 4. Database (PostgreSQL via Prisma)
- Normalized schema with 12 models
- ORM-safe queries (no raw SQL injection)
- Database-level unique constraint on `[studentId, sessionId]` for duplicate prevention
- Indexed columns for query performance

### 5. Frontend (Next.js App Router)
- React Server Components where possible
- Client components for interactivity
- Role-based route access
- Recharts for attendance visualisation

## Design Decisions

| Decision | Rationale |
|---|---|
| Next.js single project (not separate frontend/backend) | Shared types, single deploy, simpler dev workflow |
| JWT cookies (not Auth.js) | Full control, no external dependency, simpler for this scope |
| Polling for live attendance | Simpler than WebSockets/SSE; adequate for classroom-scale |
| Prisma driver adapter | Required by Prisma 7; uses `@prisma/adapter-pg` |
| UID-only RFID | Sufficient for automation prototype; limitations documented in SECURITY.md |
