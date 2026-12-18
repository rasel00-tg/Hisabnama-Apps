import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';
import { Coordinates, CalculationMethod, PrayerTimes, Madhab } from 'adhan';
import { districts } from '../data/districts';
import { toBengaliNumber } from './bengaliUtils';
import { getDynamicRamadanEidState, getBengaliOrdinal, gregorianDateToHijri } from './hijriCalendarUtils';

const districtSlugs = {
    'ঢাকা': 'dhaka', 'ফরিদপুর': 'faridpur', 'গাজীপুর': 'gazipur', 'গোপালগঞ্জ': 'gopalganj',
    'কিশোরগঞ্জ': 'kishoreganj', 'মাদারীপুর': 'madaripur', 'মানিকগঞ্জ': 'manikganj', 'মুন্সিগঞ্জ': 'munshiganj',
    'নারায়ণগঞ্জ': 'narayanganj', 'নরসিংদী': 'narsingdi', 'রাজবাড়ী': 'rajbari', 'শরীয়তপুর': 'shariatpur',
    'টাঙ্গাইল': 'tangail', 'ময়মনসিংহ': 'mymensingh', 'জামালপুর': 'jamalpur', 'নেত্রকোনা': 'netrokona',
    'শেরপুর': 'sherpur', 'চট্টগ্রাম': 'chittagong', 'বান্দরবান': 'bandarban', 'ব্রাহ্মণবাড়িয়া': 'brahmanbaria',
    'চাঁদপুর': 'chandpur', 'কুমিল্লা': 'comilla', 'কক্সবাজার': 'coxsbazar', 'ফেনী': 'feni',
    'খাগড়াছড়ি': 'khagrachhari', 'লক্ষ্মীপুর': 'lakshmipur', 'নোয়াখালী': 'noakhali', 'রাঙ্গামাটি': 'rangamati',
    'সিলেট': 'sylhet', 'হবিগঞ্জ': 'habiganj', 'মৌলভীবাজার': 'moulvibazar', 'সুনামগঞ্জ': 'sunamganj',
    'রাজশাহী': 'rajshahi', 'বগুড়া': 'bogra', 'জয়পুরহাট': 'joypurhat', 'নওগাঁ': 'naogaon',
    'নাটোর': 'natore', 'চাপাইনবাবগঞ্জ': 'chapainawabganj', 'পাবনা': 'pabna', 'সিরাজগঞ্জ': 'sirajganj',
    'রংপুর': 'rangpur', 'দিনাজপুর': 'dinajpur', 'গাইবান্ধা': 'gaibandha', 'কুড়িগ্রাম': 'kurigram',
    'লালমনিরহাট': 'lalmonirhat', 'নীলফামারী': 'nilphamari', 'পঞ্চগড়': 'panchagarh', 'ঠাকুরগাঁও': 'thakurgaon',
    'খুলনা': 'khulna', 'বাগেরহাট': 'bagerhat', 'চুয়াডাঙ্গা': 'chuadanga', 'যশোর': 'jessore',
    'ঝিনাইদহ': 'jhenaidah', 'কুষ্টিয়া': 'kushtia', 'মাগুরা': 'magura', 'মেহেরপুর': 'meherpur',
    'নড়াইল': 'narail', 'সাতক্ষীরা': 'satkhira', 'বরিশাল': 'barisal', 'বরগুনা': 'barguna',
    'ভোলা': 'bhola', 'ঝালকাঠি': 'jhalokati', 'পটুয়াখালী': 'patuakhali', 'পিরোজপুর': 'pirojpur'
};

export const schedulePrayerNotifications = async () => {
    try {
        if (!Capacitor.isNativePlatform()) {
            console.log('LocalNotifications: Running on web platform, skipping native prayer notification schedule.');
            return;
        }

        // 1. Cancel existing notifications to avoid duplicates
        const pending = await LocalNotifications.getPending();
        if (pending.notifications && pending.notifications.length > 0) {
            await LocalNotifications.cancel(pending);
        }

        const isEnabled = localStorage.getItem('notificationsEnabled') !== 'false'; // Enabled by default

        // 2. Permissions check
        const perm = await LocalNotifications.checkPermissions();
        if (perm.display !== 'granted') {
            const req = await LocalNotifications.requestPermissions();
            if (req.display !== 'granted') return;
        }

        // 3. Setup Notification Channel for Android (High Priority)
        await LocalNotifications.createChannel({
            id: 'prayer_alerts',
            name: 'সালাত সতর্কতা',
            description: 'নামাজের সময়ের নোটিফিকেশন',
            importance: 5, // High Importance
            visibility: 1, // Public
            vibration: true,
            lights: true,
            lightColor: '#27936E'
        });

        // 4. Get saved district
        const savedDistrict = localStorage.getItem('lockedDistrict');
        const district = savedDistrict ? JSON.parse(savedDistrict) : (districts.find(d => d.name === 'ঢাকা') || districts[0]);
        const slug = districtSlugs[district.name] || 'dhaka';
        
        // Check if user has set custom prayer times
        const isCustomEnabled = localStorage.getItem('customPrayerTimesEnabled') === 'true';
        const customPrayerTimesRaw = localStorage.getItem('customPrayerTimes');
        let userCustomTimes = null;
        if (isCustomEnabled && customPrayerTimesRaw) {
            try {
                userCustomTimes = JSON.parse(customPrayerTimesRaw);
            } catch (e) {
                console.error('Error parsing user custom prayer times:', e);
            }
        }

        // Try to load cached prayer times for district
        const cached = localStorage.getItem('prayerTimes_' + slug);
        let districtCachedTimes = null;
        if (cached) {
            try {
                districtCachedTimes = JSON.parse(cached);
            } catch (e) {
                console.error('Error parsing cached prayer times in notification service:', e);
            }
        }

        // 5. Schedule for the next 7 days
        const notifications = [];
        let idCount = 100;
        const now = new Date();

        for (let i = 0; i < 7; i++) {
            const date = new Date();
            date.setDate(date.getDate() + i);

            let timesObj = {};
            if (userCustomTimes) {
                const parseCustom = (timeStr) => {
                    if (!timeStr) return null;
                    const parts = timeStr.trim().split(':');
                    const h = parseInt(parts[0], 10) || 0;
                    const m = parseInt(parts[1], 10) || 0;
                    const d = new Date(date);
                    d.setHours(h, m, 0, 0);
                    return d;
                };
                timesObj.fajr = parseCustom(userCustomTimes.fajr);
                timesObj.dhuhr = parseCustom(userCustomTimes.dhuhr);
                timesObj.asr = parseCustom(userCustomTimes.asr);
                timesObj.maghrib = parseCustom(userCustomTimes.maghrib);
                timesObj.isha = parseCustom(userCustomTimes.isha);
            } else if (districtCachedTimes) {
                const parseTime = (timeStr) => {
                    const match = timeStr.match(/(\d+):(\d+):(\d+)\s*(am|pm)/i);
                    if (!match) return null;
                    let hours = parseInt(match[1]);
                    const minutes = parseInt(match[2]);
                    const seconds = parseInt(match[3]);
                    const isPm = match[4].toLowerCase() === 'pm';
                    
                    if (isPm && hours !== 12) hours += 12;
                    if (!isPm && hours === 12) hours = 0;
                    
                    const d = new Date(date);
                    d.setHours(hours, minutes, seconds, 0);
                    return d;
                };
                
                timesObj.fajr = parseTime(districtCachedTimes.fajr);
                timesObj.dhuhr = parseTime(districtCachedTimes.dhuhr);
                timesObj.asr = parseTime(districtCachedTimes.asr);
                timesObj.maghrib = parseTime(districtCachedTimes.maghrib);
                timesObj.isha = parseTime(districtCachedTimes.isha);
            }

            // Fallback to calculated adhan times if no cached/website times available
            if (!timesObj.fajr || !timesObj.dhuhr || !timesObj.asr || !timesObj.maghrib || !timesObj.isha) {
                const params = CalculationMethod.Karachi();
                params.madhab = Madhab.Hanafi;
                const coords = new Coordinates(23.8103, 90.4125 + (district.offset / 4));
                const prayerTimes = new PrayerTimes(coords, date, params);
                timesObj = {
                    fajr: prayerTimes.fajr,
                    dhuhr: prayerTimes.dhuhr,
                    asr: prayerTimes.asr,
                    maghrib: prayerTimes.maghrib,
                    isha: prayerTimes.isha
                };
            }

            const prayerList = [
                { id: 'fajr', bn: 'ফজর', time: timesObj.fajr },
                { id: 'dhuhr', bn: 'জোহর', time: timesObj.dhuhr },
                { id: 'asr', bn: 'আসর', time: timesObj.asr },
                { id: 'maghrib', bn: 'মাগরিব', time: timesObj.maghrib },
                { id: 'isha', bn: 'এশা', time: timesObj.isha }
            ];

            prayerList.forEach(prayer => {
                if (!prayer.time) return;

                // 1. 30 Minutes Notification before prayer (প্রস্তুতি নোটিফিকেশন)
                const date30 = new Date(prayer.time);
                date30.setMinutes(date30.getMinutes() - 30);
                if (date30 > now) {
                    const title30 = `সালাতের প্রস্তুতি: ${prayer.bn}`;
                    const message30 = `আসসালামু আলাইকুম। ${prayer.bn} নামাজের আর ৩০ মিনিট বাকি আছে। ওজু করে সালাতের জন্য প্রস্তুতি নিন।`;
                    notifications.push({
                        title: title30,
                        body: message30,
                        largeBody: message30,
                        summaryText: message30,
                        id: idCount++,
                        schedule: { at: date30 },
                        sound: 'default',
                        smallIcon: 'ic_stat_notification',
                        largeIcon: 'icon',
                        iconColor: '#27936E',
                        channelId: 'prayer_alerts',
                        attachments: [
                            { id: 'banner', url: 'res://drawable/notificationimage' }
                        ],
                        style: 'bigPicture',
                        extra: {
                            style: 'bigPicture',
                            image: '/notificationimage.png',
                            icon: '/icon.png',
                            badge: '/icon.png',
                            tab: 'islamic',
                            actionId: 'open_islamic_page'
                        }
                    });
                }

                // 2. 10 Minutes Notification before prayer (জরুরি সালাত সতর্কতা)
                const date10 = new Date(prayer.time);
                date10.setMinutes(date10.getMinutes() - 10);
                if (date10 > now) {
                    const title10 = `জরুরি সালাত সতর্কতা: ${prayer.bn}`;
                    const message10 = `আসসালামু আলাইকুম। ${prayer.bn} নামাজের আর মাত্র ১০ মিনিট বাকি! আপনার সমস্ত ব্যস্ততা ও কাজ স্থগিত রেখে আগে নামাজ আদায় করতে প্রস্তুত হোন।`;
                    notifications.push({
                        title: title10,
                        body: message10,
                        largeBody: message10,
                        summaryText: message10,
                        id: idCount++,
                        schedule: { at: date10 },
                        sound: 'default',
                        smallIcon: 'ic_stat_notification',
                        largeIcon: 'icon',
                        iconColor: '#27936E',
                        channelId: 'prayer_alerts',
                        attachments: [
                            { id: 'banner', url: 'res://drawable/notificationimage' }
                        ],
                        style: 'bigPicture',
                        extra: {
                            style: 'bigPicture',
                            image: '/notificationimage.png',
                            icon: '/icon.png',
                            badge: '/icon.png',
                            tab: 'islamic',
                            actionId: 'open_islamic_page'
                        }
                    });
                }
            });
        }

        if (notifications.length > 0 && isEnabled) {
            await LocalNotifications.schedule({
                notifications: notifications.slice(0, 60)
            });
        }
    } catch (error) {
        console.error('Error scheduling notifications:', error);
    }
};

/**
 * Send an immediate test notification with BigPicture banner image and app logo
 */
export const sendTestNotification = async () => {
    try {
        const title = "জরুরি সালাত সতর্কতা: জোহর";
        const body = "আসসালামু আলাইকুম। জোহর নামাজের আর মাত্র ১০ মিনিট বাকি! আপনার সমস্ত ব্যস্ততা ও কাজ স্থগিত রেখে আগে নামাজ আদায় করতে প্রস্তুত হোন।";

        if (Capacitor.isNativePlatform()) {
            const perm = await LocalNotifications.checkPermissions();
            if (perm.display !== 'granted') {
                const req = await LocalNotifications.requestPermissions();
                if (req.display !== 'granted') return false;
            }

            await LocalNotifications.createChannel({
                id: 'prayer_alerts',
                name: 'সালাত সতর্কতা',
                description: 'নামাজের সময়ের নোটিফিকেশন',
                importance: 5,
                visibility: 1,
                vibration: true,
                lights: true,
                lightColor: '#27936E'
            });

            await LocalNotifications.schedule({
                notifications: [{
                    title: title,
                    body: body,
                    largeBody: body,
                    summaryText: body,
                    id: Math.floor(Math.random() * 100000) + 1,
                    schedule: { at: new Date(Date.now() + 2000) },
                    sound: 'default',
                    smallIcon: 'ic_stat_notification',
                    largeIcon: 'icon',
                    iconColor: '#27936E',
                    channelId: 'prayer_alerts',
                    attachments: [
                        { id: 'banner', url: 'res://drawable/notificationimage' }
                    ],
                    style: 'bigPicture',
                    extra: {
                        style: 'bigPicture',
                        image: '/notificationimage.png',
                        icon: '/icon.png',
                        badge: '/icon.png',
                        tab: 'islamic',
                        actionId: 'open_islamic_page'
                    }
                }]
            });
            return true;
        } else {
            // Web Notification API fallback
            if ('Notification' in window) {
                let permission = Notification.permission;
                if (permission !== 'granted') {
                    permission = await Notification.requestPermission();
                }
                if (permission === 'granted') {
                    // Small delay to simulate background alert within 2 seconds
                    setTimeout(() => {
                        new Notification(title, {
                            body: body,
                            icon: '/icon.png',
                            image: '/notificationimage.png',
                            badge: '/icon.png',
                            data: {
                                tab: 'islamic'
                            }
                        });
                    }, 1000);
                    return true;
                }
            }
            return false;
        }
    } catch (err) {
        console.error('Error sending test notification:', err);
        return false;
    }
};

// ============================================================================
// DEDICATED RAMADAN SEHRI & IFTAR NOTIFICATION SYSTEM (IDs 7001 - 7099)
// Uses existing LocalNotifications engine & channel without affecting 5-Waqt IDs
// ============================================================================
export const RAMADAN_SETTINGS_KEY = 'hisabnama_ramadan_custom_settings';
const RAMADAN_ID_START = 7001;
const RAMADAN_ID_END = 7099;

export const getDefaultRamadanSettings = () => ({
    sehriMode: 'auto', // 'auto' | 'custom'
    sehriCustomTime: '04:55',
    sehriReminderEnabled: false,
    sehriReminderType: 'before', // 'before' | 'custom_time'
    sehriMinutesBefore: 15, // 5, 10, 15, 30, 45, 60
    sehriCustomReminderTime: '04:30',
    sehriExactAlert: true,
    sehriNote: '',

    iftarMode: 'auto', // 'auto' | 'custom'
    iftarCustomTime: '18:02',
    iftarReminderEnabled: false,
    iftarReminderType: 'before', // 'before' | 'custom_time'
    iftarMinutesBefore: 10, // 5, 10, 15, 30
    iftarCustomReminderTime: '17:45',
    iftarExactAlert: true,
    iftarNote: '',

    // Per-day custom overrides: { [1..30]: { sehriTime, iftarTime, isCustomSehri, isCustomIftar } }
    ramadanDailyTimes: {},
});

// Compute district-based auto Sehri (Fajr) & Iftar (Maghrib) for any specific Gregorian date
export const getAutoSehriIftarForDate = (targetDate, districtOffset = 0, userCoords = null) => {
    const params = CalculationMethod.Karachi();
    params.madhab = Madhab.Hanafi;
    const coords = userCoords
        ? new Coordinates(userCoords.latitude, userCoords.longitude)
        : new Coordinates(23.8103, 90.4125 + (districtOffset / 4));
    const pt = new PrayerTimes(coords, targetDate, params);
    return { fajr: pt.fajr, maghrib: pt.maghrib };
};

export const formatDateToHHMM = (dateObj) => {
    if (!dateObj) return '05:00';
    const h = String(dateObj.getHours()).padStart(2, '0');
    const m = String(dateObj.getMinutes()).padStart(2, '0');
    return `${h}:${m}`;
};

// Resolve effective Sehri & Iftar Date objects for a specific Ramadan day (1..30)
export const resolveEffectiveRamadanDayTimes = (settings, dayNumber, baseDate, autoFajr, autoMaghrib) => {
    const dayEntry = settings?.ramadanDailyTimes?.[dayNumber];
    const isCustomSehri = Boolean(dayEntry?.isCustomSehri && dayEntry?.sehriTime);
    const isCustomIftar = Boolean(dayEntry?.isCustomIftar && dayEntry?.iftarTime);

    const sehriDate = isCustomSehri
        ? parseHHMMOnDate(baseDate, dayEntry.sehriTime)
        : autoFajr;

    const iftarDate = isCustomIftar
        ? parseHHMMOnDate(baseDate, dayEntry.iftarTime)
        : autoMaghrib;

    return {
        sehriDate,
        iftarDate,
        isCustomSehri,
        isCustomIftar,
    };
};

export const loadRamadanSettings = () => {
    try {
        const raw = localStorage.getItem(RAMADAN_SETTINGS_KEY);
        if (!raw) return getDefaultRamadanSettings();
        return { ...getDefaultRamadanSettings(), ...JSON.parse(raw) };
    } catch {
        return getDefaultRamadanSettings();
    }
};

export const saveRamadanSettings = (settings) => {
    try {
        localStorage.setItem(RAMADAN_SETTINGS_KEY, JSON.stringify(settings));
    } catch (err) {
        console.error('Failed to save Ramadan settings:', err);
    }
};

const formatEnTime12 = (dateObj) => {
    if (!dateObj) return '--:--';
    const raw = dateObj.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
    });
    const bnToEn = { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9' };
    return raw.replace(/[০-৯]/g, (d) => bnToEn[d] || d);
};

const parseHHMMOnDate = (baseDate, hhmm) => {
    if (!hhmm) return null;
    const parts = hhmm.trim().split(':');
    const h = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10);
    if (isNaN(h) || isNaN(m)) return null;
    const d = new Date(baseDate);
    d.setHours(h, m, 0, 0);
    return d;
};

export const buildRamadanNotificationPreview = (settings, autoFajr, autoMaghrib, previewDayNumber = null) => {
    const today = new Date();
    const state = getDynamicRamadanEidState(today);
    const effectiveDay = previewDayNumber || (state.isRamadan ? state.ramadanDay : 1);
    const ramadanPrefix = state.isRamadan ? `${getBengaliOrdinal(state.ramadanDay)} রমজান • ` : '';

    const { sehriDate, iftarDate } = resolveEffectiveRamadanDayTimes(
        settings,
        effectiveDay,
        today,
        autoFajr,
        autoMaghrib
    );

    const sehriTimeStr = formatEnTime12(sehriDate);
    const iftarTimeStr = formatEnTime12(iftarDate);
    const sehriNoteSuffix = settings.sehriNote?.trim() ? ` (${settings.sehriNote.trim()})` : '';
    const iftarNoteSuffix = settings.iftarNote?.trim() ? ` (${settings.iftarNote.trim()})` : '';

    const sehriPreBody = settings.sehriReminderType === 'custom_time'
        ? `${ramadanPrefix}সেহরির নির্ধারিত রিমাইন্ডার (${formatEnTime12(parseHHMMOnDate(today, settings.sehriCustomReminderTime))})। শেষ সময়: ${sehriTimeStr}।${sehriNoteSuffix}`
        : `${ramadanPrefix}সেহরির শেষ হতে আর ${toBengaliNumber(settings.sehriMinutesBefore)} মিনিট বাকি (শেষ সময়: ${sehriTimeStr})। দ্রুত সেহরি সম্পন্ন করুন।${sehriNoteSuffix}`;

    const sehriExactBody = `${ramadanPrefix}সেহরির শেষ সময় হয়েছে (${sehriTimeStr})। নিয়ত করে ফজরের প্রস্তুতি নিন।${sehriNoteSuffix}`;

    const iftarPreBody = settings.iftarReminderType === 'custom_time'
        ? `${ramadanPrefix}ইফতারের নির্ধারিত রিমাইন্ডার (${formatEnTime12(parseHHMMOnDate(today, settings.iftarCustomReminderTime))})। ইফতার: ${iftarTimeStr}।${iftarNoteSuffix}`
        : `${ramadanPrefix}ইফতারের আর ${toBengaliNumber(settings.iftarMinutesBefore)} মিনিট বাকি (ইফতার: ${iftarTimeStr})। ইফতার ও দোয়ার প্রস্তুতি নিন।${iftarNoteSuffix}`;

    const iftarExactBody = `${ramadanPrefix}আলহামদুলিল্লাহ! ইফতারের সময় হয়েছে (${iftarTimeStr})। বিসমিল্লাহ বলে ইফতার শুরু করুন।${iftarNoteSuffix}`;

    return {
        sehriTimeStr,
        iftarTimeStr,
        sehriPreTitle: 'সেহরির রিমাইন্ডার • হিসাবনামা',
        sehriPreBody,
        sehriExactTitle: 'সেহরির সময় শেষ • হিসাবনামা',
        sehriExactBody,
        iftarPreTitle: 'ইফতারের রিমাইন্ডার • হিসাবনামা',
        iftarPreBody,
        iftarExactTitle: 'ইফতারের সময় হয়েছে • হিসাবনামা',
        iftarExactBody,
    };
};

export const cancelRamadanNotifications = async () => {
    try {
        if (!Capacitor.isNativePlatform()) return;
        const pending = await LocalNotifications.getPending();
        const ramadanPending = (pending.notifications || []).filter(
            (n) => n.id >= RAMADAN_ID_START && n.id <= RAMADAN_ID_END
        );
        if (ramadanPending.length > 0) {
            await LocalNotifications.cancel({ notifications: ramadanPending });
        }
    } catch (err) {
        console.error('Error cancelling Ramadan notifications:', err);
    }
};

export const scheduleRamadanNotifications = async (settings, autoFajr, autoMaghrib, districtOffset = 0, userCoords = null) => {
    try {
        await cancelRamadanNotifications();

        // Strict guard: NEVER schedule Ramadan reminders before Ramadan starts (Hijri Month 9)
        const currentState = getDynamicRamadanEidState(new Date());
        if (!currentState.isRamadan) {
            return;
        }

        if (!settings.sehriReminderEnabled && !settings.iftarReminderEnabled) {
            return;
        }

        if (!Capacitor.isNativePlatform()) {
            console.log('LocalNotifications (Ramadan): Web preview mode — settings saved, native schedule skipped.');
            return;
        }

        const perm = await LocalNotifications.checkPermissions();
        if (perm.display !== 'granted') {
            const req = await LocalNotifications.requestPermissions();
            if (req.display !== 'granted') return;
        }

        await LocalNotifications.createChannel({
            id: 'prayer_alerts',
            name: 'সালাত সতর্কতা',
            description: 'নামাজ ও রমজানের সময়ের নোটিফিকেশন',
            importance: 5,
            visibility: 1,
            vibration: true,
            lights: true,
            lightColor: '#27936E',
        });

        const notifications = [];
        let nextId = RAMADAN_ID_START;
        const now = new Date();

        const pushItem = (atDate, title, body) => {
            if (!atDate || atDate <= now || nextId > RAMADAN_ID_END) return;
            notifications.push({
                id: nextId++,
                title,
                body,
                largeBody: body,
                summaryText: body,
                schedule: { at: atDate },
                sound: 'default',
                smallIcon: 'ic_stat_notification',
                largeIcon: 'icon',
                iconColor: '#D4AF37',
                channelId: 'prayer_alerts',
                extra: {
                    tab: 'islamic',
                    actionId: 'open_islamic_page',
                    category: 'ramadan',
                },
            });
        };

        for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
            const targetDay = new Date();
            targetDay.setDate(targetDay.getDate() + dayOffset);

            const targetHijri = gregorianDateToHijri(targetDay);
            if (targetHijri.month !== 9) continue;

            const dayNum = targetHijri.day;
            const autoDayTimes = getAutoSehriIftarForDate(targetDay, districtOffset, userCoords);
            const { sehriDate: baseSehri, iftarDate: baseIftar } = resolveEffectiveRamadanDayTimes(
                settings,
                dayNum,
                targetDay,
                autoDayTimes.fajr || autoFajr,
                autoDayTimes.maghrib || autoMaghrib
            );

            const dayPreview = buildRamadanNotificationPreview(settings, baseSehri, baseIftar, dayNum);

            // 1. Sehri notifications for this specific Ramadan day
            if (settings.sehriReminderEnabled && baseSehri) {
                if (settings.sehriReminderType === 'custom_time') {
                    const customRem = parseHHMMOnDate(targetDay, settings.sehriCustomReminderTime);
                    pushItem(customRem, dayPreview.sehriPreTitle, dayPreview.sehriPreBody);
                } else if (settings.sehriMinutesBefore > 0) {
                    const preDate = new Date(baseSehri.getTime() - settings.sehriMinutesBefore * 60000);
                    pushItem(preDate, dayPreview.sehriPreTitle, dayPreview.sehriPreBody);
                }

                if (settings.sehriExactAlert) {
                    pushItem(baseSehri, dayPreview.sehriExactTitle, dayPreview.sehriExactBody);
                }
            }

            // 2. Iftar notifications for this specific Ramadan day
            if (settings.iftarReminderEnabled && baseIftar) {
                if (settings.iftarReminderType === 'custom_time') {
                    const customRem = parseHHMMOnDate(targetDay, settings.iftarCustomReminderTime);
                    pushItem(customRem, dayPreview.iftarPreTitle, dayPreview.iftarPreBody);
                } else if (settings.iftarMinutesBefore > 0) {
                    const preDate = new Date(baseIftar.getTime() - settings.iftarMinutesBefore * 60000);
                    pushItem(preDate, dayPreview.iftarPreTitle, dayPreview.iftarPreBody);
                }

                if (settings.iftarExactAlert) {
                    pushItem(baseIftar, dayPreview.iftarExactTitle, dayPreview.iftarExactBody);
                }
            }
        }

        if (notifications.length > 0) {
            await LocalNotifications.schedule({ notifications });
        }
    } catch (err) {
        console.error('Error scheduling Ramadan notifications:', err);
    }
};
