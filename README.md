# AttendX — Smart RFID Attendance Management System

<p align="center">
  <img src="https://img.shields.io/badge/status-complete-brightgreen" alt="Status">
  <img src="https://img.shields.io/badge/license-MIT-blue" alt="License">
  <img src="https://img.shields.io/badge/build-passing-brightgreen" alt="Build">
  <img src="https://img.shields.io/badge/tests-22%2F22-brightgreen" alt="Tests">
</p>

An IoT-powered attendance management platform combining RFID hardware, embedded systems, and modern web technologies. Students tap RFID cards on an ESP32 terminal to mark attendance; faculty control sessions; admins manage the system; and the dashboard provides real-time analytics.

## Features

### ✅ Software Complete (48 routes, 22 tests)
- **RFID-based Attendance** — Tap-to-mark using MFRC522 + ESP32 with LED/buzzer/OLED feedback
- **Role-based Access** — Admin, Faculty, and Student dashboards with JWT authentication
- **Full CRUD APIs** — Students, faculty, departments, subjects, RFID cards, devices, sessions, attendance, enrollments
- **Analytics & Reports** — Dashboard stats, trend charts, low-attendance alerts, CSV export
- **Live Attendance** — Faculty live page with 5-second polling
- **Session Management** — Faculty-controlled start/stop with device binding
- **Device Management** — Register, rotate API keys, heartbeat monitoring
- **Audit Trail** — Complete log of attendance corrections
- **Security** — Rate limiting, CSP headers, input sanitization, bcrypt, JWT, SHA-256 device keys
- **Dark Mode** — Persistent light/dark theme toggle

### ⚠️ Hardware Verification Required (no physical hardware to test)

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16, TypeScript, React 19, Tailwind CSS 4, Recharts |
| Backend | Next.js API Routes, TypeScript, Zod validation |
| Database | PostgreSQL, Prisma 7 ORM (driver adapter) |
| Hardware | ESP32, MFRC522 RFID, LEDs, Buzzer, OLED (optional) |
| Auth | JWT-based sessions, bcrypt password hashing |
| Infra | Docker, Docker Compose |

## System Architecture

```
RFID CARD
    ↓
MFRC522
    ↓
ESP32 (Wi-Fi / HTTPS)
    ↓
REST API
    ↓
Application Server
    ↓
PostgreSQL
    ↓
Web Dashboard
```

## Prerequisites

- Node.js 20+
- Docker & Docker Compose (for PostgreSQL)
- ESP32 DevKit V1
- MFRC522 RFID module
- RFID cards/tags (13.56 MHz)

## Quick Start

```bash
# 1. Clone and install
git clone https://github.com/YOUR_USERNAME/attendx-smart-attendance.git
cd attendx-smart-attendance
cp .env.example .env
npm install

# 2. Start PostgreSQL
docker compose up -d

# 3. Set up database
npx prisma migrate dev
npm run prisma:seed

# 4. Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Demo Credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@attendx.dev | password123 |
| Faculty | dr.sharma@attendx.dev | password123 |
| Student | aarav.m@attendx.dev | password123 |

### RFID Test UIDs

`A1B2C3D4`, `E5F6G7H8`, `I9J0K1L2`, `M3N4O5P6`, `Q7R8S9T0`

## Project Structure

```
attendx/
├── firmware/            # ESP32 Arduino firmware
│   └── attendx-rfid/
├── prisma/
│   ├── schema.prisma    # Database schema
│   └── seed.ts          # Development seed data
├── src/
│   ├── app/
│   │   ├── api/         # REST API route handlers
│   │   ├── admin/       # Admin dashboard
│   │   ├── faculty/     # Faculty dashboard
│   │   ├── student/     # Student dashboard
│   │   ├── login/       # Login page
│   │   └── page.tsx     # Landing page
│   ├── components/      # Shared React components
│   ├── lib/             # Auth, Prisma, utilities
│   ├── schemas/         # Zod validation schemas
│   └── types/           # TypeScript type definitions
├── docker-compose.yml
├── Dockerfile
└── .env.example
```

## API Endpoints

| Method | Route | Description |
|---|---|---|
| POST | /api/auth/login | Login |
| POST | /api/auth/logout | Logout |
| GET | /api/auth/me | Current user |
| GET/POST | /api/students | List/Create students |
| GET/PATCH | /api/students/:id | Get/Update student |
| POST | /api/rfid/register | Register RFID card |
| PATCH | /api/rfid/:id/revoke | Revoke RFID card |
| POST | /api/sessions | Create session |
| GET | /api/sessions | List sessions |
| GET | /api/sessions/:id | Get session |
| POST | /api/sessions/:id/stop | Stop session |
| POST | /api/device/attendance | RFID attendance (device) |
| POST | /api/device/heartbeat | Device heartbeat |
| GET | /api/attendance | List attendance |
| PATCH | /api/attendance/:id | Update attendance |
| GET | /api/analytics/dashboard | Dashboard analytics |
| GET | /api/analytics/student/:id | Student analytics |
| GET | /api/analytics/subject/:id | Subject analytics |
| GET | /api/reports/attendance | Attendance report |

## Hardware Wiring (MFRC522 + ESP32)

| MFRC522 | ESP32 |
|---|---|
| SDA (SS) | GPIO 5 |
| SCK | GPIO 18 |
| MOSI | GPIO 23 |
| MISO | GPIO 19 |
| RST | GPIO 27 |
| 3.3V | 3.3V |
| GND | GND |

**IMPORTANT:** MFRC522 operates at 3.3V logic. Do not connect to 5V.

## ESP32 Firmware Setup

1. Install Arduino IDE and ESP32 board support
2. Install required libraries: WiFi, HTTPClient, ArduinoJson, MFRC522, SPI
3. Copy `firmware/attendx-rfid/config.example.h` to `config.h`
4. Update `config.h` with your Wi-Fi credentials and API endpoint
5. Upload `attendx-rfid.ino` to your ESP32

**⚠️ Hardware integration requires physical verification.**

## RFID Security Limitations

This system reads the RFID card UID (Unique Identifier) for identification. Basic UID-only RFID can be cloned or spoofed depending on the card technology. This project is primarily an **attendance automation prototype**, not a hardened security system. See the Security section for stronger approaches.

## License

MIT — see [LICENSE](LICENSE).

---

*Built for educational and portfolio purposes.*
