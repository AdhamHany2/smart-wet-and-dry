import type { EventLogItem, LangCode } from '~features/smart-waste/types';

export interface DashboardStrings {
  appTitle: string;
  appSubtitle: string;
  lastSync: string;
  demoMode: string;
  usbMode: string;
  liveMode: string;
  settings: string;
  navOverview: string;
  navAnalytics: string;
  navLogs: string;
  navSettings: string;
  wetBinTitle: string;
  dryBinTitle: string;
  fillLevel: string;
  depthRemaining: string;
  moistureTitle: string;
  moistureHint: string;
  thresholdLabelShort: string;
  totalSortedTitle: string;
  wetShort: string;
  dryShort: string;
  controlPanelTitle: string;
  controlPanelSub: string;
  operatingMode: string;
  autoMode: string;
  manualMode: string;
  servoControl: string;
  servoWet: string;
  servoNeutral: string;
  servoDry: string;
  resetCounters: string;
  simTitle: string;
  autoSim: string;
  simWet: string;
  simDry: string;
  simEmpty: string;
  chartTitle: string;
  chartSub: string;
  analyticsSummaryTitle: string;
  analyticsSummarySub: string;
  wetShareLabel: string;
  dryShareLabel: string;
  wiringTitle: string;
  wiringSub: string;
  pinContractTitle: string;
  logTitle: string;
  logSub: string;
  exportCsv: string;
  clearLog: string;
  modalTitle: string;
  authTokenLabel: string;
  authTokenHint: string;
  serverLabel: string;
  intervalLabel: string;
  thresholdLabel: string;
  pinMappingTitle: string;
  resetPins: string;
  testConn: string;
  copyLink: string;
  saveApply: string;
  cancel: string;
  connDemo: string;
  connUsb: string;
  connUsbDisconnected: string;
  usbUnsupported: string;
  connOnline: string;
  connOffline: string;
  connError: string;
  statusNormal: string;
  statusNearFull: string;
  statusFull: string;
  systemOn: string;
  systemOff: string;
  badgeWet: string;
  badgeDry: string;
  badgeIdle: string;
  alertFullTitle: string;
  alertPausedTitle: string;
  alertPausedDesc: string;
  apiErrorTitle: string;
  emptyLogs: string;
  emptyLogsHint: string;
  runSampleEvent: string;
  allFilter: string;
  notificationsTitle: string;
  notificationsSub: string;
  markAllRead: string;
  clearNotifications: string;
  emptyNotifications: string;
  emptyNotificationsHint: string;
  sendTestAlert: string;
  testAlertTitle: string;
  testAlertBody: string;
  filterAll: string;
  filterCritical: string;
  filterWarning: string;
  filterSystem: string;
  browserPushLabel: string;
  browserPushEnabled: string;
  browserPushEnable: string;
  browserPushBlocked: string;
  browserPushUnsupported: string;
  soundAlertsLabel: string;
  soundMutedLabel: string;
  nearFullAlertsLabel: string;
  connectionAlertsLabel: string;
  notifPrefsTitle: string;
  notifPrefsSub: string;
  notifWetFullTitle: string;
  notifDryFullTitle: string;
  notifWetNearTitle: string;
  notifDryNearTitle: string;
  notifEmptiedTitle: string;
  notifEmptiedBody: string;
  notifDeviceOfflineTitle: string;
  notifDeviceOfflineBody: string;
  notifDeviceOnlineTitle: string;
  notifDeviceOnlineBody: string;
  notifApiErrorTitle: string;
  notifSystemPausedTitle: string;
  notifSystemPausedBody: string;
}

export const I18N: Record<LangCode, DashboardStrings> = {
  ar: {
    appTitle: 'نظام فرز النفايات الذكي',
    appSubtitle: 'وحدة مراقبة وتحكم Blynk IoT • الرطب والجاف',
    lastSync: 'آخر مزامنة',
    demoMode: 'محاكاة',
    usbMode: 'USB مباشر',
    liveMode: 'Blynk مباشر',
    settings: 'إعدادات Blynk',
    navOverview: 'غرفة التحكم والتوأم',
    navAnalytics: 'التحليلات والرسوم',
    navLogs: 'دفتر الأحداث',
    navSettings: 'إعدادات Blynk والتوصيل',
    wetBinTitle: 'حجرة الرطب (Wet)',
    dryBinTitle: 'حجرة الجاف (Dry)',
    fillLevel: 'الامتلاء',
    depthRemaining: 'العمق المتبقي',
    moistureTitle: 'حساس الرطوبة وآخر تصنيف',
    moistureHint: 'عتبة التصنيف للرطب >= 45%',
    thresholdLabelShort: 'العتبة',
    totalSortedTitle: 'سجل الفرز التراكمي',
    wetShort: 'رطب',
    dryShort: 'جاف',
    controlPanelTitle: 'غرفة التحكم والتوأم الرقمي',
    controlPanelSub: 'حالة البوابة الميكانيكية، أوضاع التشغيل، والمحرك',
    operatingMode: 'وضع التشغيل',
    autoMode: 'تلقائي (Auto)',
    manualMode: 'يدوي (Manual)',
    servoControl: 'زاوية بوابة الفرز (Servo)',
    servoWet: '30° للرطب',
    servoNeutral: '90° منتصف',
    servoDry: '150° للجاف',
    resetCounters: 'تصفير العدادات (V9)',
    simTitle: 'اختبار المحاكاة المحلية',
    autoSim: 'توليد دوري',
    simWet: 'إدخال رطب',
    simDry: 'إدخال جاف',
    simEmpty: 'تفريغ السلال',
    chartTitle: 'سجل الامتلاء المعاير',
    chartSub: 'آخر 20 قراءة مقارنة بخط تنبيه السعة',
    analyticsSummaryTitle: 'مؤشرات الأداء والمعايرة',
    analyticsSummarySub: 'توزيع الفرز ثنائي المحور وحالة الحساسات الفورية',
    wetShareLabel: 'نسبة الرطب من الإجمالي',
    dryShareLabel: 'نسبة الجاف من الإجمالي',
    wiringTitle: 'مرجع التوصيل (ESP32 / ESP8266)',
    wiringSub: 'أرقام البنات الافتراضية المطابقة لملف firmware/config.h',
    pinContractTitle: 'عقد الـ Virtual Pins (V0–V9)',
    logTitle: 'دفتر الأحداث والأوامر',
    logSub: 'توثيق زمني لعمليات الفرز وأوامر Blynk',
    exportCsv: 'تصدير CSV',
    clearLog: 'مسح',
    modalTitle: 'إعدادات الاتصال بـ Blynk Cloud',
    authTokenLabel: 'Blynk Auth Token',
    authTokenHint: 'يظهر التوكن في Blynk Console داخل Device Info.',
    serverLabel: 'سيرفر Blynk Cloud',
    intervalLabel: 'معدل التحديث (Polling)',
    thresholdLabel: 'نسبة التنبيه عند امتلاء السلة (%)',
    pinMappingTitle: 'تخصيص أرقام الـ Virtual Pins (اختياري)',
    resetPins: 'استعادة الافتراضي (V0-V9)',
    testConn: 'اختبار الاتصال',
    copyLink: 'نسخ رابط الربط',
    saveApply: 'حفظ وتطبيق',
    cancel: 'إغلاق',
    connDemo: 'وضع المحاكاة',
    connUsb: 'متصل عبر USB (Arduino Uno)',
    connUsbDisconnected: 'كابل USB غير متصل',
    usbUnsupported: 'المتصفح لا يدعم Web Serial. استخدم Chrome أو Edge على الكمبيوتر.',
    connOnline: 'متصل بـ Blynk (أونلاين)',
    connOffline: 'الجهاز غير متصل (Offline)',
    connError: 'تعذر المزامنة مع Blynk',
    statusNormal: 'مستقر',
    statusNearFull: 'قارب الامتلاء',
    statusFull: 'ممتلئ',
    systemOn: 'النظام يعمل',
    systemOff: 'متوقف مؤقتاً',
    badgeWet: 'رطب (Wet)',
    badgeDry: 'جاف (Dry)',
    badgeIdle: 'في الانتظار',
    alertFullTitle: 'تنبيه امتلاء السلة',
    alertPausedTitle: 'النظام متوقف مؤقتاً',
    alertPausedDesc: 'الفرز التلقائي متوقف حالياً عبر أمر المستخدم (V6=0).',
    apiErrorTitle: 'تعذر تحديث القراءات من Blynk Cloud',
    emptyLogs: 'دفتر الأحداث فارغ حالياً',
    emptyLogsHint: 'أدخل نفاية تجريبية أو اربط الجهاز عبر إعدادات Blynk لبدء التسجيل.',
    runSampleEvent: 'تسجيل عملية فرز تجريبية',
    allFilter: 'الكل',
    notificationsTitle: 'مركز الإشعارات والتنبيهات',
    notificationsSub: 'تنبيهات امتلاء السلال وحالة الاتصال الفورية',
    markAllRead: 'تحديد الكل كمقروء',
    clearNotifications: 'مسح الكل',
    emptyNotifications: 'لا توجد إشعارات حالياً',
    emptyNotificationsHint: 'ستظهر هنا تنبيهات امتلاء السلال أو انقطاع الاتصال فور حدوثها.',
    sendTestAlert: 'إرسال تنبيه تجريبي',
    testAlertTitle: 'اختبار نظام التنبيهات',
    testAlertBody: 'الإشعارات داخل الداشبورد وصوت التنبيه يعملان بشكل سليم.',
    filterAll: 'الكل',
    filterCritical: 'حرج',
    filterWarning: 'تحذير',
    filterSystem: 'النظام',
    browserPushLabel: 'إشعارات المتصفح (Push)',
    browserPushEnabled: 'إشعارات المتصفح مفعّلة',
    browserPushEnable: 'تفعيل إشعارات المتصفح',
    browserPushBlocked: 'إشعارات المتصفح محظورة من الإعدادات',
    browserPushUnsupported: 'المتصفح لا يدعم إشعارات Push',
    soundAlertsLabel: 'صوت التنبيه مفعّل',
    soundMutedLabel: 'صوت التنبيه مكتوم',
    nearFullAlertsLabel: 'تنبيه مبكر قبل الامتلاء (قبل العتبة بـ 15%)',
    connectionAlertsLabel: 'تنبيهات انقطاع وعودة اتصال الجهاز',
    notifPrefsTitle: 'تفضيلات الإشعارات والتنبيهات',
    notifPrefsSub: 'إشعارات الداشبورد، تنبيهات المتصفح، وصوت التنبيه الذكي',
    notifWetFullTitle: 'تحذير: حجرة الرطب ممتلئة',
    notifDryFullTitle: 'تحذير: حجرة الجاف ممتلئة',
    notifWetNearTitle: 'اقتراب امتلاء حجرة الرطب',
    notifDryNearTitle: 'اقتراب امتلاء حجرة الجاف',
    notifEmptiedTitle: 'تم تفريغ الحجرة بنجاح',
    notifEmptiedBody: 'السعة عادت للوضع الآمن والنظام جاهز للاستقبال.',
    notifDeviceOfflineTitle: 'انقطع اتصال الجهاز',
    notifDeviceOfflineBody: 'الميكروكنترولر غير متصل حالياً. تحقق من الكابل أو شبكة Wi-Fi.',
    notifDeviceOnlineTitle: 'تمت استعادة اتصال الجهاز',
    notifDeviceOnlineBody: 'الجهاز عاد للاتصال وأصبح يرسل القراءات بنجاح.',
    notifApiErrorTitle: 'خطأ في مزامنة البيانات',
    notifSystemPausedTitle: 'تم إيقاف الفرز مؤقتاً',
    notifSystemPausedBody: 'نظام الفرز متوقف حالياً بأمر المشغّل.',
  },
  en: {
    appTitle: 'Smart Waste Segregator',
    appSubtitle: 'Blynk IoT Telemetry & Actuator Cockpit',
    lastSync: 'Last Sync',
    demoMode: 'Demo',
    usbMode: 'USB Direct',
    liveMode: 'Blynk Live',
    settings: 'Blynk Settings',
    navOverview: 'Control & Twin',
    navAnalytics: 'Analytics',
    navLogs: 'Event Ledger',
    navSettings: 'Blynk & Wiring',
    wetBinTitle: 'Wet Chamber',
    dryBinTitle: 'Dry Chamber',
    fillLevel: 'Fill Level',
    depthRemaining: 'Clearance',
    moistureTitle: 'Moisture Probe & Classification',
    moistureHint: 'Wet classification threshold >= 45%',
    thresholdLabelShort: 'Threshold',
    totalSortedTitle: 'Split-Axis Sort Ledger',
    wetShort: 'Wet',
    dryShort: 'Dry',
    controlPanelTitle: 'Hardware Twin & Actuator Deck',
    controlPanelSub: 'Live diverter geometry, mode switch, and servo angle',
    operatingMode: 'Operating Mode',
    autoMode: 'Auto Mode',
    manualMode: 'Manual Mode',
    servoControl: 'Diverter Servo Angle',
    servoWet: '30° Wet',
    servoNeutral: '90° Center',
    servoDry: '150° Dry',
    resetCounters: 'Reset Counters (V9)',
    simTitle: 'Local Bench Simulator',
    autoSim: 'Periodic Feed',
    simWet: 'Feed Wet',
    simDry: 'Feed Dry',
    simEmpty: 'Empty Chambers',
    chartTitle: 'Calibrated Fill Telemetry',
    chartSub: 'Last 20 samples against alert threshold line',
    analyticsSummaryTitle: 'Performance & Calibration',
    analyticsSummarySub: 'Split-axis routing share and real-time sensor clearances',
    wetShareLabel: 'Wet Chamber Share',
    dryShareLabel: 'Dry Chamber Share',
    wiringTitle: 'Hardware Wiring (ESP32 / ESP8266)',
    wiringSub: 'Default GPIO map matching firmware/config.h',
    pinContractTitle: 'Virtual Pin Contract (V0–V9)',
    logTitle: 'Event & Command Ledger',
    logSub: 'Timestamped sorting telemetry and Blynk commands',
    exportCsv: 'Export CSV',
    clearLog: 'Clear',
    modalTitle: 'Blynk Cloud Connection Settings',
    authTokenLabel: 'Blynk Auth Token',
    authTokenHint: 'Found in Blynk Console under Device Info.',
    serverLabel: 'Blynk Cloud Server',
    intervalLabel: 'Polling Interval',
    thresholdLabel: 'Bin Full Alert Threshold (%)',
    pinMappingTitle: 'Custom Virtual Pin Mapping (Optional)',
    resetPins: 'Reset Defaults (V0-V9)',
    testConn: 'Test Connection',
    copyLink: 'Copy Share Link',
    saveApply: 'Save & Apply',
    cancel: 'Close',
    connDemo: 'Demo Mode',
    connUsb: 'USB Connected (Arduino Uno)',
    connUsbDisconnected: 'USB Disconnected',
    usbUnsupported: 'Web Serial requires Chrome or Edge on desktop.',
    connOnline: 'Blynk Online',
    connOffline: 'Device Offline',
    connError: 'Blynk Sync Error',
    statusNormal: 'Nominal',
    statusNearFull: 'Near Full',
    statusFull: 'Full',
    systemOn: 'System Active',
    systemOff: 'Paused',
    badgeWet: 'Wet',
    badgeDry: 'Dry',
    badgeIdle: 'Idle',
    alertFullTitle: 'Bin Capacity Alert',
    alertPausedTitle: 'System Paused',
    alertPausedDesc: 'Automatic sorting is paused by operator command (V6=0).',
    apiErrorTitle: 'Unable to sync telemetry from Blynk Cloud',
    emptyLogs: 'No events logged yet',
    emptyLogsHint: 'Trigger a test parcel in Demo mode or configure your Blynk token to begin logging.',
    runSampleEvent: 'Feed Test Parcel',
    allFilter: 'All',
    notificationsTitle: 'Notification Center',
    notificationsSub: 'Real-time bin capacity, hardware status, and system alerts',
    markAllRead: 'Mark all read',
    clearNotifications: 'Clear all',
    emptyNotifications: 'No notifications yet',
    emptyNotificationsHint: 'Bin capacity warnings and hardware link alerts will appear here automatically.',
    sendTestAlert: 'Send Test Alert',
    testAlertTitle: 'Alert System Check',
    testAlertBody: 'In-app notifications and acoustic chime are active and verified.',
    filterAll: 'All',
    filterCritical: 'Critical',
    filterWarning: 'Warning',
    filterSystem: 'System',
    browserPushLabel: 'Browser Push Notifications',
    browserPushEnabled: 'Browser Push Enabled',
    browserPushEnable: 'Enable Browser Push',
    browserPushBlocked: 'Browser notifications blocked in site settings',
    browserPushUnsupported: 'Browser notifications unsupported',
    soundAlertsLabel: 'Acoustic Chime On',
    soundMutedLabel: 'Acoustic Chime Muted',
    nearFullAlertsLabel: 'Early near-full warning (15% below threshold)',
    connectionAlertsLabel: 'Hardware connect / disconnect alerts',
    notifPrefsTitle: 'Notification & Alert Preferences',
    notifPrefsSub: 'In-app ledger, browser desktop push, and acoustic alert chimes',
    notifWetFullTitle: 'Critical: Wet Chamber Full',
    notifDryFullTitle: 'Critical: Dry Chamber Full',
    notifWetNearTitle: 'Warning: Wet Chamber Near Full',
    notifDryNearTitle: 'Warning: Dry Chamber Near Full',
    notifEmptiedTitle: 'Chamber Emptied & Ready',
    notifEmptiedBody: 'Bin level returned to nominal range for sorting.',
    notifDeviceOfflineTitle: 'Hardware Link Lost',
    notifDeviceOfflineBody: 'Controller went offline. Check USB cable or Wi-Fi connection.',
    notifDeviceOnlineTitle: 'Hardware Link Restored',
    notifDeviceOnlineBody: 'Controller is back online and streaming telemetry.',
    notifApiErrorTitle: 'Telemetry Sync Fault',
    notifSystemPausedTitle: 'Sorting System Paused',
    notifSystemPausedBody: 'Automated sorting paused by operator command.',
  },
};

export function exportLogsToCsv(logs: EventLogItem[]): void {
  const header = 'Time,Type,Message\n';
  const rows = logs
    .map((l) => `"${l.time}","${l.type}","${l.message.replace(/"/g, '""')}"`)
    .join('\n');
  const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'smart-waste-log.csv';
  anchor.click();
  URL.revokeObjectURL(url);
}
