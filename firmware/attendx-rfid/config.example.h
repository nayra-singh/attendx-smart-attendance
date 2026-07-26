#ifndef CONFIG_H
#define CONFIG_H

// Wi-Fi Configuration
#define WIFI_SSID "YOUR_WIFI_SSID"
#define WIFI_PASSWORD "YOUR_WIFI_PASSWORD"

// Backend API Configuration
#define API_BASE_URL "YOUR_API_URL"
#define DEVICE_ID "YOUR_DEVICE_ID"
#define DEVICE_SECRET "YOUR_DEVICE_SECRET"

// MFRC522 Pin Configuration (ESP32)
#define RFID_SS_PIN 5   // SDA/SS
#define RFID_RST_PIN 27 // RST
#define RFID_SCK_PIN 18 // SCK
#define RFID_MOSI_PIN 23 // MOSI
#define RFID_MISO_PIN 19 // MISO

// LED Pins
#define LED_GREEN_PIN 14
#define LED_RED_PIN 12
#define LED_YELLOW_PIN 13

// Buzzer Pin
#define BUZZER_PIN 26

// OLED Display (I2C) - optional
#define OLED_SDA_PIN 21
#define OLED_SCL_PIN 22

// Timing
#define SCAN_DEBOUNCE_MS 2000
#define API_TIMEOUT_MS 10000
#define WIFI_RETRY_INTERVAL_MS 30000

#endif
