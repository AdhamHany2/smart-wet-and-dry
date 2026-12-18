/**
 * إعدادات الربط المسبقة للداشبورد (Blynk Dashboard Preset Config)
 * -------------------------------------------------------------------------
 * ضع هنا الـ Auth Token الخاص بجهاز Blynk مرة واحدة لكي تفتح الداشبورد
 * متصلة تلقائياً بوضع "Blynk مباشر" على أي جهاز كمبيوتر بدون إدخال الإعدادات يدوياً.
 *
 * Paste your Blynk Auth Token below once so index.html auto-connects
 * in Live Mode on any PC without needing manual modal setup.
 */
window.SMART_WASTE_PRESET = {
  authToken: "", // مثال: "aBcDeFgHiJkLmNoPqRsTuVwXyZ123456"
  server: "blynk.cloud", // أو fra1.blynk.cloud / lon1.blynk.cloud / ny3.blynk.cloud
  pollInterval: 3000,
  alertThreshold: 85,
  pins: {
    wetFill: "V0",
    dryFill: "V1",
    moisture: "V2",
    lastType: "V3",
    mode: "V4",
    servoPos: "V5",
    systemActive: "V6",
    wetCount: "V7",
    dryCount: "V8",
    reset: "V9",
  },
};
