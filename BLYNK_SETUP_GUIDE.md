# دليل إعداد وربط مشروع فرز النفايات الذكي مع Blynk IoT

هذا الدليل يشرح خطوة بخطوة كيفية إنشاء القالب (Template) على منصة **Blynk Cloud**، وربطه بكود الميكروكنترولر (`firmware/smart_waste_blynk.ino`) ولوحة التحكم الويب (`index.html`).

---

## 1. إنشاء Template جديد على Blynk Cloud
1. افتح موقع [Blynk Cloud](https://blynk.cloud) وسجّل الدخول.
2. من القائمة الجانبية اختر **Developer Zone** ثم **My Templates** واضغط **+ New Template**.
3. أدخل البيانات التالية:
   - **Name**: `Smart Wet Dry Waste`
   - **Hardware**: `ESP32` (أو `ESP8266` حسب المتحكم المستخدم)
   - **Connection Type**: `WiFi`
4. اضغط **Done**.

---

## 2. إعداد الـ Datastreams (Virtual Pins)
داخل الـ Template، افتح تبويب **Datastreams** -> **+ New Datastream** -> **Virtual Pin** وأضف الـ 10 متغيرات التالية بالضبط:

| Virtual Pin | الاسم (Name) | Data Type | Min | Max | Units | الوظيفة |
| :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **V0** | `Wet Bin Fill` | Integer | `0` | `100` | `%` | نسبة امتلاء سلة النفايات الرطبة |
| **V1** | `Dry Bin Fill` | Integer | `0` | `100` | `%` | نسبة امتلاء سلة النفايات الجافة |
| **V2** | `Moisture Level` | Integer | `0` | `100` | `%` | قراءة حساس الرطوبة |
| **V3** | `Last Waste Type` | String | - | - | - | نوع آخر نفاية (`Wet` / `Dry` / `Idle`) |
| **V4** | `Operating Mode` | Integer | `0` | `1` | - | وضع التشغيل (`0` تلقائي / `1` يدوي) |
| **V5** | `Servo Position` | Integer | `0` | `2` | - | وضع السيرفو (`0` منتصف / `1` رطب / `2` جاف) |
| **V6** | `System Active` | Integer | `0` | `1` | - | تشغيل/إيقاف النظام (`1` يعمل / `0` متوقف) |
| **V7** | `Wet Count` | Integer | `0` | `99999` | - | عداد النفايات الرطبة |
| **V8** | `Dry Count` | Integer | `0` | `99999` | - | عداد النفايات الجافة |
| **V9** | `Reset Counters` | Integer | `0` | `1` | - | زر تصفير العدادات |

---

## 3. تصميم داشبورد Blynk الرسمية (Web & Mobile)
### أ) داخل Blynk Web Dashboard:
1. افتح تبويب **Web Dashboard** واسحب العناصر التالية:
   - **2 × Radial Gauge**: اربط الأول بـ `V0` (Wet Fill) والثاني بـ `V1` (Dry Fill).
   - **Progress Bar / Level**: اربطه بـ `V2` (Moisture Level).
   - **Label**: اربطه بـ `V3` (Last Waste Type).
   - **2 × Switch**: الأول مربوط بـ `V6` (System Active)، والثاني بـ `V4` (Auto/Manual Mode).
   - **Segmented Switch (3 خيارات)** أو **Slider (0..2)**: مربوط بـ `V5` (Servo Position).
   - **2 × Label / Value Display**: مربوطة بـ `V7` (Wet Count) و `V8` (Dry Count).
   - **Push Button**: مربوط بـ `V9` (Reset Counters).

### ب) داخل تطبيق Blynk على الموبايل (iOS / Android):
استخدم نفس الـ Datastreams (`V0` إلى `V9`) مع Widgets مثل `Gauge` و `Value Display` و `Switch` و `Segmented Switch`.

---

## 4. تفعيل تنبيه امتلاء السلة (Bin Full Event)
1. داخل الـ Template افتح تبويب **Events & Notifications** -> **+ Add New Event**.
2. اكتب البيانات التالية:
   - **Event Name**: `Bin Full`
   - **Event Code**: `bin_full` *(مهم جداً أن يطابق الكود في الـ Firmware)*
   - **Type**: `Warning` أو `Critical`
3. فعّل خيار **Notifications** وأضف **Push Notification** ليصلك إشعار على الهاتف فور امتلاء السلة (عند وصولها لـ 85%).

---

## 5. إنشاء الجهاز والحصول على Auth Token
1. من القائمة الجانبية اختر **Devices** -> **+ New Device** -> **From template**.
2. اختر قالب `Smart Wet Dry Waste` واضغط **Create**.
3. ستظهر لك شاشة بها:
   - `BLYNK_TEMPLATE_ID`
   - `BLYNK_TEMPLATE_NAME`
   - `BLYNK_AUTH_TOKEN`
4. انسخ هذه القيم وضعها في أعلى ملف الكود [`firmware/smart_waste_blynk.ino`](firmware/smart_waste_blynk.ino)، مع تعديل اسم وباسورد الواي فاي (`ssid` و `pass`).
5. تأكد من تثبيت المكتبات التالية في Arduino IDE:
   - `Blynk` (by Volodymyr Shymanskyy)
   - `ESP32Servo`

---

## 6. ربط الداشبورد المخصصة (`index.html`) بـ Blynk
1. افتح ملف `index.html` مباشرة في المتصفح (يعمل فوراً في **وضع المحاكاة** لتجربة المشروع).
2. عندما يصبح الهاردوير متصلاً بالإنترنت:
   - اضغط على زر **إعدادات Blynk** أعلى الشاشة.
   - الصق **Blynk Auth Token** واختر السيرفر المناسب (أو اتركه `blynk.cloud`).
   - اضغط **اختبار الاتصال** للتأكد أن الجهاز Online.
   - اضغط **حفظ وتطبيق** للتحويل لوضع **Blynk مباشر**.
3. **ملاحظة مهمة**: لو فريق الهاردوير استخدم أرقام Virtual Pins مختلفة عن `V0–V9`، يمكنك تعديلها بسهولة من قسم **"تخصيص أرقام الـ Virtual Pins"** داخل نافذة الإعدادات بدون الحاجة لتعديل الكود!
