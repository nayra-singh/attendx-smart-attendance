# Hardware Guide

## Bill of Materials

| Component | Qty | Approx. Cost | Purpose |
|---|---|---|---|
| ESP32 DevKit V1 (30-pin) | 1 | $5-8 | Main controller with Wi-Fi |
| MFRC522 RFID Reader | 1 | $3-4 | Read RFID cards |
| RFID Cards/Tags (13.56 MHz) | 5+ | $1-2 each | Student identification |
| Green LED | 1 | $0.10 | Success indicator |
| Red LED | 1 | $0.10 | Error indicator |
| Yellow LED | 1 | $0.10 | Duplicate/duplicate indicator |
| Resistor 220Ω | 3 | $0.05 each | LED current limiting |
| Active Buzzer (3.3V) | 1 | $1-2 | Audio feedback |
| Breadboard | 1 | $2-3 | Prototyping |
| Jumper wires (M-M, M-F) | 20+ | $2-3 | Connections |
| SSD1306 OLED 128x64 (optional) | 1 | $3-5 | Display student info |
| USB Micro cable | 1 | $2-3 | Power + programming |

## Pin Mapping

### MFRC522 → ESP32 (SPI)

| MFRC522 | ESP32 GPIO | Notes |
|---|---|---|
| SDA (SS) | GPIO 5 | Chip select |
| SCK | GPIO 18 | Serial clock |
| MOSI | GPIO 23 | Master Out Slave In |
| MISO | GPIO 19 | Master In Slave Out |
| RST | GPIO 27 | Reset |
| 3.3V | 3.3V | **Do NOT use 5V** |
| GND | GND | Common ground |

**IMPORTANT: MFRC522 operates at 3.3V logic.** Connecting to 5V may damage the module.

### LEDs → ESP32

| LED | ESP32 GPIO | Resistor |
|---|---|---|
| Green LED (anode) | GPIO 14 | 220Ω to GND |
| Red LED (anode) | GPIO 12 | 220Ω to GND |
| Yellow LED (anode) | GPIO 13 | 220Ω to GND |
| All cathodes | GND | — |

LED wiring: Anode (long leg) → GPIO pin via 220Ω resistor. Cathode (short leg) → GND.

### Buzzer → ESP32

| Buzzer | ESP32 GPIO |
|---|---|
| Positive (long pin) | GPIO 26 |
| Negative (short pin) | GND |

Active buzzer: emits tone when powered. No PWM needed.

### OLED (I2C, Optional) → ESP32

| OLED | ESP32 GPIO |
|---|---|
| VCC | 3.3V |
| GND | GND |
| SDA | GPIO 21 |
| SCL | GPIO 22 |

## Power Requirements

- ESP32: 5V via USB (provides 3.3V regulator)
- MFRC522: 3.3V (from ESP32 regulator, ~13 mA)
- LEDs: 3.3V via GPIO + resistor (~10 mA each)
- Buzzer: 3.3V (~30 mA)
- OLED: 3.3V (~20 mA)
- Total (worst case): ~120 mA — well within USB 500 mA limit

## Step-by-Step Assembly

### 1. Prepare Breadboard
Place ESP32 at one edge of breadboard so both pin rows are accessible.

### 2. Wire MFRC522
Connect jumper wires from MFRC522 pins to ESP32 as per table above. Keep wires short to reduce SPI noise.

### 3. Wire LEDs
Insert LEDs with correct polarity (long leg = anode). Connect 220Ω resistor from anode to GPIO pin. Connect cathode to GND rail.

### 4. Wire Buzzer
Connect positive to GPIO 26, negative to GND.

### 5. Wire OLED (Optional)
Connect SDA to GPIO 21, SCL to GPIO 22, VCC to 3.3V, GND to GND.

### 6. Power Check
Before connecting USB, verify:
- No 5V going to MFRC522
- GND connections are common
- LED polarity is correct

### 7. First Power-On
1. Connect ESP32 to computer via USB
2. Open Serial Monitor (115200 baud)
3. You should see boot messages
4. If nothing: check USB cable (data-capable, not charge-only)

## Testing Procedures

### RFID Test
1. Open Serial Monitor
2. Hold RFID card near MFRC522 antenna
3. Serial should display: "Card UID: XXXX"
4. If nothing: check SPI wiring, power, card type

### Wi-Fi Test
1. Configure Wi-Fi credentials in `config.h`
2. Upload firmware
3. Serial should display: "Wi-Fi connected" and IP address
4. If fails: check SSID/password, router compatibility

### API Test
1. Start the web application (`npm run dev`)
2. Ensure ESP32 and server are on same network
3. Tap card
4. Serial shows HTTP response
5. Check dashboard for attendance record

## Troubleshooting

| Problem | Likely Cause | Solution |
|---|---|---|
| MFRC522 not detected | SPI wiring wrong | Check SDA/SCK/MOSI/MISO/RST pins |
| Card not detected | Wrong card type | Use 13.56 MHz cards (not 125 kHz) |
| Card not detected | Distance too far | Hold card directly on antenna |
| Card not detected | Power insufficient | Check 3.3V connection |
| ESP32 not powering | USB cable charge-only | Use data-capable USB cable |
| Wi-Fi not connecting | Wrong credentials | Check SSID/password in config.h |
| Wi-Fi not connecting | 5GHz network | ESP32 only supports 2.4GHz |
| LED not lighting | Wrong polarity | Swap anode/cathode |
| LED not lighting | Missing resistor | Add 220Ω resistor |
| Buzzer quiet | Active vs passive | Use active buzzer (has internal oscillator) |
| OLED not working | I2C address wrong | Scan I2C address with sketch |
| API returns 401 | Wrong API key | Regenerate key in admin panel |
| API timeout | Network/firewall | Check ESP32 can reach server IP |
