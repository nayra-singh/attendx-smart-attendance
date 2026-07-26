/*
 * AttendX - ESP32 RFID Attendance Terminal
 *
 * Reads RFID UID from MFRC522, sends to backend API,
 * and provides LED/buzzer/display feedback.
 *
 * Board: ESP32 DevKit V1
 * RFID:  MFRC522 (SPI)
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
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include <MFRC522.h>
#include <SPI.h>
#include "config.h"

MFRC522 rfid(RFID_SS_PIN, RFID_RST_PIN);
WiFiClientSecure wifiClient;

unsigned long lastScanTime = 0;
String lastUID = "";
bool apiAvailable = false;

void setup() {
  Serial.begin(115200);
  Serial.println(F("\n\n=== AttendX RFID Terminal ==="));

  initPins();
  initSPI();
  initRFID();
  initWiFi();
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    reconnectWiFi();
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
}

void initRFID() {
  rfid.PCD_Init();
  rfid.PCD_DumpVersionToSerial();
  Serial.println(F("RFID reader initialized"));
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
  } else {
    Serial.println(F("\nWi-Fi connection failed"));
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
  if (uid == lastUID && (millis() - lastScanTime) < SCAN_DEBOUNCE_MS) {
    return true;
  }
  return false;
}

void sendAttendance(String uid) {
  if (!apiAvailable) {
    indicateError();
    return;
  }

  HTTPClient http;
  wifiClient.setInsecure(); // For development; use proper cert in production

  String url = String(API_BASE_URL) + "/device/attendance";
  http.begin(wifiClient, url);
  http.addHeader("Content-Type", "application/json");
  http.addHeader("X-API-Key", DEVICE_API_KEY);
  http.setTimeout(API_TIMEOUT_MS);

  String payload = "{\"rfidUid\":\"" + uid + "\",\"deviceId\":\"" + DEVICE_ID + "\"}";
  Serial.print(F("Sending: "));
  Serial.println(payload);

  int httpCode = http.POST(payload);

  if (httpCode > 0) {
    String response = http.getString();
    Serial.print(F("Response: "));
    Serial.println(response);
    handleResponse(response);
  } else {
    Serial.print(F("HTTP error: "));
    Serial.println(http.errorToString(httpCode).c_str());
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

  if (success) {
    indicateSuccess();
    const char* name = doc["student"]["name"] | "";
    const char* roll = doc["student"]["rollNumber"] | "";
    Serial.print(F("Attendance marked for: "));
    Serial.print(name);
    Serial.print(F(" ("));
    Serial.print(roll);
    Serial.println(F(")"));
  } else if (strcmp(code, "ALREADY_MARKED") == 0) {
    indicateDuplicate();
  } else {
    indicateError();
  }
}

void indicateSuccess() {
  digitalWrite(LED_GREEN_PIN, HIGH);
  digitalWrite(BUZZER_PIN, HIGH);
  delay(200);
  digitalWrite(BUZZER_PIN, LOW);
  delay(800);
  digitalWrite(LED_GREEN_PIN, LOW);
}

void indicateDuplicate() {
  digitalWrite(LED_YELLOW_PIN, HIGH);
  for (int i = 0; i < 2; i++) {
    digitalWrite(BUZZER_PIN, HIGH);
    delay(100);
    digitalWrite(BUZZER_PIN, LOW);
    delay(100);
  }
  delay(600);
  digitalWrite(LED_YELLOW_PIN, LOW);
}

void indicateError() {
  digitalWrite(LED_RED_PIN, HIGH);
  digitalWrite(BUZZER_PIN, HIGH);
  delay(500);
  digitalWrite(BUZZER_PIN, LOW);
  delay(1000);
  digitalWrite(LED_RED_PIN, LOW);
}
