# Setup Guide

## Prerequisites

| Tool | Version | Purpose |
|---|---|---|
| Node.js | 20+ | JavaScript runtime |
| npm | 10+ | Package manager |
| Docker & Docker Compose | Latest | PostgreSQL container |
| Git | Latest | Version control |
| Arduino IDE (or PlatformIO) | Latest | ESP32 firmware |
| ESP32 board support | 3.0+ | ESP32 compilation |

## 1. Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/attendx-smart-attendance.git
cd attendx-smart-attendance
```

## 2. Install Dependencies

```bash
npm install
```

## 3. Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:
```
DATABASE_URL="postgresql://attendx:attendx_password@localhost:5432/attendx_db?schema=public"
AUTH_SECRET="generate-a-random-64-char-string-here"
```

Generate a secure AUTH_SECRET:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## 4. Start PostgreSQL

```bash
docker compose up -d postgres
```

Verify:
```bash
docker compose ps
```

## 5. Run Database Migration

```bash
npx prisma migrate dev --name init
```

## 6. Seed Database

```bash
npm run prisma:seed
```

Expected output:
```
Seeding database...
  Created admin user: admin@attendx.dev
  Created faculty users
  Created subjects
  Created students
  Created RFID cards
  Created devices
  Created enrollments
  Created sessions
  Created attendance records

Seed complete!
```

## 7. Start Development Server

```bash
npm run dev
```

Open http://localhost:3000

## 8. Verify Login

Use demo credentials from the login page:
- Admin: admin@attendx.dev / password123
- Faculty: dr.sharma@attendx.dev / password123
- Student: aarav.m@attendx.dev / password123

## 9. ESP32 Setup (Arduino IDE)

1. Install Arduino IDE (https://www.arduino.cc/en/software)
2. Add ESP32 board:
   - File → Preferences → Additional Boards Manager URLs:
     `https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json`
   - Tools → Board → Boards Manager → Search "ESP32" → Install
3. Install libraries:
   - Sketch → Include Library → Manage Libraries
   - Search and install: **MFRC522** by GithubCommunity, **ArduinoJson** by Benoit Blanchon
4. Open `firmware/attendx-rfid/attendx-rfid.ino`
5. Create `firmware/attendx-rfid/config.h` from template (see HARDWARE.md)
6. Select board: Tools → Board → ESP32 Dev Module
7. Select port: Tools → Port → COM#
8. Upload

## 10. Device Registration

1. Login as Admin
2. Go to Devices → Register Device
3. Enter:
   - Name: "Room 101 Reader"
   - Device ID: "ATTEND-001"
   - Location: "ECE Block - Room 101"
4. Copy the generated API key
5. Update `config.h` with this key and Wi-Fi credentials
6. Flash ESP32

## 11. RFID Registration

1. Login as Admin
2. Go to Students → Select student → Assign RFID
3. System waits for card scan
4. Tap card on ESP32
5. ESP32 sends UID to backend
6. Card is associated with student

## 12. Attendance Session

1. Login as Faculty
2. Select subject → device → Start Session
3. Students tap cards on ESP32
4. Attendance recorded in real-time
5. Stop session when done

## Troubleshooting

| Problem | Check |
|---|---|
| PostgreSQL not connecting | Is Docker running? `docker compose ps` |
| Prisma migration fails | DATABASE_URL in .env correct? |
| ESP32 not compiling | Libraries installed? Board selected? |
| RFID not reading | Wiring correct? Card type supported? |
| 401 device error | API key matches device registration? |
