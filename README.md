# Smart Wet & Dry Waste Segregation — دليل التشغيل والربط السريع

هذه الحزمة تدعم **Arduino Uno** (بدون أي قطع إضافية) أو **ESP32 / ESP8266** عبر **3 حساسات Ultrasonic (HC-SR04)** + **حساس رطوبة** + **سيرفو**.

---

## طريقتين لتوصيل Arduino Uno بالموقع بدون شراء أي قطع إضافية

### الطريقة 1: توصيل USB مباشر بالموقع (الأسرع — بدون Blynk أو برامج إضافية)
1. افتح ملف [`firmware/arduino_uno_smart_waste/arduino_uno_smart_waste.ino`](firmware/arduino_uno_smart_waste/arduino_uno_smart_waste.ino) في Arduino IDE وارفعه على Arduino Uno (يستخدم مكتبة `<Servo.h>` المدمجة فقط).
2. اترك كابل الـ USB موصل بين اللابتوب والأردوينو (واغلق Serial Monitor في Arduino IDE).
3. افتح الموقع في Chrome أو Edge: `https://smart-wet-dry-waste-dashboard.vercel.app` (أو [`index.html`](index.html)).
4. اضغط أعلى الشاشة على زر **`USB مباشر`** واختر منفذ الـ Arduino — هتتحكم في السيرفو وتقرأ الحساسات لايف فوراً!

### الطريقة 2: التحكم من أي مكان عبر الإنترنت (USB-to-Blynk Bridge)
1. ارفع نفس كود [`arduino_uno_smart_waste.ino`](firmware/arduino_uno_smart_waste/arduino_uno_smart_waste.ino) على الـ Arduino Uno.
2. أنشئ Template و Device على `blynk.cloud` (راجع [`BLYNK_SETUP_GUIDE.md`](BLYNK_SETUP_GUIDE.md)) وانسخ `BLYNK_AUTH_TOKEN`.
3. وصّل الأردوينو باللابتوب وشغّل [`start_usb_bridge.bat`](start_usb_bridge.bat) والصق الـ `Auth Token` — اللابتوب هينقل البيانات لـ Blynk Cloud فورياً.
4. افتح الموقع أو تطبيق Blynk على الموبايل واضغط **`Blynk مباشر`** لتتحكم عن بُعد من أي جهاز.

---

## خريطة التوصيل (مطابقة للدائرة)

| المكوّن | Arduino Uno | ESP32 | ESP8266 |
| :--- | :---: | :---: | :---: |
| **Ultrasonic #1 (المدخل)** `TRIG / ECHO` | `12 / 11` | `32 / 34` | `D7 / D2` |
| **Ultrasonic #2 (سلة الرطب)** `TRIG / ECHO` (`V0`) | `10 / 9` | `25 / 26` | `D0 / D5` |
| **Ultrasonic #3 (سلة الجاف)** `TRIG / ECHO` (`V1`) | `7 / 6` | `27 / 14` | `D4 / D6` |
| **Soil Moisture Sensor (SIG / AO)** (`V2`) | `A0` | `GPIO 35` | `A0` |
| **Servo Motor SG90** (`V5`) | `Pin 8` | `GPIO 13` | `D1` |

*(في حالة استخدام ESP32/ESP8266 بدلاً من Uno: عدّل أول 5 سطور في [`firmware/config.h`](firmware/config.h) وارفع [`firmware/smart_waste_blynk.ino`](firmware/smart_waste_blynk.ino)).*

---

## جدول الـ Virtual Pins (`V0`–`V9`)

| Pin | النوع | النطاق | الوظيفة |
| :---: | :--- | :---: | :--- |
| `V0` | Integer | `0–100` | نسبة امتلاء سلة الرطب (Wet Fill %) |
| `V1` | Integer | `0–100` | نسبة امتلاء سلة الجاف (Dry Fill %) |
| `V2` | Integer | `0–100` | قراءة حساس الرطوبة (%) |
| `V3` | String | - | نوع آخر نفاية (`Wet` / `Dry` / `Idle`) |
| `V4` | Integer | `0–1` | وضع التشغيل (`0` = تلقائي Auto / `1` = يدوي Manual) |
| `V5` | Integer | `0–2` | وضع السيرفو (`0` = منتصف 90° / `1` = رطب 30° / `2` = جاف 150°) |
| `V6` | Integer | `0–1` | تشغيل/إيقاف النظام (`1` = يعمل / `0` = متوقف) |
| `V7` | Integer | `0–99999` | عداد النفايات الرطبة |
| `V8` | Integer | `0–99999` | عداد النفايات الجافة |
| `V9` | Integer | `0–1` | تصفير العدادات (Reset) |
