#ifndef CONFIG_H
#define CONFIG_H

// ============================================================================
// 1. إعدادات Blynk و الواي فاي — عدّل الـ 5 سطور التالية فقط!
//    Edit ONLY these 5 lines from your Blynk Device Info & Wi-Fi:
// ============================================================================
#define BLYNK_TEMPLATE_ID   "YOUR_TEMPLATE_ID"
#define BLYNK_TEMPLATE_NAME "Smart Wet Dry Waste"
#define BLYNK_AUTH_TOKEN    "YOUR_BLYNK_AUTH_TOKEN"
#define BLYNK_PRINT Serial

#define WIFI_SSID           "YOUR_WIFI_SSID"
#define WIFI_PASS           "YOUR_WIFI_PASSWORD"

// ============================================================================
// 2. توصيل الـ 3 حساسات Ultrasonic + حساس الرطوبة + السيرفو (يُختار تلقائياً)
//    Auto-selected pinouts for ESP32 or ESP8266 (NodeMCU / Wemos D1 Mini)
//
//    تنبيه مهم لحماية الـ ESP (3.3V Logic):
//    حساسات HC-SR04 تعمل على 5V، لذلك يُنصح بوضع مقسّم جهد (مقاومة 1kΩ + 2kΩ)
//    على أطراف الـ ECHO لحماية مداخل الـ ESP32 / ESP8266.
// ============================================================================
#if defined(ESP32)
  // Ultrasonic #1: اكتشاف وجود نفاية عند المدخل (بديل الـ IR)
  #define INLET_TRIG_PIN     32
  #define INLET_ECHO_PIN     34    // Input-only GPIO (مثالي لـ ECHO)

  // Ultrasonic #2: قياس امتلاء سلة الرطب (Wet Bin -> V0)
  #define WET_TRIG_PIN       25
  #define WET_ECHO_PIN       26

  // Ultrasonic #3: قياس امتلاء سلة الجاف (Dry Bin -> V1)
  #define DRY_TRIG_PIN       27
  #define DRY_ECHO_PIN       14

  // حساس الرطوبة التناظري (ADC1 الآمن مع Wi-Fi -> V2) والسيرفو (V5)
  #define MOISTURE_PIN       35
  #define SERVO_PIN          13

  #define MOISTURE_DRY_ADC   4095  // ESP32 12-bit ADC in dry air
  #define MOISTURE_WET_ADC   1800  // ESP32 12-bit ADC in wet contact

#elif defined(ESP8266)
  // Ultrasonic #1: اكتشاف وجود نفاية عند المدخل
  #define INLET_TRIG_PIN     D7    // GPIO13
  #define INLET_ECHO_PIN     D2    // GPIO4

  // Ultrasonic #2: قياس امتلاء سلة الرطب (Wet Bin -> V0)
  #define WET_TRIG_PIN       D0    // GPIO16
  #define WET_ECHO_PIN       D5    // GPIO14

  // Ultrasonic #3: قياس امتلاء سلة الجاف (Dry Bin -> V1)
  #define DRY_TRIG_PIN       D4    // GPIO2
  #define DRY_ECHO_PIN       D6    // GPIO12

  // حساس الرطوبة التناظري والسيرفو
  #define MOISTURE_PIN       A0    // Single analog pin on ESP8266
  #define SERVO_PIN          D1    // GPIO5

  #define MOISTURE_DRY_ADC   1023  // ESP8266 10-bit ADC in dry air
  #define MOISTURE_WET_ADC   450   // ESP8266 10-bit ADC in wet contact

#else
  #error "Unsupported board! Please select an ESP32 or ESP8266 board in Arduino IDE."
#endif

// ============================================================================
// 3. معايرة الحساسات والسلال (Calibration & Thresholds)
// ============================================================================
#define INLET_DETECT_DIST_CM 15.0f // المسافة القصوى (سم) أمام حساس المدخل #1 لبدء الفرز

#define BIN_HEIGHT_CM        35.0f // المسافة من حساس السلة لقاع السلة وهي فارغة (سم)
#define BIN_FULL_DIST_CM      5.0f // المسافة من الحساس لأعلى القمامة عند الامتلاء 100% (سم)

#define MOISTURE_THRESHOLD   45    // نسبة الرطوبة (%) التي يُصنف عندها العنصر كـ Wet
#define ALERT_THRESHOLD      85    // نسبة الامتلاء (%) لإرسال تنبيه bin_full على Blynk

#define MOISTURE_INVERTED    false // false: القراءة تقل مع الرطوبة (الأغلب) | true: القراءة تزيد مع الرطوبة

// زوايا السيرفو (Servo Angles)
#define ANGLE_CENTER         90
#define ANGLE_WET            30
#define ANGLE_DRY            150

#endif
