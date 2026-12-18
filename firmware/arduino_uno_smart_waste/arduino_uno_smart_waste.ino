/*
 * Smart Wet & Dry Waste Segregation System - Arduino Uno Firmware
 * Exact pinout matching the project wiring diagram (NO external libraries needed):
 *   - Ultrasonic #1 (Inlet detection) : TRIG = 12, ECHO = 11
 *   - Ultrasonic #2 (Wet Bin V0)      : TRIG = 10, ECHO = 9
 *   - Ultrasonic #3 (Dry Bin V1)      : TRIG = 7,  ECHO = 6
 *   - Soil Moisture Sensor (V2)       : SIG  = A0
 *   - Servo Motor SG90 (V5)           : PWM  = 8
 *
 * Works directly with:
 *   1) The live website "USB Direct" (Web Serial API at 115200 baud)
 *   2) The local USB-to-Blynk Bridge (bridge/usb_blynk_bridge.mjs) for internet/Blynk control
 */

#include <Servo.h>

// Exact Diagram Pins
#define INLET_TRIG_PIN     12
#define INLET_ECHO_PIN     11

#define WET_TRIG_PIN       10
#define WET_ECHO_PIN       9

#define DRY_TRIG_PIN       7
#define DRY_ECHO_PIN       6

#define MOISTURE_PIN       A0
#define SERVO_PIN          8

// Calibration Constants (adjust if needed)
#define INLET_DETECT_DIST_CM 15.0f  // Trigger sort when waste is <= 15 cm in front of Inlet #1
#define BIN_HEIGHT_CM        35.0f  // Distance from bin ultrasonic to bottom when empty
#define BIN_FULL_DIST_CM      5.0f  // Distance when bin is 100% full

#define MOISTURE_DRY_ADC   1023     // Arduino Uno 10-bit ADC in dry air
#define MOISTURE_WET_ADC    350     // Arduino Uno 10-bit ADC in wet waste
#define MOISTURE_THRESHOLD   45     // >= 45% classified as Wet
#define MOISTURE_INVERTED  false    // Set true if raw ADC rises when wet

// Servo Angles
#define ANGLE_CENTER         90
#define ANGLE_WET            30
#define ANGLE_DRY           150

Servo sorterServo;

// Runtime State
int operatingMode = 0;   // 0 = Auto, 1 = Manual
int systemActive  = 1;   // 1 = Active, 0 = Paused
int servoPos      = 0;   // 0 = Center, 1 = Wet, 2 = Dry
int wetCount      = 0;
int dryCount      = 0;
String lastType   = "Idle";

unsigned long lastTelemetryMs = 0;
unsigned long lastAutoCheckMs = 0;
unsigned long lastSortMs      = 0;
String serialBuffer = "";

float readUltrasonicDistanceCm(int trigPin, int echoPin) {
  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);
  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);

  long duration = pulseIn(echoPin, HIGH, 25000);
  if (duration == 0) return -1.0f;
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

void moveSorter(int posCode) {
  servoPos = constrain(posCode, 0, 2);
  if (servoPos == 1) {
    sorterServo.write(ANGLE_WET);
  } else if (servoPos == 2) {
    sorterServo.write(ANGLE_DRY);
  } else {
    sorterServo.write(ANGLE_CENTER);
  }
}

void emitTelemetryJson() {
  int wetFill = readUltrasonicFillPct(WET_TRIG_PIN, WET_ECHO_PIN);
  int dryFill = readUltrasonicFillPct(DRY_TRIG_PIN, DRY_ECHO_PIN);
  int moisture = readMoisturePct();

  Serial.print(F("{\"wetFill\":"));
  Serial.print(wetFill);
  Serial.print(F(",\"dryFill\":"));
  Serial.print(dryFill);
  Serial.print(F(",\"moisture\":"));
  Serial.print(moisture);
  Serial.print(F(",\"lastType\":\""));
  Serial.print(lastType);
  Serial.print(F("\",\"mode\":"));
  Serial.print(operatingMode);
  Serial.print(F(",\"servoPos\":"));
  Serial.print(servoPos);
  Serial.print(F(",\"systemActive\":"));
  Serial.print(systemActive);
  Serial.print(F(",\"wetCount\":"));
  Serial.print(wetCount);
  Serial.print(F(",\"dryCount\":"));
  Serial.print(dryCount);
  Serial.println(F("}"));
}

void handleSerialCommand(String cmd) {
  cmd.trim();
  if (cmd.length() == 0) return;

  if (cmd.startsWith("MODE:")) {
    operatingMode = cmd.substring(5).toInt() == 1 ? 1 : 0;
    if (operatingMode == 0) {
      moveSorter(0);
    }
    emitTelemetryJson();
  } else if (cmd.startsWith("SERVO:")) {
    int requested = cmd.substring(6).toInt();
    operatingMode = 1;
    moveSorter(requested);
    emitTelemetryJson();
  } else if (cmd.startsWith("POWER:")) {
    systemActive = cmd.substring(6).toInt() == 0 ? 0 : 1;
    if (systemActive == 0) {
      moveSorter(0);
    }
    emitTelemetryJson();
  } else if (cmd.startsWith("RESET:")) {
    wetCount = 0;
    dryCount = 0;
    emitTelemetryJson();
  } else if (cmd == "PING") {
    emitTelemetryJson();
  }
}

void pollSerialCommands() {
  while (Serial.available() > 0) {
    char c = (char)Serial.read();
    if (c == '\n' || c == '\r') {
      if (serialBuffer.length() > 0) {
        handleSerialCommand(serialBuffer);
        serialBuffer = "";
      }
    } else if (serialBuffer.length() < 64) {
      serialBuffer += c;
    }
  }
}

void checkAutoSort() {
  if (systemActive == 0 || operatingMode == 1) return;
  if (millis() - lastSortMs < 2500) return;

  float inletDist = readUltrasonicDistanceCm(INLET_TRIG_PIN, INLET_ECHO_PIN);
  if (inletDist > 1.0f && inletDist <= INLET_DETECT_DIST_CM) {
    delay(250); // Brief settle for moisture contact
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

    emitTelemetryJson();
    delay(1100);
    moveSorter(0);
    emitTelemetryJson();
    lastSortMs = millis();
  }
}

void setup() {
  Serial.begin(115200);

  pinMode(INLET_TRIG_PIN, OUTPUT);
  pinMode(INLET_ECHO_PIN, INPUT);
  pinMode(WET_TRIG_PIN, OUTPUT);
  pinMode(WET_ECHO_PIN, INPUT);
  pinMode(DRY_TRIG_PIN, OUTPUT);
  pinMode(DRY_ECHO_PIN, INPUT);

  sorterServo.attach(SERVO_PIN);
  sorterServo.write(ANGLE_CENTER);

  emitTelemetryJson();
}

void loop() {
  pollSerialCommands();

  unsigned long now = millis();
  if (now - lastAutoCheckMs >= 250) {
    lastAutoCheckMs = now;
    checkAutoSort();
  }

  if (now - lastTelemetryMs >= 1000) {
    lastTelemetryMs = now;
    emitTelemetryJson();
  }
}
