# Hardware Guide — AttendX RFID Terminal

## Overview

The AttendX terminal consists of an ESP32 microcontroller connected to an MFRC522 RFID reader, status LEDs, a buzzer, and an optional OLED display. When a student taps their RFID card, the terminal reads the UID and sends it to the backend server over Wi-Fi.

---

## 1. Bill of Materials (BOM)

### Required Components

| # | Component | Qty | Approx. Cost | Notes |
|---|-----------|-----|--------------|-------|
| 1 | ESP32 DevKit V1 (30-pin) | 1 | $5–8 | Main controller with built-in Wi-Fi + Bluetooth |
| 2 | MFRC522 RFID Reader Module | 1 | $3–4 | 13.56 MHz, SPI interface |
| 3 | RFID Cards / Tags (13.56 MHz) | 5–10 | $1–2 ea. | ISO 14443A compatible (MiFare, NTAG, etc.) |
| 4 | Green LED (5mm) | 1 | $0.10 | Success indication |
| 5 | Red LED (5mm) | 1 | $0.10 | Error indication |
| 6 | Yellow LED (5mm) | 1 | $0.10 | Duplicate/warning indication |
| 7 | Resistor 220Ω (1/4W) | 3 | $0.03 ea. | Current limiting for LEDs |
| 8 | Active Buzzer (3.3V, 5V) | 1 | $1–2 | Audio feedback (has internal oscillator) |
| 9 | Breadboard (830-point) | 1 | $2–3 | Prototyping |
| 10 | Jumper wires M-M (10cm) | 20 | $2 | For breadboard connections |
| 11 | Jumper wires M-F (15cm) | 10 | $2 | For MFRC522 to ESP32 |
| 12 | USB Micro Cable (data) | 1 | $2–3 | Power + programming. **Must be data-capable.** |

### Optional Components

| # | Component | Qty | Approx. Cost | Notes |
|---|-----------|-----|--------------|-------|
| 13 | SSD1306 OLED 128×64 (I2C) | 1 | $3–5 | Displays student name and status |
| 14 | 3D-printed enclosure | 1 | $2–5 | Custom case (see Section 7) |
| 15 | Proto-board / PCB | 1 | $1–3 | For permanent soldered assembly |
| 16 | Heat shrink tubing | 1 set | $1 | Insulate solder joints |
| 17 | 5V 2A USB power adapter | 1 | $5 | Dedicated power supply (not just computer) |

**Total estimated cost: ~$20 (basic) / ~$30 (with OLED + case)**

---

## 2. Component Pinout Reference

### ESP32 DevKit V1 (30-pin)

```
            ┌─────────────────────────────────┐
            │                                 │
   EN  ──── │ ● ● ● ● ● ● ● ● ● ● ● ● ● ● │ ──── 3.3V
            │                                 │
   VP  ──── │ ● ● ● ● ● ● ● ● ● ● ● ● ● ● │ ──── GND
            │                                 │
   VN  ──── │ ● ● ● ● ● ● ● ● ● ● ● ● ● ● │ ──── GND
            │                                 │
   D34 ──── │ ● ● ● ● ● ● ● ● ● ● ● ● ● ● │ ──── 5V
            │                                 │
   D35 ──── │ ● ● ● ● ● ● ● ● │ │ ● ● ● ● │ ──── D23 (MOSI)  ← MFRC522
            │                 │ │           │
   D32 ──── │ ● ● ● ● ● ● ● ● │ │ ● ● ● ● │ ──── D22 (SCL)   ← OLED (optional)
            │                                 │
   D33 ──── │ ● ● ● ● ● ● ● ● ● ● ● ● ● ● │ ──── TX0
            │                                 │
   D25 ──── │ ● ● ● ● ● ● ● ● ● ● ● ● ● ● │ ──── RX0
            │                                 │
   D26 ──── │ ● ● BUZZER                      │
            │                                 │
   D27 ──── │ ● ● RST  ← MFRC522             │
            │                                 │
   D14 ──── │ ● ● GREEN LED                  │
            │                                 │
   D12 ──── │ ● ● RED LED                    │
            │                                 │
   D13 ──── │ ● ● YELLOW LED                 │
            │                                 │
   D9  ──── │ ●                               │
            │                                 │
   D10 ──── │ ●                               │
            │                                 │
   D11 ──── │ ●                               │
            │                                 │
            └─────────────────────────────────┘
```

### MFRC522 Module Pinout

```
          ┌──────────────────────┐
          │                      │
  SDA ────│ ● ● ● ● ● ● ● ●    │
          │                      │
  SCK ────│ ● ● ● ● ● ● ● ●    │
          │                      │
  MOSI ───│ ● ● ● ● ● ● ● ●    │
          │                      │
  MISO ───│ ● ● ● ● ● ● ● ●    │
          │                      │
  IRQ ────│ ● ● ● ● ● ● ● ●    │  (not used)
          │                      │
  GND ────│ ● ● ● ● ● ● ● ●    │
          │                      │
  RST ────│ ● ● ● ● ● ● ● ●    │
          │                      │
  3.3V ──│ ● ● ● ● ● ● ● ●    │
          │                      │
          └──────────────────────┘
```

---

## 3. Wiring Diagram

### Full Connection Table

| MFRC522 Pin | → | ESP32 GPIO | Wire Colour (suggested) |
|---------------|---|------------|------------------------|
| SDA (SS) | → | GPIO 5 | Orange |
| SCK | → | GPIO 18 | Yellow |
| MOSI | → | GPIO 23 | Green |
| MISO | → | GPIO 19 | Blue |
| RST | → | GPIO 27 | Purple |
| 3.3V | → | 3.3V | Red |
| GND | → | GND | Black |

| LED | → | ESP32 GPIO | Via | Wire Colour |
|-----|---|------------|-----|-------------|
| Green (anode/long) | → | GPIO 14 | 220Ω resistor | Green |
| Red (anode/long) | → | GPIO 12 | 220Ω resistor | Red |
| Yellow (anode/long) | → | GPIO 13 | 220Ω resistor | Yellow |
| All cathodes (short) | → | GND | — | Black |

| Buzzer | → | ESP32 GPIO | Wire Colour |
|--------|---|------------|-------------|
| Positive (long pin, marked +) | → | GPIO 26 | White |
| Negative (short pin) | → | GND | Black |

| OLED (optional) | → | ESP32 GPIO | Wire Colour |
|-----------------|---|------------|-------------|
| VCC | → | 3.3V | Red |
| GND | → | GND | Black |
| SDA | → | GPIO 21 | Blue |
| SCL | → | GPIO 22 | Yellow |

### Breadboard Layout (text)

```
  ┌─────────────────────────────────────────────────────────┐
  │                                                         │
  │  +5V  ─══════════════════════════════════════════════    │
  │  GND  ─══════════════════════════════════════════════    │
  │                                                         │
  │  ┌────────┐        ┌───────────┐     ┌──────────┐      │
  │  │  ESP32  │        │  MFRC522  │     │  OLED    │      │
  │  │         │        │           │     │ (opt.)   │      │
  │  │ D5─────│────────│ SDA       │     │          │      │
  │  │ D18────│────────│ SCK       │     │ D21──────│ SDA  │
  │  │ D23────│────────│ MOSI      │     │ D22──────│ SCL  │
  │  │ D19────│────────│ MISO      │     └──────────┘      │
  │  │ D27────│────────│ RST       │                        │
  │  │ 3.3V──│────────│ 3.3V      │    ┌────────────────┐  │
  │  │ GND───│────────│ GND       │    │ LEDs           │  │
  │  │         │        └───────────┘    │                │  │
  │  │ D14────│──────── 220R ──────┤ Green LED ├─ GND  │  │
  │  │ D12────│──────── 220R ──────┤ Red LED   ├─ GND  │  │
  │  │ D13────│──────── 220R ──────┤ Yellow LED├─ GND  │  │
  │  │ D26────│──────── Buzzer + ──┤ Buzzer -  ├─ GND  │  │
  │  └────────┘                    └────────────────┘  │
  │                                                         │
  └─────────────────────────────────────────────────────────┘
```

---

## 4. Step-by-Step Assembly

### Phase 1: Breadboard Preparation

1. Place the ESP32 DevKit V1 on the breadboard straddling the centre gap. One row of pins goes on the left section, the other on the right.
2. The USB port should face outward (toward the edge of the breadboard) for easy access.
3. Connect the breadboard's +5V and GND rails:
   - **5V rail**: Connect a jumper from ESP32's 5V pin to the breadboard's red (+) rail.
   - **GND rail**: Connect a jumper from ESP32's GND pin to the breadboard's blue (−) rail.
4. ⚠️ **Important**: The ESP32 3.3V pin outputs 3.3V (NOT 5V). The breadboard 5V rail should NOT connect to 3.3V components.

### Phase 2: MFRC522 Connections

**Critical: MFRC522 operates at 3.3V ONLY. Connecting 5V will permanently destroy it.**

| Step | From (MFRC522) | To (ESP32) | Jumper |
|------|----------------|------------|--------|
| 1 | 3.3V | 3.3V pin | Red, M-F |
| 2 | GND | GND pin | Black, M-F |
| 3 | SDA (SS) | GPIO 5 | Orange, M-F |
| 4 | SCK | GPIO 18 | Yellow, M-F |
| 5 | MOSI | GPIO 23 | Green, M-F |
| 6 | MISO | GPIO 19 | Blue, M-F |
| 7 | RST | GPIO 27 | Purple, M-F |

Keep wires as short as possible (<20cm). Longer wires increase SPI signal noise and may cause intermittent reading failures.

> **Tip**: If you have M-F jumper wires, use them for the MFRC522 side (pins) → ESP32 side. If you only have M-M, insert the MFRC522 directly into the breadboard alongside the ESP32.

### Phase 3: LED Connections

LEDs have polarity:
- **Anode (long leg, +)** → connects via 220Ω resistor to GPIO
- **Cathode (short leg, −)** → connects to GND

**For each LED:**

1. Insert LED into breadboard with correct polarity.
2. Insert a 220Ω resistor from the LED's anode row to a nearby row.
3. Run a jumper from the resistor's free row to the ESP32 GPIO pin.
4. Run a jumper from the LED's cathode row to the GND rail.

| LED | GPIO | Resistor from → to |
|-----|------|-------------------|
| Green | GPIO 14 | Anode → D14 |
| Red | GPIO 12 | Anode → D12 |
| Yellow | GPIO 13 | Anode → D13 |

> **Colour code**: 220Ω = Red-Red-Black-Black-Brown (5-band) or Red-Red-Brown-Gold (4-band).

### Phase 4: Buzzer Connection

1. Identify the positive pin (usually longer, sometimes marked `+` or `S`).
2. Connect positive pin to GPIO 26.
3. Connect negative pin (shorter, marked `−`) to GND.
4. Active buzzers have a built-in oscillator — they produce sound when voltage is applied. Passive buzzers require a PWM signal. **This guide assumes an active buzzer.**

### Phase 5: OLED Display (Optional)

1. Connect VCC → ESP32 3.3V (not 5V!)
2. Connect GND → GND
3. Connect SDA → GPIO 21
4. Connect SCL → GPIO 22

The default I2C address is `0x3C` for most SSD1306 modules. Some use `0x3D` — see Troubleshooting if the display stays blank.

### Phase 6: Pre-Power Verification

Use a multimeter in continuity mode to check:

- [ ] No short between 3.3V and GND
- [ ] No short between 5V and GND
- [ ] MFRC522 3.3V pin → ESP32 3.3V (continuity)
- [ ] MFRC522 GND → ESP32 GND (continuity)
- [ ] All GND connections share continuity (LED cathodes, buzzer −, MFRC522 GND, ESP32 GND)
- [ ] Resistor values: each LED → GPIO path has ~220Ω

### Phase 7: Power-On

1. Connect ESP32 to computer via USB data cable.
2. The onboard blue LED (GPIO 2) should flash briefly.
3. Open Arduino IDE → Tools → Serial Monitor → 115200 baud.
4. Expected output:
```
=== AttendX RFID Terminal ===
SPI initialized
MFRC522 version: 0x92
Wi-Fi connected
IP: 192.168.x.x
```
5. If nothing appears: the USB cable may be **charge-only**. Replace with a data-capable USB cable.

---

## 5. Software Setup

### 5.1 Arduino IDE Setup

1. **Install Arduino IDE** 2.x from https://www.arduino.cc/en/software
2. **Add ESP32 board support:**
   - File → Preferences → "Additional Boards Manager URLs"
   - Add: `https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json`
   - Tools → Board → Boards Manager → Search "ESP32" → Install "ESP32 by Espressif Systems" version 3.0+
3. **Install required libraries:**
   - Tools → Manage Libraries → Search and install:
     - **MFRC522** by GithubCommunity (v1.4+)
     - **ArduinoJson** by Benoit Blanchon (v7+)
     - **Adafruit GFX** by Adafruit (if using OLED)
     - **Adafruit SSD1306** by Adafruit (if using OLED)
4. **Select board:** Tools → Board → ESP32 Arduino → ESP32 Dev Module
5. **Select port:** Tools → Port → COM# (Windows) or /dev/ttyUSB# (Linux/Mac)
6. **Configure settings:**
   - Upload Speed: 921600
   - Flash Size: 4MB
   - Partition Scheme: Default 4MB
   - Core Debug Level: None

### 5.2 Configuration File

Copy `config.example.h` to `config.h` in the `firmware/attendx-rfid/` directory:

```bash
cp firmware/attendx-rfid/config.example.h firmware/attendx-rfid/config.h
```

Edit `config.h`:

```c
// ===== Wi-Fi =====
#define WIFI_SSID      "your-2.4ghz-network-name"   // ESP32 only supports 2.4 GHz
#define WIFI_PASSWORD  "your-wifi-password"

// ===== Backend API =====
#define API_BASE_URL   "http://192.168.1.100:3000/api"  // or https://yourdomain.com/api
#define API_PORT       443

// ===== Device Credentials =====
#define DEVICE_ID      "ATTEND-001"     // Must match device in admin panel
#define DEVICE_API_KEY "key-generated-by-admin-panel"
```

### 5.3 Generate a Device API Key

1. Start the web application (see SETUP.md).
2. Login as **Admin** (admin@attendx.dev / password123).
3. Navigate to **Devices** → **Register Device**.
4. Enter:
   - Name: e.g., "ECE Block Room 101"
   - Device ID: `ATTEND-001`
   - Location: e.g., "2nd Floor, ECE Department"
5. Click **Generate & Copy Key**.
6. Paste the generated key into `config.h` as `DEVICE_API_KEY`.

> ⚠️ The API key is shown only once. If lost, revoke and regenerate.

### 5.4 Flash the Firmware

1. Open `firmware/attendx-rfid/attendx-rfid.ino` in Arduino IDE.
2. Verify `config.h` is complete and correct.
3. Click **Verify** (✓) to compile.
4. Click **Upload** (→) to flash to ESP32.
5. Monitor output via Serial Monitor (Tools → Serial Monitor, 115200 baud).

### 5.5 First-Time Calibration

1. After flashing, the ESP32 will:
   - Connect to Wi-Fi (blinking built-in LED)
   - Display IP address in Serial Monitor
   - Turn on yellow LED briefly (ready state)
2. Test RFID reading:
   - Hold an RFID card flat against the MFRC522 antenna
   - The green LED should flash briefly
   - Serial Monitor shows: `Card UID: A1B2C3D4`
3. If the card is not registered in the system:
   - Yellow LED blinks twice
   - Backend returns `CARD_NOT_REGISTERED`
4. If attendance is marked:
   - Green LED lights for ~1 second
   - Short beep from buzzer
   - OLED shows student name (if configured)

---

## 6. Testing Procedures

### 6.1 Diagnostic Firmware

Before running the full production firmware, use the diagnostic firmware to isolate hardware issues:

1. Open `firmware/esp32-diagnostic/esp32-diagnostic.ino`.
2. Upload to ESP32.
3. Open Serial Monitor (115200 baud).
4. The diagnostic firmware tests:
   - **SPI bus**: Initialisation and MFRC522 detection
   - **Card reading**: UID, card type, SAK, size
   - **LED**: Built-in LED blinks on card detection
5. **Expected output:**
```
=================================
  AttendX Diagnostic Firmware
  ESP32 + MFRC522 RFID Test
=================================

Initialising SPI... OK
Initialising MFRC522... Version: 0x92 [OK]
Ready to read cards.

------------------
Card #1
  UID:       A1B2C3D4
  Type:      MIFARE 1KB
  SAK:       0x08
  Size:      4 bytes
------------------
```

If MFRC522 returns version `0x00` or `0xFF`, the wiring is incorrect or the module is damaged. Re-check connections.

### 6.2 Production Firmware Test Sequence

| Step | Action | Expected LED | Expected Buzzer | Serial Output |
|------|--------|-------------|-----------------|---------------|
| 1 | Power on | Yellow on → off | None | Boot messages |
| 2 | Connect Wi-Fi | Yellow on → off | None | "Wi-Fi connected" + IP |
| 3 | Tap unregistered card | Yellow blink ×2 | 2 short beeps | "CARD_NOT_REGISTERED" |
| 4 | Tap registered card (active session) | Green on (1s) | 1 short beep | "ATTENDANCE_MARKED" + name |
| 5 | Tap same card again | Yellow on (1s) | 2 short beeps | "ALREADY_MARKED" |
| 6 | Tap during network failure | Red on (1s) | 1 long beep | "Network Error" |

### 6.3 Card Read Range

- Expected range: **3–5 cm** from antenna surface
- Best results: card held flat, centred on the antenna coil
- Through plastic/wood: range may drop to 1–3 cm
- Through metal: **will not work** — keep away from metallic surfaces

### 6.4 Wi-Fi Range Test

| Scenario | Expected Result |
|----------|----------------|
| ESP32 in same room as router | Immediate connection (<2s) |
| 1 wall between (drywall) | Connection in 2–5s |
| 2+ walls or concrete | May fail — use Wi-Fi extender |
| 5 GHz network | **ESP32 does not support 5 GHz** |
| Enterprise Wi-Fi (WPA2-Enterprise) | Not supported in this firmware version |

---

## 7. Enclosure Design

### 7.1 Recommended Dimensions

| Component | Width | Depth | Height |
|-----------|-------|-------|--------|
| ESP32 + breadboard | 65 mm | 55 mm | 20 mm |
| MFRC522 (mounted) | 50 mm | 50 mm | 15 mm |
| Terminal (all-in-one) | 100 mm | 80 mm | 40 mm |

### 7.2 3D Printing (STL Design Guidelines)

A custom 3D-printed enclosure should include:

1. **Base tray** (100×80×5 mm) with mounting holes for:
   - ESP32 (two M2 screw holes, 15 mm spacing)
   - MFRC522 (four M2 holes, 40×40 mm pattern)
   - Breadboard (sticky pad zone)

2. **Top cover** (100×80×35 mm) with cutouts for:
   - **OLED window**: 30×15 mm rectangular opening
   - **LED lenses**: three 5 mm circular holes
   - **Buzzer vent**: 10 mm circular hole with grille
   - **USB access**: 10×5 mm slot (side or back)
   - **RFID antenna area**: top surface thinned to 2 mm for better read range

3. **Wall mount** (optional): Keyhole slots on back for screw mounting

### 7.3 Material Recommendations

| Material | Pros | Cons |
|----------|------|------|
| PLA+ (3D print) | Cheap, easy to print, rigid | Not UV-resistant (paint for outdoor) |
| PETG (3D print) | Stronger, better UV resistance | Slightly harder to print |
| Acrylic (laser cut) | Professional look, fast | Requires laser cutter |
| ABS (3D print) | Durable, heat resistant | Requires enclosure, fumes |
| ABS junction box (off-the-shelf) | IP-rated, professional | Less customisation |

### 7.4 Assembly Tips

- Use M2 brass inserts for screw holes (heat-set into plastic).
- Apply a 2mm adhesive foam pad under the MFRC522 to prevent short circuits.
- Route antenna cable away from metal components.
- Leave a 5mm gap between the RFID antenna and any metal in the enclosure.
- Add a strain-relief zip tie for the USB cable.

### 7.5 Mounting Options

| Location | Method | Notes |
|----------|--------|-------|
| Classroom wall | Screw into wall anchors | Height: 120 cm (comfortable tap) |
| Lecturer's desk | Freestanding | Add rubber feet |
| Gate/entrance | Flush-mount in wall | Requires IP-rated enclosure |
| Mobile cart | Battery-powered | See Section 8.2 |

---

## 8. Advanced Topics

### 8.1 Reducing RFID Read Failures

| Cause | Solution |
|-------|----------|
| Card held at angle | Hold flat, directly on antenna |
| Distance too far | Reduce gap to <5 cm |
| Interference from metal | Keep away from metal surfaces |
| SPI noise | Shorten jumper wires (<20 cm) |
| Weak power supply | Use 5V 2A adapter, not computer USB |
| Card damaged | Try a different card |
| MFRC522 defective | Run diagnostic firmware to verify |

### 8.2 Battery Power (Portable Terminal)

| Component | Spec |
|-----------|------|
| Battery type | 18650 Li-Ion × 2 (3.7V each, in series for 7.4V) |
| Voltage regulator | LM2596 buck converter, set to 5V output |
| Capacity | 3000–5000 mAh (runs ~8–12 hours) |
| Charging module | TP4056 with protection |
| Power switch | SPST toggle, rated 2A+ |

**Wiring:**
```
Battery (7.4V) → LM2596 (set to 5V) → ESP32 5V pin
                                        → MFRC522 3.3V (via ESP32 onboard regulator)
```

### 8.3 Networking for Production

| Scenario | Recommendation |
|----------|---------------|
| Single classroom | ESP32 connects to existing classroom Wi-Fi |
| Multiple classrooms | One ESP32 per room, all on same VLAN |
| Campus-wide | Dedicated IoT SSID (2.4GHz only, isolated VLAN) |
| Remote location | Cellular LTE gateway + cloud server |
| No internet | Local server on same LAN (offline-capable) |

### 8.4 ESP32 Troubleshooting Hardware Issues

| Symptom | Likely Cause | Check |
|---------|-------------|-------|
| No serial output | USB cable is charge-only | Use data cable |
| Serial shows gibberish | Baud rate mismatch | Set 115200 in Serial Monitor |
| ESP32 resets in loop | Power insufficient | Use 5V 2A supply |
| Brownout detected | Voltage drops during Wi-Fi | Add 470µF capacitor near 5V/GND |
| MFRC522 always reads 0x00 | Wrong SPI pins in config.h | Verify SS/SCK/MOSI/MISO match wiring |
| MFRC522 reads intermittently | Loose jumper | Reseat all connections |
| OLED stays blank | Wrong I2C address | Run I2C scanner sketch |
| LED always on | Wrong polarity circuit | Check resistor and cathode → GND |
| No Wi-Fi connection | Router is 5GHz only | ESP32 needs 2.4GHz |

---

## 9. Safety Guidelines

1. **Always disconnect power** before making or changing connections.
2. **MFRC522 is 3.3V only** — a 5V connection will destroy it.
3. **Use current-limiting resistors** for LEDs — never connect an LED directly to a GPIO pin.
4. **Keep the breadboard away from conductive surfaces** (metal desks, foil, etc.).
5. **Do not hot-plug SPI devices** — power off before connecting/disconnecting MFRC522.
6. **The ESP32 can get warm** during sustained operation. Ensure ventilation in the enclosure.
7. **For wall-mounted installations**, use a UL-listed 5V power adapter.

---

## 10. Quick Reference Card

### Wiring Summary (Laminated Cheat Sheet)

```
MFRC522   →  ESP32
SDA       →  D5
SCK       →  D18
MOSI      →  D23
MISO      →  D19
RST       →  D27
3.3V      →  3.3V
GND       →  GND

Green LED → D14 (+220Ω)
Red LED   → D12 (+220Ω)
Yellow LED→ D13 (+220Ω)
All GND   →  GND

Buzzer +  → D26
Buzzer -  → GND

OLED VCC  → 3.3V
OLED GND  → GND
OLED SDA  → D21
OLED SCL  → D22
```

### Start-up Sequence

1. Power on → Yellow LED (booting)
2. Yellow LED off → Wi-Fi connecting
3. Yellow LED blink → Wi-Fi connected
4. Ready → all LEDs off, OLED shows "AttendX Ready" (if configured)
