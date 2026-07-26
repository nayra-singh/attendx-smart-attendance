/*
 * AttendX - ESP32 RFID Diagnostic Firmware
 *
 * Purpose: Verify MFRC522 + ESP32 hardware works before
 * introducing Wi-Fi and backend complexity.
 *
 * Tests:
 * 1. MFRC522 detection
 * 2. Card detection
 * 3. UID reading
 *
 * Board: ESP32 DevKit V1
 * Wiring: See config section below
 */

#include <SPI.h>
#include <MFRC522.h>

// ===== CONFIGURATION =====
// Verify these pins match your wiring
#define RFID_SS_PIN  5   // SDA/SS
#define RFID_RST_PIN 27  // RST
#define RFID_SCK_PIN 18  // SCK
#define RFID_MOSI_PIN 23 // MOSI
#define RFID_MISO_PIN 19 // MISO

// LED indicators (optional)
#define LED_PIN 2        // Built-in LED on most ESP32 dev boards
// =========================

MFRC522 rfid(RFID_SS_PIN, RFID_RST_PIN);
unsigned long cardCount = 0;

void setup() {
  Serial.begin(115200);
  delay(1000);
  Serial.println(F("\n\n================================="));
  Serial.println(F("  AttendX Diagnostic Firmware"));
  Serial.println(F("  ESP32 + MFRC522 RFID Test"));
  Serial.println(F("================================="));
  Serial.println();

  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, LOW);

  // Test 1: SPI
  Serial.print(F("Initialising SPI... "));
  SPI.begin(RFID_SCK_PIN, RFID_MISO_PIN, RFID_MOSI_PIN, RFID_SS_PIN);
  Serial.println(F("OK"));

  // Test 2: MFRC522
  Serial.print(F("Initialising MFRC522... "));
  rfid.PCD_Init();
  delay(100);

  byte version = rfid.PCD_ReadRegister(MFRC522::VersionReg);
  Serial.print(F("Version: 0x"));
  Serial.print(version, HEX);

  if (version == 0x00 || version == 0xFF) {
    Serial.println(F(" [FAIL] - MFRC522 not detected!"));
    Serial.println(F("Check wiring:"));
    Serial.println(F("  SDA/SS  -> GPIO 5"));
    Serial.println(F("  SCK     -> GPIO 18"));
    Serial.println(F("  MOSI    -> GPIO 23"));
    Serial.println(F("  MISO    -> GPIO 19"));
    Serial.println(F("  RST     -> GPIO 27"));
    Serial.println(F("  3.3V    -> 3.3V"));
    Serial.println(F("  GND     -> GND"));
    Serial.println(F(""));
    Serial.println(F("Also verify MFRC522 gets 3.3V, NOT 5V."));
  } else {
    Serial.println(F(" [OK] - MFRC522 detected"));
    Serial.println(F("Ready to read cards."));
  }
  Serial.println();
}

void loop() {
  digitalWrite(LED_PIN, LOW);

  if (!rfid.PICC_IsNewCardPresent()) {
    delay(100);
    return;
  }

  if (!rfid.PICC_ReadCardSerial()) {
    delay(100);
    return;
  }

  cardCount++;

  // Read UID
  String uid = "";
  for (byte i = 0; i < rfid.uid.size; i++) {
    if (rfid.uid.uidByte[i] < 0x10) uid += "0";
    uid += String(rfid.uid.uidByte[i], HEX);
  }
  uid.toUpperCase();

  // Get card type
  MFRC522::PICC_Type piccType = rfid.PICC_GetType(rfid.uid.sak);
  String cardType = rfid.PICC_GetTypeName(piccType);

  // Blink LED on detection
  digitalWrite(LED_PIN, HIGH);

  // Print results
  Serial.println(F("------------------"));
  Serial.print(F("Card #"));
  Serial.println(cardCount);
  Serial.print(F("  UID:       "));
  Serial.println(uid);
  Serial.print(F("  Type:      "));
  Serial.println(cardType);
  Serial.print(F("  SAK:       0x"));
  Serial.println(rfid.uid.sak, HEX);
  Serial.print(F("  Size:      "));
  Serial.print(rfid.uid.size);
  Serial.println(F(" bytes"));
  Serial.println(F("------------------"));
  Serial.println();
  Serial.println(F("Tap another card or tap this card again."));
  Serial.println();

  // Halt card
  rfid.PICC_HaltA();

  delay(500);
  digitalWrite(LED_PIN, LOW);
}
