/*
 * AttendX - ESP32 RFID Attendance Terminal
 *
 * Reads RFID UID from MFRC522, sends to backend API,
 * and provides LED/buzzer/OLED feedback.
 *
 * Board:    ESP32 DevKit V1 (30-pin)
 * RFID:     MFRC522 (SPI)
 * Display:  SSD1306 OLED 128x64 (I2C, optional)
 *
 * Wiring:
 *   MFRC522 -> ESP32
 *   SDA     -> GPIO 5
 *   SCK     -> GPIO 18
 *   MOSI    -> GPIO 23
 *   MISO    -> GPIO 19
 *   RST     -> GPIO 27
 *   3.3V    -> 3.3V
 *   GND     -> GND
 *
 * IMPORTANT: MFRC522 uses 3.3V logic. Do NOT connect to 5V.
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include <MFRC522.h>
#include <SPI.h>
#include "config.h"

#ifdef OLED_ENABLED
#if OLED_ENABLED
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
#define OLED_RESET -1
Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);
#endif
#endif

MFRC522 rfid(RFID_SS_PIN, RFID_RST_PIN);
WiFiClientSecure wifiClient;
HTTPClient http;

unsigned long lastScanTime = 0;
String lastUID = "";
bool apiAvailable = false;

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println(F("\n\n=== AttendX RFID Terminal ==="));

  initPins();
  initSPI();
  initRFID();
  initDisplay();
  initWiFi();
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    reconnectWiFi();
    delay(100);
    return;
  }

  if (!rfid.PICC_IsNewCardPresent()) {
    delay(50);
    return;
  }

  if (!rfid.PICC_ReadCardSerial()) {
    delay(50);
    return;
  }

  String uid = readUID();
  Serial.print(F("Card UID: "));
  Serial.println(uid);

  if (isDuplicateScan(uid)) {
    Serial.println(F("Duplicate scan ignored"));
    indicateDuplicate();
    rfid.PICC_HaltA();
    return;
  }

  lastUID = uid;
  lastScanTime = millis();
  sendAttendance(uid);

  rfid.PICC_HaltA();
}

void initPins() {
  pinMode(LED_GREEN_PIN, OUTPUT);
  pinMode(LED_RED_PIN, OUTPUT);
  pinMode(LED_YELLOW_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);

  digitalWrite(LED_GREEN_PIN, LOW);
  digitalWrite(LED_RED_PIN, LOW);
  digitalWrite(LED_YELLOW_PIN, LOW);
  digitalWrite(BUZZER_PIN, LOW);
}

void initSPI() {
  SPI.begin(RFID_SCK_PIN, RFID_MISO_PIN, RFID_MOSI_PIN, RFID_SS_PIN);
  Serial.println(F("SPI initialized"));
}

void initRFID() {
  rfid.PCD_Init();
  byte version = rfid.PCD_ReadRegister(MFRC522::VersionReg);
  if (version == 0x00 || version == 0xFF) {
    Serial.println(F("WARNING: MFRC522 not detected! Check wiring."));
  } else {
    Serial.print(F("MFRC522 version: 0x"));
    Serial.println(version, HEX);
  }
}

void initDisplay() {
#ifdef OLED_ENABLED
#if OLED_ENABLED
  Wire.begin(OLED_SDA_PIN, OLED_SCL_PIN);
  if (display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    display.clearDisplay();
    display.setTextSize(1);
    display.setTextColor(SSD1306_WHITE);
    display.setCursor(0, 0);
    display.println(F("AttendX"));
    display.println(F("Ready"));
    display.display();
    Serial.println(F("OLED initialized"));
  } else {
    Serial.println(F("OLED not found"));
  }
#endif
#endif
}

void initWiFi() {
  Serial.print(F("Connecting to Wi-Fi"));
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 40) {
    delay(500);
    Serial.print(".");
    attempts++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println(F("\nWi-Fi connected"));
    Serial.print(F("IP: "));
    Serial.println(WiFi.localIP());
    apiAvailable = true;
    showDisplay("AttendX", "Wi-Fi Connected", "");
  } else {
    Serial.println(F("\nWi-Fi connection failed"));
    showDisplay("AttendX", "Wi-Fi Failed", "Check config");
  }
}

void reconnectWiFi() {
  Serial.println(F("Wi-Fi disconnected. Reconnecting..."));
  WiFi.disconnect();
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    attempts++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println(F("Wi-Fi reconnected"));
    apiAvailable = true;
  }
}

String readUID() {
  String uid = "";
  for (byte i = 0; i < rfid.uid.size; i++) {
    if (rfid.uid.uidByte[i] < 0x10) uid += "0";
    uid += String(rfid.uid.uidByte[i], HEX);
  }
  uid.toUpperCase();
  return uid;
}

bool isDuplicateScan(String uid) {
  return (uid == lastUID && (millis() - lastScanTime) < SCAN_DEBOUNCE_MS);
}

void sendAttendance(String uid) {
  if (!apiAvailable) {
    Serial.println(F("API not available"));
    showDisplay("AttendX", "Network Error", "Check connection");
    indicateError();
    return;
  }

  String url = String(API_BASE_URL) + "/device/attendance";
  wifiClient.setInsecure();

  http.begin(wifiClient, url);
  http.addHeader("Content-Type", "application/json");
  http.addHeader("X-API-Key", DEVICE_API_KEY);
  http.setTimeout(API_TIMEOUT_MS);

  String payload = "{\"rfidUid\":\"" + uid + "\",\"deviceId\":\"" + DEVICE_ID + "\"}";
  Serial.print(F("POST "));
  Serial.println(url);
  Serial.print(F("Body: "));
  Serial.println(payload);

  int httpCode = http.POST(payload);

  if (httpCode > 0) {
    String response = http.getString();
    Serial.print(F("HTTP "));
    Serial.print(httpCode);
    Serial.print(F(": "));
    Serial.println(response);
    handleResponse(response);
  } else {
    Serial.print(F("HTTP error: "));
    Serial.println(http.errorToString(httpCode).c_str());
    showDisplay("AttendX", "Network Error", "Server unreachable");
    indicateError();
  }

  http.end();
}

void handleResponse(String json) {
  StaticJsonDocument<256> doc;
  DeserializationError error = deserializeJson(doc, json);

  if (error) {
    Serial.print(F("JSON parse error: "));
    Serial.println(error.c_str());
    indicateError();
    return;
  }

  bool success = doc["success"] | false;
  const char* code = doc["code"] | "";
  const char* message = doc["message"] | "";
  const char* studentName = doc["student"]["name"] | "";
  const char* rollNumber = doc["student"]["rollNumber"] | "";

  if (success) {
    Serial.print(F("Attendance marked for: "));
    Serial.print(studentName);
    Serial.print(F(" ("));
    Serial.print(rollNumber);
    Serial.println(F(")"));
    showDisplay(studentName, rollNumber, "ATTENDANCE MARKED");
    indicateSuccess();
  } else if (strcmp(code, "ALREADY_MARKED") == 0) {
    showDisplay(studentName, rollNumber, "ALREADY MARKED");
    indicateDuplicate();
  } else {
    Serial.print(F("Error: "));
    Serial.println(message);
    showDisplay("AttendX", "Error", message);
    indicateError();
  }
}

void showDisplay(const char* line1, const char* line2, const char* line3) {
#ifdef OLED_ENABLED
#if OLED_ENABLED
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(0, 0);
  display.println(F("  AttendX"));
  display.println();
  display.setTextSize(1);
  display.println(line1);
  display.println(line2);
  display.setTextSize(1);
  display.print(F("  "));
  display.println(line3);
  display.display();
#endif
#endif
}

void indicateSuccess() {
  digitalWrite(LED_GREEN_PIN, HIGH);
  tone(BUZZER_PIN, 2000, 150);
  delay(200);
  noTone(BUZZER_PIN);
  delay(800);
  digitalWrite(LED_GREEN_PIN, LOW);
}

void indicateDuplicate() {
  digitalWrite(LED_YELLOW_PIN, HIGH);
  for (int i = 0; i < 2; i++) {
    tone(BUZZER_PIN, 1500, 80);
    delay(100);
    noTone(BUZZER_PIN);
    delay(100);
  }
  delay(600);
  digitalWrite(LED_YELLOW_PIN, LOW);
}

void indicateError() {
  digitalWrite(LED_RED_PIN, HIGH);
  tone(BUZZER_PIN, 1000, 400);
  delay(500);
  noTone(BUZZER_PIN);
  delay(1000);
  digitalWrite(LED_RED_PIN, LOW);
}
