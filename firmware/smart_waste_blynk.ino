/*
 * Smart Wet & Dry Waste Segregation System - Blynk IoT Firmware
 * Hardware: 3x HC-SR04 Ultrasonic (Inlet #1, Wet #2, Dry #3) + Soil Moisture + Servo
 * Supports both ESP32 and ESP8266 automatically via firmware/config.h
 *
 * Virtual Pin Contract (matches Web Dashboard & Blynk Console):
 *   V0 -> Wet Bin Fill % (0-100)
 *   V1 -> Dry Bin Fill % (0-100)
 *   V2 -> Moisture Sensor % (0-100)
 *   V3 -> Last Detected Waste ("Wet" / "Dry" / "Idle")
 *   V4 -> Operating Mode (0 = Auto, 1 = Manual)
 *   V5 -> Servo Flap Position (0 = Center 90°, 1 = Wet 30°, 2 = Dry 150°)
 *   V6 -> System Active (1 = Active, 0 = Paused)
 *   V7 -> Wet Waste Count
 *   V8 -> Dry Waste Count
 *   V9 -> Reset Counters Trigger (1 = Reset, auto-cleared to 0)
 */

// MUST be included first so BLYNK_TEMPLATE_ID / NAME / AUTH_TOKEN are defined
// before BlynkSimpleEsp32.h or BlynkSimpleEsp8266.h.
#include "config.h"

#if defined(ESP32)
  #include <WiFi.h>
  #include <WiFiClient.h>
  #include <BlynkSimpleEsp32.h>
  #include <ESP32Servo.h>
#elif defined(ESP8266)
  #include <ESP8266WiFi.h>
  #include <BlynkSimpleEsp8266.h>
  #include <Servo.h>
#endif

Servo sorterServo;
BlynkTimer timer;

// Runtime State
int operatingMode = 0;   // 0 = Auto, 1 = Manual
int systemActive  = 1;   // 1 = Active, 0 = Paused
int servoPos      = 0;   // 0 = Center, 1 = Wet, 2 = Dry
int wetCount      = 0;
int dryCount      = 0;
String lastType   = "Idle";

bool wetAlertSent = false;
bool dryAlertSent = false;
unsigned long lastSortMillis = 0;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
void moveSorter(int posCode) {
  servoPos = constrain(posCode, 0, 2);
  if (servoPos == 1) {
    sorterServo.write(ANGLE_WET);
  } else if (servoPos == 2) {
    sorterServo.write(ANGLE_DRY);
  } else {
    sorterServo.write(ANGLE_CENTER);
  }
  Blynk.virtualWrite(V5, servoPos);
}

float readUltrasonicDistanceCm(int trigPin, int echoPin) {
  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);
  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);

  long duration = pulseIn(echoPin, HIGH, 25000);
  if (duration == 0) return -1.0f; // Timeout fallback

  return duration * 0.0343f / 2.0f;
}

int readUltrasonicFillPct(int trigPin, int echoPin) {
  float distanceCm = readUltrasonicDistanceCm(trigPin, echoPin);
  if (distanceCm < 0.0f) return 0;

  float span = BIN_HEIGHT_CM - BIN_FULL_DIST_CM;
  if (span <= 0.1f) return 0;

  float pct = ((BIN_HEIGHT_CM - distanceCm) / span) * 100.0f;
  return constrain((int)round(pct), 0, 100);
}

int readMoisturePct() {
  int raw = analogRead(MOISTURE_PIN);
  long pct = MOISTURE_INVERTED
    ? map(raw, MOISTURE_WET_ADC, MOISTURE_DRY_ADC, 100, 0)
    : map(raw, MOISTURE_DRY_ADC, MOISTURE_WET_ADC, 0, 100);
  return constrain((int)pct, 0, 100);
}

// ---------------------------------------------------------------------------
// Blynk Virtual Pin Handlers
// ---------------------------------------------------------------------------
BLYNK_CONNECTED() {
  Serial.println("[BLYNK] Connected! Syncing V4, V5, V6...");
  Blynk.syncVirtual(V4, V5, V6);
}

// V4: Operating Mode (0 = Auto, 1 = Manual)
BLYNK_WRITE(V4) {
  operatingMode = param.asInt() == 1 ? 1 : 0;
  Serial.printf("[CMD] Operating Mode -> %s\n", operatingMode == 1 ? "Manual" : "Auto");
  if (operatingMode == 0) {
    moveSorter(0);
  }
}

// V5: Manual Servo Position (0 = Center, 1 = Wet, 2 = Dry)
BLYNK_WRITE(V5) {
  int requested = param.asInt();
  if (operatingMode == 1) {
    Serial.printf("[CMD] Manual Servo -> %d\n", requested);
    moveSorter(requested);
  }
}

// V6: System Active / Pause
BLYNK_WRITE(V6) {
  systemActive = param.asInt() == 0 ? 0 : 1;
  Serial.printf("[CMD] System Active -> %d\n", systemActive);
  if (systemActive == 0) {
    moveSorter(0);
  }
}

// V9: Reset Counters
BLYNK_WRITE(V9) {
  if (param.asInt() == 1) {
    wetCount = 0;
    dryCount = 0;
    Serial.println("[CMD] Counters reset to 0");
    Blynk.virtualWrite(V7, wetCount);
    Blynk.virtualWrite(V8, dryCount);
    Blynk.virtualWrite(V9, 0); // Clear trigger back to 0
  }
}

// ---------------------------------------------------------------------------
// Periodic Tasks (BlynkTimer)
// ---------------------------------------------------------------------------
void sendTelemetry() {
  int wetFill = readUltrasonicFillPct(WET_TRIG_PIN, WET_ECHO_PIN);
  int dryFill = readUltrasonicFillPct(DRY_TRIG_PIN, DRY_ECHO_PIN);
  int moisture = readMoisturePct();

  Blynk.virtualWrite(V0, wetFill);
  Blynk.virtualWrite(V1, dryFill);
  Blynk.virtualWrite(V2, moisture);
  Blynk.virtualWrite(V3, lastType);
  Blynk.virtualWrite(V7, wetCount);
  Blynk.virtualWrite(V8, dryCount);

  Serial.printf("[TELEMETRY] WetFill=%d%% DryFill=%d%% Moisture=%d%% Counts=(W:%d,D:%d)\n",
                wetFill, dryFill, moisture, wetCount, dryCount);

  // Trigger bin_full event once per fill cycle
  if (wetFill >= ALERT_THRESHOLD && !wetAlertSent) {
    Blynk.logEvent("bin_full", "Wet waste bin is almost full!");
    wetAlertSent = true;
    Serial.println("[ALERT] Sent bin_full event for Wet Bin");
  } else if (wetFill < 70) {
    wetAlertSent = false;
  }

  if (dryFill >= ALERT_THRESHOLD && !dryAlertSent) {
    Blynk.logEvent("bin_full", "Dry waste bin is almost full!");
    dryAlertSent = true;
    Serial.println("[ALERT] Sent bin_full event for Dry Bin");
  } else if (dryFill < 70) {
    dryAlertSent = false;
  }
}

void checkAutoSort() {
  if (systemActive == 0 || operatingMode == 1) return;
  if (millis() - lastSortMillis < 2500) return; // Debounce between items

  float inletDist = readUltrasonicDistanceCm(INLET_TRIG_PIN, INLET_ECHO_PIN);
  if (inletDist > 1.0f && inletDist <= INLET_DETECT_DIST_CM) {
    delay(250); // Brief settle time for moisture probe contact
    int moisture = readMoisturePct();

    if (moisture >= MOISTURE_THRESHOLD) {
      lastType = "Wet";
      wetCount++;
      moveSorter(1);
    } else {
      lastType = "Dry";
      dryCount++;
      moveSorter(2);
    }

    Serial.printf("[SORT] Inlet=%.1fcm | %s (Moisture=%d%%) -> Wet:%d Dry:%d\n",
                  inletDist, lastType.c_str(), moisture, wetCount, dryCount);

    Blynk.virtualWrite(V2, moisture);
    Blynk.virtualWrite(V3, lastType);
    Blynk.virtualWrite(V7, wetCount);
    Blynk.virtualWrite(V8, dryCount);

    delay(1100); // Allow waste to drop into selected bin
    moveSorter(0);
    lastSortMillis = millis();
  }
}

// ---------------------------------------------------------------------------
// Setup & Loop
// ---------------------------------------------------------------------------
void setup() {
  Serial.begin(115200);
  delay(200);
  Serial.println("\n=== Smart Wet & Dry Waste Segregation (3x Ultrasonic + Blynk IoT) ===");

  pinMode(INLET_TRIG_PIN, OUTPUT);
  pinMode(INLET_ECHO_PIN, INPUT);
  pinMode(WET_TRIG_PIN, OUTPUT);
  pinMode(WET_ECHO_PIN, INPUT);
  pinMode(DRY_TRIG_PIN, OUTPUT);
  pinMode(DRY_ECHO_PIN, INPUT);

  sorterServo.attach(SERVO_PIN);
  sorterServo.write(ANGLE_CENTER);

  Blynk.begin(BLYNK_AUTH_TOKEN, WIFI_SSID, WIFI_PASS);

  timer.setInterval(2000L, sendTelemetry);
  timer.setInterval(300L, checkAutoSort);
}

void loop() {
  Blynk.run();
  timer.run();
}
