# Setup Guide — AttendX

Complete guide from zero to a working attendance system.

---

## Quick Start (5 minutes)

```bash
git clone https://github.com/YOUR_USERNAME/attendx-smart-attendance.git
cd attendx-smart-attendance
cp .env.example .env
# Edit .env with your settings
npm install
docker compose up -d            # Start PostgreSQL
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev                     # Open http://localhost:3000
```

Login: `admin@attendx.dev` / `password123`

---

## Prerequisites

### Software

| Tool | Min. Version | Install Command / Link |
|------|-------------|----------------------|
| Node.js | 20 LTS | https://nodejs.org or `nvm install 20` |
| npm | 10 | Bundled with Node.js |
| Docker | 24 | https://docker.com or `apt install docker.io` |
| Docker Compose | 2.24 | Bundled with Docker Desktop; or `apt install docker-compose-plugin` |
| Git | 2.40 | https://git-scm.com |
| Arduino IDE | 2.x | https://www.arduino.cc/en/software |
| PostgreSQL client (optional) | 16+ | `apt install postgresql-client` |

### Hardware

See [HARDWARE.md](HARDWARE.md) for the full bill of materials. Minimum:
- ESP32 DevKit V1
- MFRC522 RFID Reader
- 3× LEDs (green, red, yellow) + 3× 220Ω resistors
- Active buzzer
- Breadboard + jumper wires
- 2–3 RFID cards/tags (13.56 MHz)
- USB data cable

### Network

- Wi-Fi router with **2.4 GHz** band enabled (ESP32 does not support 5 GHz)
- Server and ESP32 on the same network (or server must be internet-accessible)

---

## Step 1: Clone and Configure

```bash
git clone https://github.com/YOUR_USERNAME/attendx-smart-attendance.git
cd attendx-smart-attendance
```

### Environment File

```bash
cp .env.example .env
```

Edit `.env`:

```ini
# Required: PostgreSQL connection string
DATABASE_URL="postgresql://attendx:attendx_password@localhost:5432/attendx_db?schema=public"

# Required: Secret for JWT token signing
AUTH_SECRET="generate-a-random-64-char-string-here"
```

Generate a secure `AUTH_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
# Example output: 7f3b8c1a2e4d6f9a0b2c4e5f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6
```

Copy this value into `AUTH_SECRET` in `.env`.

---

## Step 2: Start PostgreSQL

### Using Docker (Recommended for Development)

```bash
docker compose up -d
```

Verify PostgreSQL is healthy:

```bash
docker compose ps
```

Output should show:
```
NAME                    IMAGE               STATUS
nayra-postgres-1        postgres:17-alpine  Up (healthy)
```

Test the connection:

```bash
docker compose exec postgres psql -U attendx -d attendx_db -c "SELECT 1 AS test;"
# Should return: 1
```

### Using an Existing PostgreSQL Instance

If you already have PostgreSQL running:

1. Create the database and user:
```sql
CREATE USER attendx WITH PASSWORD 'attendx_password';
CREATE DATABASE attendx_db OWNER attendx;
GRANT ALL PRIVILEGES ON DATABASE attendx_db TO attendx;
```

2. Update `DATABASE_URL` in `.env` accordingly.

---

## Step 3: Install Dependencies

```bash
npm install
```

This installs:
- Next.js 16.2.12 with Turbopack
- Prisma 7.9.0 with PostgreSQL driver adapter
- Tailwind CSS 4
- Zod 4 for validation
- bcryptjs for password hashing
- jsonwebtoken for JWT sessions
- Recharts for dashboard charts
- Vitest for testing

---

## Step 4: Database Migration

```bash
# Generate Prisma client from schema
npx prisma generate

# Run migrations to create all tables
npx prisma migrate dev --name init
```

Expected output:
```
Your database is now in sync with your schema.
✔ Generated Prisma Client (7.x.x) to ./src/generated/prisma
```

Verify tables:

```bash
docker compose exec postgres psql -U attendx -d attendx_db -c "\dt"
```

Should list: `Attendance`, `AuditLog`, `ClassSession`, `Department`, `Device`, `Enrollment`, `Faculty`, `RFIDCard`, `Student`, `Subject`, `SystemSetting`, `User`

---

## Step 5: Seed the Database

```bash
npm run prisma:seed
```

Expected output:
```
Seeding database...
  Created admin user: admin@attendx.dev
  Created faculty users (3)
  Created departments (3)
  Created subjects (6)
  Created students (6)
  Created RFID cards (6)
  Created devices (2)
  Created enrollments
  Created sessions
  Created attendance records

Seed complete!
```

### Seeded Accounts

| Role | Email | Password | Details |
|------|-------|----------|---------|
| **Admin** | admin@attendx.dev | password123 | Full system access |
| **Faculty** | dr.sharma@attendx.dev | password123 | Computer Science |
| **Faculty** | ms.verma@attendx.dev | password123 | Electronics |
| **Faculty** | prof.singh@attendx.dev | password123 | Mathematics |
| **Student** | aarav.m@attendx.dev | password123 | ECE-2023-001 |
| **Student** | priya.k@attendx.dev | password123 | ECE-2023-002 |
| **Student** | rohan.s@attendx.dev | password123 | CS-2023-001 |
| **Student** | ananya.r@attendx.dev | password123 | CS-2023-002 |
| **Student** | ishaan.p@attendx.dev | password123 | MATH-2023-001 |
| **Student** | divya.n@attendx.dev | password123 | MATH-2023-002 |

### Seeded Departments

| Name | Code |
|------|------|
| Computer Science Engineering | CSE |
| Electronics & Communication | ECE |
| Mathematics | MATH |

---

## Step 6: Start the Development Server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

### Quick Verification

| URL | Expected Result |
|-----|----------------|
| http://localhost:3000 | Landing page with "AttendX" branding |
| http://localhost:3000/login | Login form |
| http://localhost:3000/login (authenticated) | Redirect to dashboard |
| http://localhost:3000/admin | Login → Admin dashboard (if authenticated) |
| http://localhost:3000/login?redirect=/admin | Login then redirect to /admin |
| http://localhost:3000/not-found | Custom 404 page |
| http://localhost:3000/unauthorized | Access denied page |

---

## Step 7: Verify Login

### As Admin

1. Open http://localhost:3000/login
2. Email: `admin@attendx.dev`
3. Password: `password123`
4. You should be redirected to the Admin Dashboard
5. **Dashboard components:**
   - Stat cards (total students, active sessions, faculty, attendance rate)
   - Attendance trend bar chart (last 7 days)
   - Low-attendance students list (>25% absent)
   - Recent sessions table

### As Faculty

1. Logout → Login as `dr.sharma@attendx.dev`
2. Redirected to Faculty Dashboard
3. Navigate: **Sessions** → Start a session (select subject + device)
4. Navigate: **Live** → See scans in real-time (polls every 5s)

### As Student

1. Logout → Login as `aarav.m@attendx.dev`
2. Redirected to Student Dashboard
3. Navigate: **Attendance** → View your attendance records

---

## Step 8: Register a Device

1. Login as **Admin** (admin@attendx.dev)
2. Click **Devices** in the sidebar
3. Click **Register Device**
4. Fill in:
   - **Name:** "ECE Lab Room 101 Reader"
   - **Device ID:** `ATTEND-001`
   - **Location:** "2nd Floor, ECE Department"
5. Click **Generate & Copy Key**
6. **Save the key immediately** — it will not be shown again.
7. Update `firmware/attendx-rfid/config.h` with this key.

---

## Step 9: Assign RFID Cards

1. Login as **Admin**
2. Click **Students** → Select a student (e.g., "Aarav Mehta")
3. In the student detail page, find the **RFID Cards** section
4. Click **Assign RFID Card**
5. Tap the card on the ESP32 reader (or enter UID manually)
6. The card is now associated with the student

**Manual UID entry:**
1. Use the diagnostic firmware to read the card UID
2. Copy the UID from Serial Monitor
3. Paste into the "UID" field in the admin panel

---

## Step 10: Take Attendance (Full End-to-End Flow)

### 10.1 Faculty Starts a Session

1. Login as **Faculty** (dr.sharma@attendx.dev)
2. Click **Sessions** → **New Session**
3. Select:
   - **Subject:** Data Structures (CS201)
   - **Device:** ATTEND-001
4. Click **Start Session**
5. The session is now active. Students can tap their cards.

### 10.2 Students Tap Cards

1. Student approaches ESP32 terminal
2. Taps RFID card on MFRC522 antenna (hold flat, 3–5 cm away)
3. Expected feedback:
   - **Green LED** + **short beep**: Attendance marked successfully
   - **Yellow LED** + **double beep**: Already marked (duplicate)
   - **Red LED** + **long beep**: Error (unregistered card, network issue, etc.)
4. On the faculty **Live** page, the scan appears within 5 seconds

### 10.3 Faculty Ends Session

1. Go to **Sessions** → Click the active session
2. Click **End Session**
3. Session is marked COMPLETED. No more attendance can be recorded.

### 10.4 View Reports

1. **Faculty**: Go to **Reports** → Select session → Download CSV
2. **Admin**: Go to **Reports** → Filter by department/subject/date → Export
3. CSV includes: Student Name, Roll No, Status, Timestamp, Device, Session

---

## Step 11: ESP32 Firmware Setup

### 11.1 Install Arduino IDE

Download and install Arduino IDE 2.x from https://www.arduino.cc/en/software

### 11.2 Add ESP32 Board Support

1. File → Preferences
2. "Additional Boards Manager URLs" → Add:
   ```
   https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
   ```
3. Tools → Board → Boards Manager
4. Search "ESP32" → Install "ESP32 by Espressif Systems" (version 3.0+)

### 11.3 Install Libraries

Tools → Manage Libraries → Search and install:

| Library | Version | Author |
|---------|---------|--------|
| **MFRC522** | 1.4+ | GithubCommunity |
| **ArduinoJson** | 7+ | Benoit Blanchon |
| **Adafruit GFX** | Latest | Adafruit (only if using OLED) |
| **Adafruit SSD1306** | Latest | Adafruit (only if using OLED) |

### 11.4 Configure Firmware

```bash
# Copy template
cp firmware/attendx-rfid/config.example.h firmware/attendx-rfid/config.h
```

Edit `config.h`:

```cpp
#define WIFI_SSID      "your-2.4ghz-network-name"
#define WIFI_PASSWORD  "your-wifi-password"
#define API_BASE_URL   "http://192.168.1.100:3000/api"   // Update to your server IP
#define DEVICE_ID      "ATTEND-001"                        // From Step 8
#define DEVICE_API_KEY "key-from-step-8"                   // From Step 8
```

### 11.5 Verify and Upload

1. Open `firmware/attendx-rfid/attendx-rfid.ino` in Arduino IDE
2. **Verify** (✓ button) — should compile without errors
3. **Upload** (→ button) — flashes to ESP32

### 11.6 Monitor

1. Tools → Serial Monitor (Ctrl+Shift+M)
2. Set baud rate to **115200**
3. You should see:
   - ESP32 boot messages
   - Wi-Fi connection status
   - "Ready" state
   - Card scans (tap a card to test)

---

## Step 12: First-Use Checklist

- [ ] Server is running — `curl http://localhost:3000` returns HTML
- [ ] Login works — all 3 roles accessible
- [ ] Admin can see dashboard with stats
- [ ] Device registered and API key generated
- [ ] ESP32 is connected to Wi-Fi
- [ ] RFID card reading works (diagnostic firmware)
- [ ] Device → API communication works (tap card → see HTTP 200)
- [ ] Student attendance visible in dashboard
- [ ] Faculty can start/stop sessions
- [ ] CSV reports can be downloaded
- [ ] Dark/light theme toggle works
- [ ] Mobile view is usable

---

## Step 13: Production Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed production deployment guides for:
- Vercel (recommended)
- Self-hosted with Docker
- Cloud VM with PM2 + Nginx

---

## Command Reference

### Development

```bash
npm run dev          # Start dev server with Turbopack
npm run build        # Production build
npm run start        # Start production server
npm run lint         # Run ESLint
npm test             # Run Vitest tests
npm run test:ci      # Run tests then build
```

### Database

```bash
npm run prisma:generate   # Generate Prisma client
npm run prisma:migrate    # Run database migrations
npm run prisma:seed       # Seed with sample data
npm run prisma:studio     # Open Prisma Studio (GUI DB browser)
npm run db:setup          # Migrate + seed (one command)
```

### Docker

```bash
npm run docker:up         # Start PostgreSQL
npm run docker:down       # Stop PostgreSQL
docker compose logs -f    # View logs
```

### ESP32

```bash
# No npm commands — use Arduino IDE
# Firmware located at:
#   firmware/attendx-rfid/          (production)
#   firmware/esp32-diagnostic/      (diagnostic)
```

---

## File Structure Reference

```
attendx-smart-attendance/
├── firmware/
│   ├── attendx-rfid/
│   │   ├── attendx-rfid.ino        # Production firmware
│   │   ├── config.example.h        # Configuration template
│   │   └── config.h                # Actual configuration (gitignored)
│   └── esp32-diagnostic/
│       └── esp32-diagnostic.ino    # Hardware test firmware
├── prisma/
│   ├── schema.prisma               # Database schema
│   └── seed.ts                     # Sample data seeder
├── src/
│   ├── app/
│   │   ├── (dashboard)/            # Role-based dashboard layouts
│   │   ├── admin/                  # Admin pages (11 routes)
│   │   ├── faculty/                # Faculty pages (5 routes)
│   │   ├── student/                # Student pages (2 routes)
│   │   ├── api/                    # REST API handlers (24 routes)
│   │   ├── login/                  # Login page
│   │   └── landing/                # Landing page
│   ├── components/                 # Reusable components
│   ├── lib/                        # Utilities (auth, prisma, utils, etc.)
│   └── schemas/                    # Zod validation schemas
├── docs/                           # Documentation
├── tests/                          # Vitest test files
├── docker-compose.yml              # PostgreSQL container
├── Dockerfile                      # Production container image
├── next.config.ts                  # Next.js config + security headers
└── proxy.ts                        # Edge auth middleware
```
