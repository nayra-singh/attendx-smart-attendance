# Troubleshooting Guide — AttendX

---

## 1. Hardware Troubleshooting

### 1.1 ESP32 Not Responding

| Symptom | Check |
|---------|-------|
| No LED, no serial output | Try a different USB cable (must be data-capable, not charge-only) |
| Serial shows garbled text | Set baud rate to **115200** in Serial Monitor |
| "Brownout detector triggered" | Power supply insufficient — use 5V 2A adapter or add 470µF capacitor |
| "rst:0x10 (RTCWDT_RTC_RESET)" | Loop caused by crash — check Serial Monitor for error messages |
| No COM port detected | Install CH340/CP2102 drivers (whichever your ESP32 board uses) |

**USB Cable Test:**
```bash
# Linux/Mac — check if device appears
lsusb | grep -i "ch340\|cp2102\|serial"

# Windows — check in Device Manager under "Ports (COM & LPT)"
```

### 1.2 MFRC522 Not Detected

**Symptom:** Serial shows `MFRC522 version: 0x00` or `0xFF` (FAIL)

**Step-by-step checks:**

1. **Verify 3.3V power:**
   - Measure voltage between MFRC522 3.3V pin and GND — should be ~3.3V
   - **MFRC522 uses 3.3V ONLY. 5V will destroy it.**

2. **Verify GND common connection:**
   - Continuity test between MFRC522 GND and ESP32 GND — should beep

3. **Verify SPI wiring:**
   ```
   Expected connection:        Quick check:
   MFRC522 SDA  → GPIO 5      D5 → SDA
   MFRC522 SCK  → GPIO 18     D18 → SCK
   MFRC522 MOSI → GPIO 23     D23 → MOSI
   MFRC522 MISO → GPIO 19     D19 → MISO
   MFRC522 RST  → GPIO 27     D27 → RST
   ```

4. **Verify correct SPI pins in `config.h`:**
   ```cpp
   #define RFID_SS_PIN   5
   #define RFID_RST_PIN  27
   #define RFID_SCK_PIN  18
   #define RFID_MOSI_PIN 23
   #define RFID_MISO_PIN 19
   ```

5. **Run diagnostic firmware:**
   Upload `firmware/esp32-diagnostic/esp32-diagnostic.ino` — tests only RFID, no Wi-Fi.

6. **Check if MFRC522 is faulty:**
   - Try with another ESP32 board (some boards have different SPI pin mapping)
   - Try a second MFRC522 module

### 1.3 RFID Cards Not Reading

**Symptom:** MFRC522 detected (version shows OK) but no cards detected.

| Cause | Solution |
|-------|----------|
| Wrong card type | Use **13.56 MHz** cards (ISO 14443A). **125 kHz** cards (blue key fobs) will NOT work. |
| Card too far | Max range is ~3–5 cm. Hold directly on the antenna coil. |
| Card held at an angle | Hold flat, parallel to the antenna surface. |
| Antenna damaged | Inspect MFRC522 PCB — the antenna traces are on the PCB itself. Cracked board = no read. |
| Interference | Keep away from metal, magnets, or other electronics. |
| Card damaged | Test with a known-working card (phone NFC tag, transit card). |
| SPI noise | Shorten jumper wires. Use shielded wire for runs >20 cm. |

**Supported card types:**
- MIFARE Classic 1K / 4K (most common)
- MIFARE Ultralight / Ultralight C
- MIFARE DESFire (UID-only mode)
- NTAG213 / NTAG215 / NTAG216
- ISO 14443A compliant cards

**Unsupported:**
- 125 kHz / EM4100 / HID Prox (different frequency)
- LEGIC (proprietary)
- iClass (different protocol)

### 1.4 LED Not Lighting

| Cause | Check |
|-------|-------|
| Wrong polarity | LED anode (long leg) → resistor → GPIO. Cathode (short leg) → GND. |
| Missing resistor | Without 220Ω, LED may still light but GPIO pin could be damaged. |
| Wrong GPIO pin | Verify in `config.h`: `LED_GREEN_PIN`, `LED_RED_PIN`, `LED_YELLOW_PIN` |
| LED burnt out | Test with 3.3V directly via 220Ω resistor |

**Quick LED test (Arduino sketch):**
```cpp
void setup() {
  pinMode(14, OUTPUT);
  digitalWrite(14, HIGH);
}
void loop() {}
```

### 1.5 Buzzer Not Working

| Symptom | Cause | Fix |
|---------|-------|-----|
| No sound at all | Wrong polarity | Swap wires (+/−) |
| Quiet hum | Passive buzzer (needs PWM) | Use **active** buzzer with internal oscillator |
| Continuous tone | Stuck GPIO state | Check firmware — buzzer should only beep briefly |
| Very quiet | Insufficient voltage | Active buzzers need ~3.3V — verify power |

### 1.6 OLED Not Working

| Symptom | Cause | Fix |
|---------|-------|-----|
| Blank screen | Wrong I2C address | Run I2C scanner; default is `0x3C`, some use `0x3D` |
| Blank screen | SDA/SCL swapped | Verify: SDA → GPIO 21, SCL → GPIO 22 |
| Faint display | Power insufficient | Ensure VCC is 3.3V (not 5V) |
| No display | Library missing | Install Adafruit GFX + Adafruit SSD1306 |
| Garbled pixels | Wrong OLED type | Check if your display is 128×64 or 128×32 |

**I2C Scanner Sketch:**
```cpp
#include <Wire.h>
void setup() {
  Wire.begin(21, 22);
  Serial.begin(115200);
  Serial.println("Scanning...");
  for (byte addr = 1; addr < 127; addr++) {
    Wire.beginTransmission(addr);
    if (Wire.endTransmission() == 0) {
      Serial.print("Found: 0x");
      Serial.println(addr, HEX);
    }
  }
}
void loop() {}
```

---

## 2. Software Troubleshooting

### 2.1 Firmware Won't Compile

| Error | Solution |
|-------|----------|
| "MFRC522.h: No such file" | Install MFRC522 library via Library Manager |
| "ArduinoJson.h: No such file" | Install ArduinoJson library via Library Manager |
| "config.h: No such file" | Copy `config.example.h` → `config.h` |
| "'WiFi' not declared" | Select ESP32 board (not Arduino Uno) |
| "Serial does not name a type" | Wrong board selected — choose ESP32 Dev Module |
| "undefined reference to `setup`" | Sketch has `setup()` and `loop()` functions defined? |
| "ESP32 board not available" | Install ESP32 board support via Boards Manager |

### 2.2 Wi-Fi Connection Issues

| Symptom | Check |
|---------|-------|
| "Wi-Fi connection failed" | SSID/password correct in `config.h`? Case-sensitive |
| Keeps reconnecting | Router too far — move ESP32 closer or add Wi-Fi extender |
| Connects but no IP | DHCP disabled on network? Set static IP in firmware |
| Connects then disconnects | Router may have client limit — free up devices |
| "/" at end of SSID | Ensure SSID string is quoted: `"my-network"` |
| Only 5 GHz shows | ESP32 is **2.4 GHz only** — verify your router has 2.4 GHz enabled |

**Adding static IP to firmware (if DHCP is broken):**
```cpp
#include <WiFi.h>
IPAddress staticIP(192, 168, 1, 200);
IPAddress gateway(192, 168, 1, 1);
IPAddress subnet(255, 255, 255, 0);
IPAddress dns(8, 8, 8, 8);

void setup() {
  WiFi.config(staticIP, gateway, subnet, dns);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
}
```

### 2.3 API Communication Errors

| HTTP Status | Error Code | Fix |
|------------|------------|-----|
| 401 | `DEVICE_UNAUTHORIZED` | API key in `config.h` doesn't match device registration. Regenerate in admin panel. |
| 401 | — | `X-API-Key` header missing or wrong format |
| 403 | `DEVICE_INACTIVE` | Device is disabled in admin panel — enable it |
| 404 | `CARD_NOT_REGISTERED` | RFID card UID not in system — register it (Admin → Students → Assign RFID) |
| 404 | `CARD_INACTIVE` | Card was revoked — issue a new one |
| 400 | `NO_ACTIVE_SESSION` | No active class session for this device — faculty must start a session |
| 400 | `STUDENT_NOT_ENROLLED` | Student not enrolled in the subject for this session — check enrollments |
| 409 | `ALREADY_MARKED` | Duplicate scan — normal behaviour (yellow LED flashes) |
| 429 | — | Too many requests — wait and try again |
| 500 | `SERVER_ERROR` | Server issue — check server logs |
| Timeout | — | Server unreachable — check network, firewall, server status |

**Debugging API calls manually:**
```bash
# Test device auth (replace KEY with actual device API key)
curl -X POST http://localhost:3000/api/device/attendance \
  -H "Content-Type: application/json" \
  -H "X-API-Key: YOUR_DEVICE_KEY" \
  -d '{"rfidUid":"A1B2C3D4","deviceId":"ATTEND-001"}'
```

### 2.4 Backend Server Issues

#### 2.4.1 Server Won't Start

| Error | Fix |
|-------|-----|
| `port 3000 already in use` | Kill the process: `npx kill-port 3000` or use different port |
| `DATABASE_URL not set` | Copy `.env.example` → `.env` and fill in values |
| `AUTH_SECRET not set` | Generate with `openssl rand -hex 32` and add to `.env` |
| `Cannot find module` | Run `npm install` |
| `PrismaClient is not configured` | Run `npx prisma generate` |
| `Module not found: @/generated/prisma` | Run `npx prisma generate` |

#### 2.4.2 Database Issues

| Error | Fix |
|-------|-----|
| `connect ECONNREFUSED` | PostgreSQL not running: `docker compose up -d` |
| `role "attendx" does not exist` | Database not initialised: run migrations |
| `relation "User" does not exist` | Run migrations: `npx prisma migrate dev` |
| `Unique constraint violation` | Duplicate email/rollNumber/UID — data conflict |
| `Database connection timeout` | Check `DATABASE_URL` in `.env` — host/port correct? |

#### 2.4.3 Login Issues

| Symptom | Cause | Fix |
|---------|-------|-----|
| "Invalid email or password" | Wrong credentials | Try demo accounts: admin@attendx.dev / password123 |
| "Invalid email or password" | User inactive | Admin must re-activate account |
| Redirected back to login | Session expired | Login again |
| "Too many attempts" | Rate limiting | Wait 60 seconds and try again |
| Blank page after login | Role-based redirect issue | Check browser console for errors |

---

## 3. Network & Firewall

### Common Network Issues

| Scenario | Solution |
|----------|----------|
| ESP32 and server on different networks | Ensure both are on the same LAN (or server is internet-accessible) |
| Server behind firewall | Allow inbound on port 3000 (dev) or 443 (production) |
| Corporate Wi-Fi (captive portal) | ESP32 can't handle captive portals — use a dedicated IoT SSID |
| Router blocks outbound connections | Allow ESP32 MAC address in router settings |
| Port 3000 blocked | Use port 80/443 with reverse proxy |
| IPv6 network | Disable IPv6 or add IPv6 support to firmware |

### Firewall Configuration (Ubuntu)

```bash
# Allow SSH
sudo ufw allow ssh

# Allow HTTP/HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Allow app port (if not using reverse proxy)
sudo ufw allow 3000/tcp

# Enable firewall
sudo ufw enable

# Check status
sudo ufw status verbose
```

---

## 4. ESP32 Debugging Over Serial

### Serial Commands (for diagnostic firmware)

The diagnostic firmware echoes all detected cards. No commands needed.

### Production Firmware Log Output

Logs are written to Serial at 115200 baud. Example healthy session:

```
=== AttendX RFID Terminal ===
SPI initialized
MFRC522 version: 0x92
OLED initialized
Connecting to Wi-Fi........
Wi-Fi connected
IP: 192.168.1.47

Card UID: A1B2C3D4
POST http://192.168.1.100:3000/api/device/attendance
Body: {"rfidUid":"A1B2C3D4","deviceId":"ATTEND-001"}
HTTP 200: {"success":true,"student":{"name":"Aarav Mehta","rollNumber":"ECE-2023-001"}}
```

### Serial Debug Tips

| Technique | How |
|-----------|-----|
| Monitor in real-time | Arduino IDE → Serial Monitor (Ctrl+Shift+M) |
| Save for later | Terminal: `screen /dev/ttyUSB0 115200 | tee esp32.log` |
| Filter noise | Grep for keywords: `tail -f /dev/ttyUSB0 | grep -E "HTTP|ERROR|Warning"` |
| Check timing | Add timestamps: `ts '%Y-%m-%d %H:%M:%.S' < /dev/ttyUSB0` |

---

## 5. Common Error Reference

### Firmware Errors

| Serial Output | Meaning | Action |
|---------------|---------|--------|
| `MFRC522 not detected` | SPI wiring or power issue | Check Section 1.2 |
| `Wi-Fi connection failed` | Router unreachable or wrong credentials | Check SSID/password, 2.4 GHz band |
| `Network Error` | API call failed | Server running? Same network? |
| `HTTP error: connection refused` | Port closed or server not running | Check `API_BASE_URL` and server status |
| `HTTP error: -1` | Connection timeout | Network issue or server overloaded |
| `JSON parse error` | Server returned unexpected response | Check server logs |

### Backend Errors

| Browser Message | Meaning | Action |
|-----------------|---------|--------|
| `429 Too Many Requests` | Rate limited | Wait 60 seconds |
| `401 Unauthorized` | Not logged in or expired session | Login again |
| `403 Forbidden` | Wrong role for this page | Check account role |
| `404 Not Found` | Wrong URL or resource deleted | Check the URL |
| `422 Validation Error` | Form data invalid | Check field formats |
| `500 Internal Server Error` | Server bug | Check server logs, report issue |
| `ERR_CONNECTION_REFUSED` | Server not running | Start the dev server or deploy |

---

## 6. Recovery Procedures

### Factory Reset ESP32

```bash
# Erase all flash
esptool.py --port COM3 erase_flash
# Re-upload firmware via Arduino IDE
```

### Reset Admin Password

Connect to the database and run:

```sql
-- Get admin user ID
SELECT id, email FROM "User" WHERE role = 'ADMIN';

-- Update password (hash generated by Node.js)
-- You'll need to generate a new bcrypt hash via the seed function
-- Or simply re-run the seed script:
npm run prisma:seed
```

### Recover from Corrupted Database

```bash
# Option 1: Reset and re-seed (safe for development)
npx prisma migrate reset --force
npm run prisma:seed

# Option 2: Restore from backup
psql -U attendx -d attendx_db < backup_20260727.sql
```

---

## 7. Getting Help

Before seeking help, gather:

1. **Serial Monitor output** — copy-paste the full boot log
2. **Wiring photo** — clear photo of breadboard showing all connections
3. **Config file** — `config.h` contents (redact secrets)
4. **Version info:**
   - ESP32 board version
   - Library versions (MFRC522, ArduinoJson)
   - Backend version (`git log --oneline -1`)

### Support Resources

| Resource | Link |
|----------|------|
| GitHub Issues | https://github.com/yourusername/attendx-smart-attendance/issues |
| MFRC522 Library Docs | https://github.com/miguelbalboa/rfid |
| ESP32 Arduino Docs | https://docs.espressif.com/projects/arduino-esp32/ |
| Prisma Docs | https://www.prisma.io/docs |
| Next.js Docs | https://nextjs.org/docs |
