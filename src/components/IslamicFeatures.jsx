import React, { useState, useEffect, useContext, useMemo, useCallback, useRef, memo } from 'react';
import { createPortal } from 'react-dom';
import { getRamadanInfo, getNextEidCountdown, toBengaliNumber } from '../utils/bengaliUtils';
import { districts } from '../data/districts';
import { MapPin, Clock, Moon, Lock, Unlock, Search, Target, Home, Star, Heart, Shield, Calendar, ArrowLeft, ChevronRight, Info, Settings, Sliders, CheckCircle2, RotateCcw, Save, X as CloseIcon, Bell, Check } from 'lucide-react';
import { Coordinates, CalculationMethod, PrayerTimes, Madhab } from 'adhan';
import { Geolocation } from '@capacitor/geolocation';
import { Capacitor } from '@capacitor/core';
import { AppContext } from '../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
    schedulePrayerNotifications,
    loadRamadanSettings,
    saveRamadanSettings,
    scheduleRamadanNotifications,
    cancelRamadanNotifications,
    resolveEffectiveRamadanDayTimes,
} from '../utils/notificationService';
import { getDynamicRamadanEidState } from '../utils/hijriCalendarUtils';
import RamadanEidSmartCard from './RamadanEidSmartCard';
import RamadanSchedulePanel from './RamadanSchedulePanel';
import CustomRamadanTimerPage, { RamadanNotStartedWarningModal } from './CustomRamadanTimerPage';
import {
    getWaqtIcon,
    LocationPinColorIcon,
    CustomSettingsClockIcon,
    RakaatBookIcon,
    NiyatDomeIcon,
    MeaningBadgeIcon,
} from './PrayerIcons';

// Global offline Hind Siliguri font stack
const WAQT_NAME_FONT = "'Anek Bangla', sans-serif";

// Helper: Format Jamaat time strictly in English digits (0-9) e.g. "05:20 AM"
const formatEnglishTime = (dateObj) => {
    if (!dateObj) return '--:--';
    const raw = dateObj.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
    });
    const bnToEn = { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9' };
    return raw.replace(/[০-৯]/g, (d) => bnToEn[d] || d);
};

// Isolated Memoized Countdown Digit Boxes (Frosted Dark Glass with Subtle Gold Border)
const CountdownDigitBoxes = memo(({ hrVal, minVal, secVal, language, t }) => (
    <div className="flex items-center justify-center space-x-2 sm:space-x-3 w-full max-w-xs mx-auto">
        <div className="bg-black/30 backdrop-blur-sm rounded-2xl py-2 px-3 sm:py-2.5 sm:px-4 border border-amber-200/20 text-center flex-1 shadow-inner">
            <span className="text-2xl sm:text-3xl font-black leading-none block text-white tabular-nums drop-shadow-xs">
                {language === 'bn' ? toBengaliNumber(hrVal) : hrVal}
            </span>
            <span className="text-[10px] font-bold text-[#FDE68A]/85 block uppercase mt-1">{t.hr}</span>
        </div>
        <span className="font-black text-[#FDE68A]/75 text-lg sm:text-xl">:</span>
        <div className="bg-black/30 backdrop-blur-sm rounded-2xl py-2 px-3 sm:py-2.5 sm:px-4 border border-amber-200/20 text-center flex-1 shadow-inner">
            <span className="text-2xl sm:text-3xl font-black leading-none block text-white tabular-nums drop-shadow-xs">
                {language === 'bn' ? toBengaliNumber(minVal) : minVal}
            </span>
            <span className="text-[10px] font-bold text-[#FDE68A]/85 block uppercase mt-1">{t.min}</span>
        </div>
        <span className="font-black text-[#FDE68A]/75 text-lg sm:text-xl">:</span>
        <div className="bg-black/30 backdrop-blur-sm rounded-2xl py-2 px-3 sm:py-2.5 sm:px-4 border border-amber-200/20 text-center flex-1 shadow-inner">
            <span className="text-2xl sm:text-3xl font-black leading-none block text-[#FDE68A] tabular-nums drop-shadow-xs">
                {language === 'bn' ? toBengaliNumber(secVal) : secVal}
            </span>
            <span className="text-[10px] font-bold text-[#FDE68A]/85 block uppercase mt-1">{t.sec}</span>
        </div>
    </div>
));

// Memoized Waqt Card for 60fps smooth list rendering
const WaqtCardItem = memo(({ p, themeObj, isCurrentActive, isNextUpcoming, isPassed, isFuture, remainingText, formattedTimeStr, language, onSelect }) => (
    <button
        type="button"
        onClick={() => onSelect(p)}
        style={{
            touchAction: 'manipulation',
            WebkitTapHighlightColor: 'transparent',
            transition: 'transform 80ms ease-out, box-shadow 150ms ease-out',
        }}
        className={`w-full flex items-center justify-between py-3 px-3.5 sm:py-3.5 sm:px-4 rounded-2xl border flex-shrink-0 relative overflow-hidden group cursor-pointer active:scale-[0.975] ${
            isCurrentActive
                ? `${themeObj.activeBg} ring-2 ring-white/40 shadow-lg scale-[1.01]`
                : `${themeObj.bg} ${themeObj.text} shadow-xs hover:shadow-sm`
        }`}
    >
        {/* Left Accent Strip */}
        <div className={`absolute top-0 left-0 w-1.5 h-full ${isCurrentActive ? 'bg-white/95' : themeObj.accentBar}`} />

        <div className="flex items-center space-x-3 min-w-0 pl-1">
            <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 shadow-xs border ${
                isCurrentActive
                    ? 'bg-white/95 border-white/50 shadow-md'
                    : 'bg-white/95 dark:bg-gray-900/90 border-white/80 dark:border-gray-700/70'
            }`}>
                {getWaqtIcon(p.id, 28)}
            </div>
            <div className="text-left min-w-0">
                <div className="flex items-center space-x-2">
                    <span
                        style={{ fontFamily: WAQT_NAME_FONT }}
                        className={`font-bold text-lg sm:text-[19px] block leading-tight tracking-wide truncate ${
                            isCurrentActive ? 'text-white drop-shadow-xs' : themeObj.nameColor
                        }`}
                    >
                        {p.name}
                    </span>
                    {isPassed && (
                        <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded-md bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[10px] sm:text-xs font-bold">
                            <CheckCircle2 size={11} className="text-emerald-600 dark:text-emerald-400" />
                            <span>{language === 'bn' ? 'অতিক্রান্ত' : 'Passed'}</span>
                        </span>
                    )}
                </div>

                <div className="flex items-center space-x-1 mt-0.5">
                    {isCurrentActive ? (
                        <div className="inline-flex items-center space-x-1 text-[10px] sm:text-xs font-bold opacity-95 text-emerald-100">
                            <Clock size={11} />
                            <span>{language === 'bn' ? 'ওয়াক্ত চলছে' : 'Active'}</span>
                            {remainingText && <span>({remainingText})</span>}
                        </div>
                    ) : isNextUpcoming ? (
                        <div className="inline-flex items-center space-x-1 text-[10px] sm:text-xs font-bold text-amber-700 dark:text-amber-300 bg-amber-400/20 px-1.5 py-0.5 rounded">
                            <Clock size={11} />
                            <span>{remainingText || (language === 'bn' ? 'আসন্ন ওয়াক্ত' : 'Upcoming')}</span>
                        </div>
                    ) : isFuture ? (
                        <span className="text-[10px] sm:text-xs font-medium text-gray-500 dark:text-gray-400">
                            {language === 'bn' ? 'রাকাত ও নিয়ত দেখুন' : 'Tap for Rakaat & Niyat'}
                        </span>
                    ) : null}
                </div>
            </div>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
            <span className={`font-black text-base sm:text-lg tabular-nums font-sans ${isCurrentActive ? 'text-white' : themeObj.timeText}`}>
                {formattedTimeStr}
            </span>
            <ChevronRight size={16} className={`opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all ${isCurrentActive ? 'text-white' : 'text-gray-400'}`} />
        </div>
    </button>
));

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

const prayerMetaData = {
    'fajr': {
        name: 'ফজর',
        rakat: '৪ রাকাআত (২ সুন্নাত ও ২ ফরজ)',
        niyat: 'নাওয়াইতু আন উসাল্লিয়া লিল্লাহি তা\'আলা রাকাআতাই সালাতিল ফাজরি ফারদুল্লাহি তা\'আলা মুতাওয়াজ্জিহান ইলা জিহাতিল কা\'বাতিশ শারীফাতি আল্লাহু আকবার।',
        meaning: 'আমি আল্লাহর উদ্দেশ্যে ক্বিবলামুখী হয়ে ফজরের দুই রাকাআত ফরজ নামাজ আদায়ের নিয়ত করছি, আল্লাহু আকবার।'
    },
    'dhuhr': {
        name: 'জোহর',
        rakat: '১২ রাকাআত (৪ সুন্নাত, ৪ ফরজ, ২ সুন্নাত ও ২ নফল)',
        niyat: 'নাওয়াইতু আন উসাল্লিয়া লিল্লাহি তা\'আলা আরবাআ রাকাআতি সালাতিয যুহরি ফারদুল্লাহি তা\'আলা মুতাওয়াজ্জিহান ইলা জিহাতিল কা\'বাতিশ শারীফাতি আল্লাহু আকবার।',
        meaning: 'আমি আল্লাহর উদ্দেশ্যে ক্বিবলামুখী হয়ে জোহরের চার রাকাআত ফরজ নামাজ আদায়ের নিয়ত করছি, আল্লাহু আকবার।'
    },
    'asr': {
        name: 'আছর',
        rakat: '৮ রাকাআত (৪ সুন্নাত ও ৪ ফরজ)',
        niyat: 'নাওয়াইতু আন উসাল্লিয়া লিল্লাহি তা\'আলা আরবাআ রাকাআতি সালাতিল আছরি ফারদুল্লাহি তা\'আলা মুতাওয়াজ্জিহান ইলা জিহাতিল কা\'বাতিশ শারীফাতি আল্লাহু আকবার।',
        meaning: 'আমি আল্লাহর উদ্দেশ্যে ক্বিবলামুখী হয়ে আসরের চার রাকাআত ফরজ নামাজ আদায়ের নিয়ত করছি, আল্লাহু আকবার।'
    },
    'maghrib': {
        name: 'মাগরিব',
        rakat: '৭ রাকাআত (৩ ফরজ, ২ সুন্নাত ও ২ নফল)',
        niyat: 'নাওয়াইতু আন উসাল্লিয়া লিল্লাহি তা\'আলা ছالاছা রাকাআতি সালাতিল মাগরিব ফারদুল্লাহি তা\'আলা মুতাওয়াজ্জিহান ইলা জিহাতিল কা\'বাতিশ শারীফাতি আল্লাহু আকবার।',
        meaning: 'আমি আল্লাহর উদ্দেশ্যে ক্বিবলামুখী হয়ে মাগরিবের তিন রাকাআত ফরজ নামাজ আদায়ের নিয়ত করছি, আল্লাহু আকবার।'
    },
    'isha': {
        name: 'এশা',
        rakat: '১৭ রাকাআত (৪ সুন্নাত, ৪ ফরজ, ২ সুন্নাত, ২ নফল, ৩ বিতর ও ২ নফল)',
        niyat: 'নাওয়াইতু আন উসাল্লিয়া লিল্লাহি তা\'আলা আরবাআ রাকাআতি সালাতিল ইশা-ই ফারদুল্লাহি তা\'আলা মুতাওয়াজ্জিহান ইলা জিহাতিল কা\'বাতিশ শারীফাতি allah-hu akbar.',
        meaning: 'আমি আল্লাহর উদ্দেশ্যে ক্বিবলামুখী হয়ে এশার চার রাকাআত ফরজ নামাজ আদায়ের নিয়ত করছি, আল্লাহু আকবার।'
    }
};

const CircularProgress = ({ size = 60, progress = 0, strokeWidth = 6, color = '#10b981', children }) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (progress / 100) * circumference;

    return (
        <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
            <svg width={size} height={size} className="transform -rotate-90">
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke="currentColor"
                    strokeWidth={strokeWidth}
                    fill="transparent"
                    className="text-gray-200 dark:text-gray-700 opacity-30"
                />
                <motion.circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke={color}
                    strokeWidth={strokeWidth}
                    fill="transparent"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: offset }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    strokeLinecap="round"
                />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
                {children}
            </div>
        </div>
    );
};

const IslamicFeatures = ({ onBack }) => {
    const { language, theme } = useContext(AppContext);
    const [selectedDistrict, setSelectedDistrict] = useState(() => {
        const saved = localStorage.getItem('lockedDistrict');
        return saved ? JSON.parse(saved) : (districts.find(d => d.name === 'ঢাকা') || districts[0]);
    });
    const [isLocked, setIsLocked] = useState(!!localStorage.getItem('lockedDistrict'));
    const [searchQuery, setSearchQuery] = useState('');
    const [showDistrictList, setShowDistrictList] = useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [userCoords, setUserCoords] = useState(null);
    const [isAutoLocation, setIsAutoLocation] = useState(localStorage.getItem('isAutoLocation') === 'true');

    // Custom Prayer Times Settings State
    const [isCustomTimesEnabled, setIsCustomTimesEnabled] = useState(() => {
        return localStorage.getItem('customPrayerTimesEnabled') === 'true';
    });

    const [customTimes, setCustomTimes] = useState(() => {
        const saved = localStorage.getItem('customPrayerTimes');
        return saved ? JSON.parse(saved) : {
            fajr: '05:00',
            dhuhr: '13:15',
            asr: '16:30',
            maghrib: '18:15',
            isha: '20:00'
        };
    });

    const [showCustomTimeModal, setShowCustomTimeModal] = useState(false);
    const [tempCustomEnabled, setTempCustomEnabled] = useState(false);
    const [tempCustomTimes, setTempCustomTimes] = useState(customTimes);

    // Keep current time updated
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    // Get current position if auto location is active
    useEffect(() => {
        let watchId = null;
        const initWatch = async () => {
            try {
                if (isAutoLocation) {
                    if (Capacitor.isNativePlatform()) {
                        watchId = await Geolocation.watchPosition({ enableHighAccuracy: true }, (position, err) => {
                            if (position) {
                                setUserCoords({
                                    latitude: position.coords.latitude,
                                    longitude: position.coords.longitude
                                });
                            }
                        });
                    } else if (navigator.geolocation) {
                        watchId = navigator.geolocation.watchPosition(
                            (position) => {
                                setUserCoords({
                                    latitude: position.coords.latitude,
                                    longitude: position.coords.longitude
                                });
                            },
                            (err) => console.warn('Web geolocation watch error:', err),
                            { enableHighAccuracy: true }
                        );
                    }
                } else {
                    setUserCoords(null);
                }
            } catch (err) {
                console.warn('Geolocation watch error caught silently:', err);
            }
        };
        initWatch();

        return () => {
            try {
                if (watchId !== null) {
                    if (Capacitor.isNativePlatform()) {
                        Geolocation.clearWatch({ id: watchId });
                    } else if (navigator.geolocation && typeof watchId === 'number') {
                        navigator.geolocation.clearWatch(watchId);
                    }
                }
            } catch (e) {
                console.warn('Clear geolocation watch failed silently:', e);
            }
        };
    }, [isAutoLocation]);

    // Fetch and parse prayer times from external district API/HTML (REST/Scraper)
    const syncPrayerTimes = async (districtName) => {
        const slug = districtSlugs[districtName] || 'dhaka';
        try {
            const res = await fetch(`https://salat.habibur.com/districts/${slug}/`);
            if (!res.ok) {
                console.warn(`Prayer times fetch HTTP status: ${res.status}`);
                return null;
            }
            const text = await res.text();
            
            const regex = /<td class=name>([^<]+)<\/td>\s*<td class=rounded>([^<]+)<\/td>\s*<td class=calculated>([^<]+)<\/td>/g;
            let match;
            const times = {};
            while ((match = regex.exec(text)) !== null) {
                const name = match[1];
                const calculatedTime = match[3].trim();
                
                if (name.includes('ফজর')) times.fajr = calculatedTime;
                if (name === 'জোহর') times.dhuhr = calculatedTime;
                if (name.includes('আসর (হানাফি)')) times.asr = calculatedTime;
                if (name.includes('মাগরিব')) times.maghrib = calculatedTime;
                if (name === 'ইশা') times.isha = calculatedTime;
            }

            if (times.fajr && times.dhuhr && times.asr && times.maghrib && times.isha) {
                localStorage.setItem('prayerTimes_' + slug, JSON.stringify(times));
                localStorage.setItem('prayerTimesUpdated_' + slug, String(Date.now()));
                return times;
            }
        } catch (e) {
            console.warn('Failed to sync prayer times due to CORS or network error, falling back silently:', e);
        }
        return null;
    };

    // 7-day automatic check sync logic
    useEffect(() => {
        const checkAndSync = async () => {
            try {
                if (isAutoLocation) return;
                const slug = districtSlugs[selectedDistrict.name] || 'dhaka';
                const lastUpdated = localStorage.getItem('prayerTimesUpdated_' + slug);
                
                const sevenDays = 7 * 24 * 60 * 60 * 1000;
                if (!lastUpdated || (Date.now() - parseInt(lastUpdated)) > sevenDays) {
                    const times = await syncPrayerTimes(selectedDistrict.name);
                    if (times) {
                        try {
                            await schedulePrayerNotifications();
                        } catch (err) {
                            console.warn('Silent error scheduling notifications:', err);
                        }
                    }
                }
            } catch (e) {
                console.warn('Silent error in checkAndSync:', e);
            }
        };
        checkAndSync();
    }, [selectedDistrict, isAutoLocation]);

    // Formatting last updated metadata
    const getFormattedUpdateDate = () => {
        const slug = districtSlugs[selectedDistrict.name] || 'dhaka';
        const lastUpdated = localStorage.getItem('prayerTimesUpdated_' + slug);
        const date = lastUpdated ? new Date(parseInt(lastUpdated)) : new Date();
        
        const dayNamesBn = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
        const monthNamesBn = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
        
        if (language === 'bn') {
            const dayName = dayNamesBn[date.getDay()];
            const day = toBengaliNumber(date.getDate());
            const month = monthNamesBn[date.getMonth()];
            const year = toBengaliNumber(date.getFullYear());
            return `${dayName}, ${day} ${month}, ${year}`;
        } else {
            return date.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
        }
    };

    // Memoize schedule times using custom times, synced times or offline Adhan fallback
    const scheduleTimes = useMemo(() => {
        // 1. User defined custom prayer times
        if (isCustomTimesEnabled && customTimes) {
            const parseCustom = (timeStr) => {
                if (!timeStr) return null;
                const parts = timeStr.trim().split(':');
                const h = parseInt(parts[0], 10) || 0;
                const m = parseInt(parts[1], 10) || 0;
                const d = new Date(currentTime);
                d.setHours(h, m, 0, 0);
                return d;
            };

            const f = parseCustom(customTimes.fajr);
            const d = parseCustom(customTimes.dhuhr);
            const a = parseCustom(customTimes.asr);
            const m = parseCustom(customTimes.maghrib);
            const i = parseCustom(customTimes.isha);

            if (f && d && a && m && i) {
                return {
                    fajr: f,
                    dhuhr: d,
                    asr: a,
                    maghrib: m,
                    isha: i,
                    isCustom: true,
                    currentPrayer: () => {
                        const now = currentTime;
                        if (now < f) return 'isha';
                        if (now < d) return 'fajr';
                        if (now < a) return 'dhuhr';
                        if (now < m) return 'asr';
                        if (now < i) return 'maghrib';
                        return 'isha';
                    },
                    nextPrayer: () => {
                        const now = currentTime;
                        if (now < f) return 'fajr';
                        if (now < d) return 'dhuhr';
                        if (now < a) return 'asr';
                        if (now < m) return 'maghrib';
                        if (now < i) return 'isha';
                        return 'none';
                    },
                    timeForPrayer: (key) => {
                        if (key === 'fajr') return f;
                        if (key === 'dhuhr') return d;
                        if (key === 'asr') return a;
                        if (key === 'maghrib') return m;
                        if (key === 'isha') return i;
                        return null;
                    }
                };
            }
        }

        // 2. District cached times
        const slug = districtSlugs[selectedDistrict.name] || 'dhaka';
        const cached = localStorage.getItem('prayerTimes_' + slug);
        
        if (cached && !isAutoLocation) {
            try {
                const times = JSON.parse(cached);
                const baseDate = currentTime;
                
                const parseTime = (timeStr) => {
                    const match = timeStr.match(/(\d+):(\d+):(\d+)\s*(am|pm)/i);
                    if (!match) return null;
                    let hours = parseInt(match[1]);
                    const minutes = parseInt(match[2]);
                    const seconds = parseInt(match[3]);
                    const isPm = match[4].toLowerCase() === 'pm';
                    
                    if (isPm && hours !== 12) hours += 12;
                    if (!isPm && hours === 12) hours = 0;
                    
                    const d = new Date(baseDate);
                    d.setHours(hours, minutes, seconds, 0);
                    return d;
                };

                const f = parseTime(times.fajr);
                const d = parseTime(times.dhuhr);
                const a = parseTime(times.asr);
                const m = parseTime(times.maghrib);
                const i = parseTime(times.isha);

                if (f && d && a && m && i) {
                    return {
                        fajr: f,
                        dhuhr: d,
                        asr: a,
                        maghrib: m,
                        isha: i,
                        isCustom: false,
                        currentPrayer: () => {
                            const now = currentTime;
                            if (now < f) return 'isha';
                            if (now < d) return 'fajr';
                            if (now < a) return 'dhuhr';
                            if (now < m) return 'asr';
                            if (now < i) return 'maghrib';
                            return 'isha';
                        },
                        nextPrayer: () => {
                            const now = currentTime;
                            if (now < f) return 'fajr';
                            if (now < d) return 'dhuhr';
                            if (now < a) return 'asr';
                            if (now < m) return 'maghrib';
                            if (now < i) return 'isha';
                            return 'none';
                        },
                        timeForPrayer: (key) => {
                            if (key === 'fajr') return f;
                            if (key === 'dhuhr') return d;
                            if (key === 'asr') return a;
                            if (key === 'maghrib') return m;
                            if (key === 'isha') return i;
                            return null;
                        }
                    };
                }
            } catch (e) {
                console.error('Error parsing cached prayer times:', e);
            }
        }

        // 3. Offline Adhan library fallback
        const params = CalculationMethod.Karachi();
        params.madhab = Madhab.Hanafi;
        
        let coords;
        if (userCoords) {
            coords = new Coordinates(userCoords.latitude, userCoords.longitude);
        } else {
            coords = new Coordinates(23.8103, 90.4125 + (selectedDistrict.offset / 4));
        }
        
        const adhanTimes = new PrayerTimes(coords, currentTime, params);
        return {
            fajr: adhanTimes.fajr,
            sunrise: adhanTimes.sunrise,
            dhuhr: adhanTimes.dhuhr,
            asr: adhanTimes.asr,
            maghrib: adhanTimes.maghrib,
            isha: adhanTimes.isha,
            isCustom: false,
            currentPrayer: () => adhanTimes.currentPrayer(),
            nextPrayer: () => adhanTimes.nextPrayer(),
            timeForPrayer: (key) => adhanTimes.timeForPrayer(key)
        };
    }, [selectedDistrict, currentTime.toDateString(), userCoords, isAutoLocation, isCustomTimesEnabled, customTimes]);

    const [eidCountdown, setEidCountdown] = useState(getNextEidCountdown());
    const [selectedPrayer, setSelectedPrayer] = useState(null);

    useEffect(() => {
        localStorage.setItem('isAutoLocation', isAutoLocation);
    }, [isAutoLocation]);

    const filteredDistricts = useMemo(() => {
        return districts.filter(d => d.name.includes(searchQuery) || d.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }, [searchQuery]);

    const ramadanInfo = useMemo(() => getRamadanInfo(), [currentTime.toDateString()]);

    const prayers = useMemo(() => [
        { id: 'fajr', name: language === 'bn' ? 'ফজর' : 'Fajr', time: scheduleTimes.fajr, icon: getWaqtIcon('fajr', 24) },
        { id: 'dhuhr', name: language === 'bn' ? 'জোহর' : 'Dhuhr', time: scheduleTimes.dhuhr, icon: getWaqtIcon('dhuhr', 24) },
        { id: 'asr', name: language === 'bn' ? 'আছর' : 'Asr', time: scheduleTimes.asr, icon: getWaqtIcon('asr', 24) },
        { id: 'maghrib', name: language === 'bn' ? 'মাগরিব' : 'Maghrib', time: scheduleTimes.maghrib, icon: getWaqtIcon('maghrib', 24) },
        { id: 'isha', name: language === 'bn' ? 'এশা' : 'Isha', time: scheduleTimes.isha, icon: getWaqtIcon('isha', 24) },
    ], [scheduleTimes, language]);

    const prayerThemes = useMemo(() => ({
        fajr: {
            bg: 'bg-sky-50/85 dark:bg-sky-950/30 border-sky-200/80 dark:border-sky-800/50 hover:border-sky-300',
            activeBg: 'bg-gradient-to-r from-sky-600 via-cyan-600 to-teal-700 text-white shadow-sky-600/30',
            accentBar: 'bg-gradient-to-b from-sky-400 to-amber-400',
            nameColor: 'text-sky-900 dark:text-sky-200',
            text: 'text-sky-950 dark:text-sky-100',
            timeText: 'text-sky-800 dark:text-sky-200'
        },
        dhuhr: {
            bg: 'bg-amber-50/85 dark:bg-amber-950/30 border-amber-200/80 dark:border-amber-800/50 hover:border-amber-300',
            activeBg: 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white shadow-amber-500/30',
            accentBar: 'bg-gradient-to-b from-amber-400 to-yellow-500',
            nameColor: 'text-amber-900 dark:text-amber-200',
            text: 'text-amber-950 dark:text-amber-100',
            timeText: 'text-amber-800 dark:text-amber-200'
        },
        asr: {
            bg: 'bg-orange-50/85 dark:bg-orange-950/30 border-orange-200/80 dark:border-orange-800/50 hover:border-orange-300',
            activeBg: 'bg-gradient-to-r from-orange-500 via-amber-600 to-orange-700 text-white shadow-orange-500/30',
            accentBar: 'bg-gradient-to-b from-orange-400 to-amber-500',
            nameColor: 'text-orange-900 dark:text-orange-200',
            text: 'text-orange-950 dark:text-orange-100',
            timeText: 'text-orange-800 dark:text-orange-200'
        },
        maghrib: {
            bg: 'bg-rose-50/85 dark:bg-rose-950/30 border-rose-200/80 dark:border-rose-800/50 hover:border-rose-300',
            activeBg: 'bg-gradient-to-r from-rose-600 via-pink-600 to-rose-700 text-white shadow-rose-600/30',
            accentBar: 'bg-gradient-to-b from-rose-500 to-orange-500',
            nameColor: 'text-rose-900 dark:text-rose-200',
            text: 'text-rose-950 dark:text-rose-100',
            timeText: 'text-rose-800 dark:text-rose-200'
        },
        isha: {
            bg: 'bg-indigo-50/85 dark:bg-indigo-950/30 border-indigo-200/80 dark:border-indigo-800/50 hover:border-indigo-300',
            activeBg: 'bg-gradient-to-r from-indigo-700 via-blue-800 to-slate-900 text-white shadow-indigo-600/30',
            accentBar: 'bg-gradient-to-b from-indigo-500 to-blue-600',
            nameColor: 'text-indigo-900 dark:text-indigo-200',
            text: 'text-indigo-950 dark:text-indigo-100',
            timeText: 'text-indigo-800 dark:text-indigo-200'
        }
    }), []);

    const { countdownStr, prayerProgress, displayNextName, displayNextKey } = useMemo(() => {
        const current = scheduleTimes.currentPrayer();
        let next = scheduleTimes.nextPrayer();

        let startTime = scheduleTimes.timeForPrayer(current);
        let endTime = scheduleTimes.timeForPrayer(next);
        let nextKey = next;

        // Isha to tomorrow's Fajr
        if (next === 'none' || !endTime) {
            if (isCustomTimesEnabled && customTimes) {
                const tomorrow = new Date(currentTime);
                tomorrow.setDate(tomorrow.getDate() + 1);
                const parts = (customTimes.fajr || '05:00').trim().split(':');
                tomorrow.setHours(parseInt(parts[0], 10) || 5, parseInt(parts[1], 10) || 0, 0, 0);
                endTime = tomorrow;
            } else {
                const tomorrow = new Date(currentTime);
                tomorrow.setDate(tomorrow.getDate() + 1);
                const params = CalculationMethod.Karachi();
                params.madhab = Madhab.Hanafi;
                const districtCoords = new Coordinates(23.8103, 90.4125 + (selectedDistrict.offset / 4));
                const tomorrowTimes = new PrayerTimes(districtCoords, tomorrow, params);
                endTime = tomorrowTimes.fajr;
            }
            nextKey = 'fajr';
        }

        // Mid-night to Fajr
        if (current === 'none' || !startTime) {
            if (isCustomTimesEnabled && customTimes) {
                const yesterday = new Date(currentTime);
                yesterday.setDate(yesterday.getDate() - 1);
                const parts = (customTimes.isha || '20:00').trim().split(':');
                yesterday.setHours(parseInt(parts[0], 10) || 20, parseInt(parts[1], 10) || 0, 0, 0);
                startTime = yesterday;
            } else {
                const yesterday = new Date(currentTime);
                yesterday.setDate(yesterday.getDate() - 1);
                const params = CalculationMethod.Karachi();
                params.madhab = Madhab.Hanafi;
                const districtCoords = new Coordinates(23.8103, 90.4125 + (selectedDistrict.offset / 4));
                const yesterdayTimes = new PrayerTimes(districtCoords, yesterday, params);
                startTime = yesterdayTimes.isha;
            }
        }

        const diff = endTime - currentTime;
        let cStr = '00:00:00';
        if (diff > 0) {
            const h = Math.floor(diff / (1000 * 60 * 60));
            const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const s = Math.floor((diff % (1000 * 60)) / 1000);
            cStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
        }

        const total = endTime - startTime;
        const elapsed = currentTime - startTime;
        const progressPercent = Math.min(100, Math.max(0, Math.round((elapsed / total) * 100)));

        const nName = prayers.find(p => p.id === nextKey)?.name || (nextKey.charAt(0).toUpperCase() + nextKey.slice(1));

        return {
            countdownStr: cStr,
            prayerProgress: progressPercent,
            displayNextName: nName,
            displayNextKey: nextKey
        };
    }, [scheduleTimes, currentTime, selectedDistrict.offset, prayers, isCustomTimesEnabled, customTimes]);

    const nextPrayerObj = useMemo(() => prayers.find(p => p.id === displayNextKey), [prayers, displayNextKey]);
    const nextPrayerAzanTime = nextPrayerObj?.time;
    const nextJamaatTime = useMemo(() => {
        if (!nextPrayerAzanTime) return null;
        const jTime = new Date(nextPrayerAzanTime);
        if (displayNextKey === 'fajr') jTime.setMinutes(jTime.getMinutes() + 20);
        else if (displayNextKey === 'maghrib') jTime.setMinutes(jTime.getMinutes() + 5);
        else jTime.setMinutes(jTime.getMinutes() + 15);
        return jTime;
    }, [nextPrayerAzanTime, displayNextKey]);

    const eidCountdownValue = useMemo(() => getNextEidCountdown(), [currentTime]);

    const currentPrayerKey = scheduleTimes.currentPrayer();

    // Helper: Remaining countdown string formatted for prayer card
    const formatRemainingTime = (targetDate) => {
        if (!targetDate) return '';
        const diff = targetDate - currentTime;
        if (diff <= 0) return '';
        const totalMinutes = Math.floor(diff / (1000 * 60));
        const h = Math.floor(totalMinutes / 60);
        const m = totalMinutes % 60;
        
        if (language === 'bn') {
            if (h > 0) {
                return `আর বাকি: ${toBengaliNumber(h)} ঘ. ${toBengaliNumber(m)} মি.`;
            }
            return `আর বাকি: ${toBengaliNumber(m)} মি.`;
        } else {
            if (h > 0) {
                return `Left: ${h}h ${m}m`;
            }
            return `Left: ${m}m`;
        }
    };

    // Helper: 3-State Prayer Status Classification
    const getWaqtStatus = (p) => {
        const isCurrentActive = currentPrayerKey === p.id;
        const isNextUpcoming = displayNextKey === p.id && !isCurrentActive;
        
        let pEndTime = null;
        let nextStart = null;
        
        if (p.id === 'fajr') {
            pEndTime = scheduleTimes.sunrise || scheduleTimes.dhuhr;
            nextStart = scheduleTimes.dhuhr;
        } else if (p.id === 'dhuhr') {
            pEndTime = scheduleTimes.asr;
            nextStart = scheduleTimes.asr;
        } else if (p.id === 'asr') {
            pEndTime = scheduleTimes.maghrib;
            nextStart = scheduleTimes.maghrib;
        } else if (p.id === 'maghrib') {
            pEndTime = scheduleTimes.isha;
            nextStart = scheduleTimes.isha;
        } else if (p.id === 'isha') {
            const tomorrow = new Date(currentTime);
            tomorrow.setDate(tomorrow.getDate() + 1);
            const parts = (isCustomTimesEnabled && customTimes?.fajr ? customTimes.fajr : '05:00').trim().split(':');
            tomorrow.setHours(parseInt(parts[0], 10) || 5, parseInt(parts[1], 10) || 0, 0, 0);
            pEndTime = tomorrow;
            nextStart = tomorrow;
        }

        // A prayer is PASSED if currentTime is past its end time, and it's NOT the active prayer.
        const isPassed = !isCurrentActive && currentTime >= p.time && pEndTime && currentTime >= pEndTime;

        let remainingText = '';
        if (isCurrentActive && nextStart) {
            remainingText = formatRemainingTime(nextStart);
        } else if (isNextUpcoming && p.time) {
            remainingText = formatRemainingTime(p.time);
        }

        return {
            isCurrentActive,
            isNextUpcoming,
            isPassed,
            isFuture: !isCurrentActive && !isNextUpcoming && !isPassed,
            remainingText
        };
    };

    const openCustomTimeModal = () => {
        setTempCustomEnabled(isCustomTimesEnabled);
        setTempCustomTimes({ ...customTimes });
        setShowCustomTimeModal(true);
    };

    const handleSaveCustomTimes = async () => {
        setIsCustomTimesEnabled(tempCustomEnabled);
        setCustomTimes(tempCustomTimes);
        localStorage.setItem('customPrayerTimesEnabled', String(tempCustomEnabled));
        localStorage.setItem('customPrayerTimes', JSON.stringify(tempCustomTimes));
        try {
            await schedulePrayerNotifications();
        } catch (e) {
            console.warn('Silent notification error on save custom times:', e);
        }
        setShowCustomTimeModal(false);
    };

    const handleResetToAutoTimes = () => {
        const formatTo24H = (date) => {
            if (!date) return '12:00';
            const h = String(date.getHours()).padStart(2, '0');
            const m = String(date.getMinutes()).padStart(2, '0');
            return `${h}:${m}`;
        };

        const params = CalculationMethod.Karachi();
        params.madhab = Madhab.Hanafi;
        const districtCoords = new Coordinates(23.8103, 90.4125 + (selectedDistrict.offset / 4));
        const adTimes = new PrayerTimes(districtCoords, currentTime, params);

        setTempCustomTimes({
            fajr: formatTo24H(adTimes.fajr),
            dhuhr: formatTo24H(adTimes.dhuhr),
            asr: formatTo24H(adTimes.asr),
            maghrib: formatTo24H(adTimes.maghrib),
            isha: formatTo24H(adTimes.isha)
        });
    };

    const t = language === 'bn' ? {
        districtTitle: 'আপনার জেলা নির্বাচন করুন',
        lockMsg: 'জেলা লক করা আছে',
        nextPrayer: 'পরবর্তী সালাত',
        prayerSchedule: 'আজকের নামাজের সময়সূচি',
        ramadanTitle: 'মাহে রমজান ২০২৬',
        currentRamadan: 'আজ কততম রমজান?',
        eidTitle: 'আসন্ন ঈদ স্পেশাল',
        toGo: 'উপলক্ষে বাকি আছে',
        sec: 'সেকেন্ড', min: 'মিনিট', hr: 'ঘণ্টা', day: 'দিন',
        daysPassed: 'দিন অতিবাহিত',
        daysLeft: 'বাকি',
        back: 'ফিরে যান',
        rakat: 'রাকাআত বিবরণ',
        niyat: 'নামাজের নিয়ত',
        meaning: 'বাংলা অর্থ',
        azanTime: 'আজান / ওয়াক্ত শুরু',
        jamaatTime: 'জামাত (সম্ভাব্য)',
        customTimeTitle: 'ওয়াক্তের কাস্টম সময় নির্ধারণ',
        useCustomTime: 'কাস্টম সময় ব্যবহার করুন',
        customDesc: 'আপনার স্থানীয় মসজিদের সাথে মিলিয়ে ওয়াক্তের সময় কাস্টমাইজ করুন।',
        resetAuto: 'ডিফল্ট সময়ে রিসেট',
        saveChanges: 'সংরক্ষণ করুন',
        cancel: 'বাতিল'
    } : {
        districtTitle: 'Select Your District',
        lockMsg: 'District is Locked',
        nextPrayer: 'Next Prayer',
        prayerSchedule: 'Today\'s Prayer Schedule',
        ramadanTitle: 'Holy Ramadan 2026',
        currentRamadan: 'Today is Ramadan Day',
        eidTitle: 'Upcoming Eid Special',
        toGo: 'Left for',
        sec: 'Sec', min: 'Min', hr: 'Hr', day: 'Day',
        daysPassed: 'Days Passed',
        daysLeft: 'Days Left',
        back: 'Go Back',
        rakat: 'Rakat Details',
        niyat: 'Prayer Niyat',
        meaning: 'Meaning',
        azanTime: 'Azan / Start',
        jamaatTime: 'Jamaat (Est.)',
        customTimeTitle: 'Custom Prayer Time Settings',
        useCustomTime: 'Use Custom Prayer Times',
        customDesc: 'Adjust prayer times according to your local mosque schedule.',
        resetAuto: 'Reset to Auto',
        saveChanges: 'Save Changes',
        cancel: 'Cancel'
    };

    const handleSelectPrayer = useCallback((p) => {
        setSelectedPrayer(p);
    }, []);

    // 2-Slide Hero Carousel state (0 = Live Waqt Timer, 1 = Ramadan & Eid Smart Card)
    const [activeHeroSlide, setActiveHeroSlide] = useState(0);
    const heroCarouselRef = useRef(null);

    // Custom Ramadan Sehri/Iftar Timers & Reminder state
    const [ramadanSettings, setRamadanSettings] = useState(() => loadRamadanSettings());
    const [showCustomRamadanPage, setShowCustomRamadanPage] = useState(false);
    const [showRamadanWarningModal, setShowRamadanWarningModal] = useState(false);

    const { sehriDate: effectiveRamadanFajr, iftarDate: effectiveRamadanMaghrib } = useMemo(() => {
        const today = new Date();
        const rState = getDynamicRamadanEidState(today);
        const dayNum = rState.isRamadan ? rState.ramadanDay : 1;
        return resolveEffectiveRamadanDayTimes(ramadanSettings, dayNum, today, scheduleTimes.fajr, scheduleTimes.maghrib);
    }, [ramadanSettings, scheduleTimes.fajr, scheduleTimes.maghrib, currentTime.toDateString()]);

    const handleSaveRamadanSettings = useCallback(async (nextSettings) => {
        setRamadanSettings(nextSettings);
        saveRamadanSettings(nextSettings);
        await scheduleRamadanNotifications(nextSettings, scheduleTimes.fajr, scheduleTimes.maghrib, selectedDistrict.offset, userCoords);
    }, [scheduleTimes.fajr, scheduleTimes.maghrib, selectedDistrict.offset, userCoords]);

    const handleResetRamadanSettings = useCallback(async (defaults) => {
        setRamadanSettings(defaults);
        saveRamadanSettings(defaults);
        await cancelRamadanNotifications();
    }, []);

    const handleToggleSehriReminder = useCallback(async () => {
        const rState = getDynamicRamadanEidState(new Date());
        if (!rState.isRamadan) {
            setShowRamadanWarningModal(true);
            return;
        }
        const next = { ...ramadanSettings, sehriReminderEnabled: !ramadanSettings.sehriReminderEnabled };
        setRamadanSettings(next);
        saveRamadanSettings(next);
        await scheduleRamadanNotifications(next, scheduleTimes.fajr, scheduleTimes.maghrib, selectedDistrict.offset, userCoords);
    }, [ramadanSettings, scheduleTimes.fajr, scheduleTimes.maghrib, selectedDistrict.offset, userCoords]);

    const handleToggleIftarReminder = useCallback(async () => {
        const rState = getDynamicRamadanEidState(new Date());
        if (!rState.isRamadan) {
            setShowRamadanWarningModal(true);
            return;
        }
        const next = { ...ramadanSettings, iftarReminderEnabled: !ramadanSettings.iftarReminderEnabled };
        setRamadanSettings(next);
        saveRamadanSettings(next);
        await scheduleRamadanNotifications(next, scheduleTimes.fajr, scheduleTimes.maghrib, selectedDistrict.offset, userCoords);
    }, [ramadanSettings, scheduleTimes.fajr, scheduleTimes.maghrib, selectedDistrict.offset, userCoords]);

    const handleHeroScroll = useCallback(() => {
        const el = heroCarouselRef.current;
        if (!el || !el.clientWidth) return;
        const idx = Math.round(el.scrollLeft / el.clientWidth);
        if (idx !== activeHeroSlide) {
            setActiveHeroSlide(idx);
        }
    }, [activeHeroSlide]);

    const scrollToHeroSlide = useCallback((idx) => {
        const el = heroCarouselRef.current;
        if (!el) return;
        setActiveHeroSlide(idx);
        el.scrollTo({ left: idx * el.clientWidth, behavior: 'smooth' });
    }, []);

    // Lock background scroll while Full-Screen Rakaat Details or Custom Prayer Times page is open
    const isFullScreenOverlayOpen = Boolean(selectedPrayer || showCustomTimeModal || showDistrictList);
    useEffect(() => {
        if (!isFullScreenOverlayOpen) return;
        const prevBody = document.body.style.overflow;
        const prevHtml = document.documentElement.style.overflow;
        document.body.style.overflow = 'hidden';
        document.documentElement.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = prevBody;
            document.documentElement.style.overflow = prevHtml;
        };
    }, [isFullScreenOverlayOpen]);

    const countdownParts = countdownStr.split(':');
    const hrVal = countdownParts[0] || '00';
    const minVal = countdownParts[1] || '00';
    const secVal = countdownParts[2] || '00';

    return (
        <div
            style={{ overscrollBehavior: 'contain' }}
            className="flex flex-col h-full max-w-lg mx-auto gap-3 sm:gap-3.5 pb-24 px-1 select-none"
        >
            {/* 1. TOP HERO CAROUSEL: 2-Slide Horizontal Swipe (Waqt Timer <-> Ramadan & Eid Smart Card) */}
            <div className="w-full shrink-0">
                <div
                    ref={heroCarouselRef}
                    onScroll={handleHeroScroll}
                    style={{
                        scrollSnapType: 'x mandatory',
                        scrollBehavior: 'smooth',
                        WebkitOverflowScrolling: 'touch',
                        touchAction: 'pan-x pan-y',
                    }}
                    className="flex w-full overflow-x-auto no-scrollbar rounded-[2rem]"
                >
                    {/* SLIDE 1: Premium Islamic Night Sky Animated Live Timer Card */}
                    <div
                        style={{ scrollSnapAlign: 'center', border: '1px solid rgba(245, 197, 99, 0.28)' }}
                        className="min-w-full flex-shrink-0 prayer-hero-animated p-4 sm:p-5 rounded-[2rem] text-white shadow-xl shadow-slate-950/50 relative overflow-hidden"
                    >
                {/* Decorative Islamic Animated Layer (z-0, pointer-events-none, 60fps GPU-only) */}
                <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden="true">
                    {/* Top Warm Antique Gold Arch/Dome Ambient Glow */}
                    <div
                        style={{ background: 'radial-gradient(ellipse at 50% -10%, rgba(245, 197, 99, 0.22) 0%, rgba(212, 175, 55, 0.06) 45%, transparent 72%)' }}
                        className="absolute inset-0"
                    />

                    {/* Subtle Islamic 8-Point Star Geometric Arabesque Pattern (opacity ~0.07) */}
                    <svg className="absolute inset-0 w-full h-full opacity-[0.075]" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <pattern id="islamicStarPattern" width="44" height="44" patternUnits="userSpaceOnUse">
                                <path d="M22 4L26 16L38 16L28 23L32 35L22 28L12 35L16 23L6 16L18 16Z" fill="none" stroke="#F5C563" strokeWidth="0.7" />
                                <rect x="15" y="15" width="14" height="14" transform="rotate(45 22 22)" fill="none" stroke="#F5C563" strokeWidth="0.55" />
                            </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="url(#islamicStarPattern)" />
                    </svg>

                    {/* Twinkling Subtle Night Sky Stars (Real tiny points, not AI sparkles) */}
                    <span className="islamic-star-twinkle absolute top-14 left-[20%] w-1 h-1 rounded-full bg-[#FDE68A]" style={{ animationDelay: '0s', animationDuration: '3.6s' }} />
                    <span className="islamic-star-twinkle absolute top-11 left-[34%] w-[3px] h-[3px] rounded-full bg-white" style={{ animationDelay: '1.1s', animationDuration: '4.4s' }} />
                    <span className="islamic-star-twinkle absolute top-16 right-[32%] w-1 h-1 rounded-full bg-[#FDE68A]" style={{ animationDelay: '0.6s', animationDuration: '3.9s' }} />
                    <span className="islamic-star-twinkle absolute top-12 right-[21%] w-[3px] h-[3px] rounded-full bg-amber-100" style={{ animationDelay: '1.8s', animationDuration: '4.6s' }} />
                    <span className="islamic-star-twinkle absolute top-24 left-[14%] w-[2.5px] h-[2.5px] rounded-full bg-white/90" style={{ animationDelay: '2.3s', animationDuration: '3.4s' }} />
                    <span className="islamic-star-twinkle absolute top-28 right-[13%] w-[3px] h-[3px] rounded-full bg-[#FDE68A]" style={{ animationDelay: '1.5s', animationDuration: '4.2s' }} />

                    {/* Gently Swaying Golden Islamic Lantern (ফানুস) — Left clear area */}
                    <div className="islamic-lantern-sway absolute top-11 left-3.5 opacity-80">
                        <svg width="24" height="52" viewBox="0 0 24 52" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <line x1="12" y1="0" x2="12" y2="12" stroke="#F5C563" strokeWidth="1.2" strokeOpacity="0.85" />
                            <path d="M8.5 14.5C8.5 12.6 10.1 11.2 12 11.2C13.9 11.2 15.5 12.6 15.5 14.5H8.5Z" fill="#D4AF37" />
                            <path d="M6.5 15.5H17.5L15.5 34.5H8.5L6.5 15.5Z" fill="#F5C563" fillOpacity="0.22" stroke="#F5C563" strokeWidth="1.2" />
                            <ellipse cx="12" cy="25" rx="2.6" ry="5.5" fill="#FDE68A" fillOpacity="0.85" />
                            <path d="M8 35H16L13.5 39H10.5L8 35Z" fill="#D4AF37" />
                            <circle cx="12" cy="41.5" r="1.4" fill="#FDE68A" />
                        </svg>
                    </div>

                    {/* Soft Glowing Golden Crescent — Right clear area */}
                    <div className="islamic-crescent-glow absolute top-12 right-4">
                        <svg width="26" height="26" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M16.8 4.2C12 4.2 8.2 8.2 8.5 13.1C8.8 17.5 12.5 21 16.9 21.2C19.1 21.3 21.1 20.5 22.6 19.2C20.5 19.6 18.2 18.8 16.6 17.2C14.3 14.9 14.2 11.1 16.1 8.6C17 7.4 18.3 6.5 19.7 6C18.9 4.8 17.9 4.2 16.8 4.2Z" fill="#F5C563" />
                        </svg>
                    </div>

                    {/* Subtle Mosque Dome & Minarets Silhouette at Bottom Edge (opacity ~0.10) */}
                    <svg className="absolute bottom-0 inset-x-0 w-full h-20 opacity-[0.11]" viewBox="0 0 400 80" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M0 80V64H34V34L39 20L44 34V64H74C78 46 95 34 114 34C133 34 150 46 154 64H168C174 36 192 22 200 16C208 22 226 36 232 64H246C250 46 267 34 286 34C305 34 322 46 326 64H356V34L361 20L366 34V64H400V80H0Z" fill="#F5C563" />
                    </svg>

                    {/* Soft Dark Readability Scrim */}
                    <div className="absolute inset-0 bg-black/15" />
                </div>

                <div className="relative z-10 flex flex-col space-y-3">
                    {/* Header Row: Back Button (if onBack) + Inline Location Selector Pill + Settings Button */}
                    <div className="w-full flex items-center justify-between gap-2">
                        <div className="flex items-center space-x-2 min-w-0">
                            {onBack && (
                                <button
                                    type="button"
                                    onClick={onBack}
                                    style={{ touchAction: 'manipulation' }}
                                    className="p-2 rounded-xl bg-black/30 hover:bg-black/40 active:scale-95 transition-all text-white border border-amber-200/20 shrink-0 cursor-pointer backdrop-blur-sm"
                                    title={language === 'bn' ? 'ফিরে যান' : 'Go Back'}
                                >
                                    <ArrowLeft size={18} />
                                </button>
                            )}

                            {/* Integrated Location Pill Chip */}
                            <button
                                type="button"
                                onClick={() => setShowDistrictList(true)}
                                style={{ touchAction: 'manipulation' }}
                                className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-black/30 hover:bg-black/40 rounded-full backdrop-blur-sm border border-amber-200/20 shadow-xs active:scale-95 transition-all min-w-0 text-left cursor-pointer"
                                title={t.districtTitle}
                            >
                                <LocationPinColorIcon size={16} />
                                <span className="text-xs sm:text-sm font-black text-white truncate max-w-[120px] sm:max-w-[150px]">
                                    {isAutoLocation ? (language === 'bn' ? 'অটো লোকেশন' : 'Auto Location') : selectedDistrict.name}
                                </span>
                                {isLocked && <Lock size={12} className="text-[#FDE68A] shrink-0" />}
                            </button>
                        </div>

                        {/* Top Right Action Row: Status Pill + Settings Gear */}
                        <div className="flex items-center space-x-2 shrink-0">
                            <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 bg-black/30 backdrop-blur-sm rounded-full border border-amber-200/20 text-[11px] font-black text-[#FDE68A]">
                                <span className="w-2 h-2 rounded-full bg-[#F5C563] animate-ping" />
                                <span>{t.nextPrayer}</span>
                            </div>

                            <button
                                type="button"
                                onClick={openCustomTimeModal}
                                style={{ touchAction: 'manipulation' }}
                                className="p-2 rounded-xl bg-black/30 hover:bg-black/40 active:scale-95 transition-all text-white border border-amber-200/20 shadow-xs cursor-pointer backdrop-blur-sm"
                                title={t.customTimeTitle}
                            >
                                <CustomSettingsClockIcon size={18} />
                            </button>
                        </div>
                    </div>

                    {/* Next Prayer Title & Live Digital Countdown Grid */}
                    <div className="flex flex-col items-center text-center pt-1 pb-1">
                        <div className="flex items-center justify-center space-x-2.5 mb-1">
                            <h2
                                style={{ fontFamily: WAQT_NAME_FONT, textShadow: '0 2px 10px rgba(0, 0, 0, 0.45)' }}
                                className="text-3xl sm:text-4xl font-bold tracking-wide text-white leading-tight"
                            >
                                {displayNextName}
                            </h2>
                            {nextPrayerObj?.id && (
                                <div className="w-9 h-9 rounded-xl bg-white/95 flex items-center justify-center shrink-0 shadow-md border border-amber-200/40">
                                    {getWaqtIcon(nextPrayerObj.id, 24)}
                                </div>
                            )}
                        </div>
                        <span
                            style={{ textShadow: '0 1px 4px rgba(0, 0, 0, 0.45)' }}
                            className="text-xs font-bold text-[#FDE68A]/95 mb-3 block"
                        >
                            {language === 'bn' ? 'ওয়াক্ত শুরু হতে বাকি আছে' : 'Time remaining until start'}
                        </span>

                        {/* Isolated Memoized Digital Countdown Boxes */}
                        <CountdownDigitBoxes
                            hrVal={hrVal}
                            minVal={minVal}
                            secVal={secVal}
                            language={language}
                            t={t}
                        />
                    </div>

                    {/* Azan & Jamaat Time Schedule Row — Crisp Single-Line Fit, Both Times in English Digits */}
                    <div className="grid grid-cols-2 gap-2 w-full pt-2.5 border-t border-amber-200/20">
                        <div className="bg-black/30 backdrop-blur-sm rounded-2xl px-2.5 py-2 border border-amber-200/20 flex items-center justify-between gap-1 whitespace-nowrap overflow-hidden min-h-[38px]">
                            <span
                                style={{ textShadow: '0 1px 3px rgba(0, 0, 0, 0.35)' }}
                                className="text-[10.5px] sm:text-xs font-bold text-white/90 whitespace-nowrap shrink-0"
                            >
                                {language === 'bn' ? 'আজান/শুরু:' : `${t.azanTime}:`}
                            </span>
                            <span className="text-[11.5px] sm:text-sm font-black font-sans text-white whitespace-nowrap tabular-nums">
                                {formatEnglishTime(nextPrayerAzanTime)}
                            </span>
                        </div>
                        <div className="bg-black/30 backdrop-blur-sm rounded-2xl px-2 sm:px-2.5 py-2 border border-amber-200/20 flex items-center justify-between gap-1 whitespace-nowrap overflow-hidden min-h-[38px]">
                            <span
                                style={{ textShadow: '0 1px 3px rgba(0, 0, 0, 0.35)' }}
                                className="text-[9.5px] sm:text-xs font-bold text-white/90 whitespace-nowrap shrink-0"
                            >
                                {t.jamaatTime}:
                            </span>
                            <span className="text-[11.5px] sm:text-sm font-black font-sans text-[#FDE68A] whitespace-nowrap tabular-nums">
                                {formatEnglishTime(nextJamaatTime)}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

                    {/* SLIDE 2: Dynamic Ramadan & Eid Smart Card */}
                    <div style={{ scrollSnapAlign: 'center' }} className="min-w-full flex-shrink-0">
                        <RamadanEidSmartCard
                            fajrTime={effectiveRamadanFajr}
                            maghribTime={effectiveRamadanMaghrib}
                            language={language}
                            dateKey={currentTime.toDateString()}
                        />
                    </div>
                </div>

                {/* Clean Interactive Slide Indicator Pills (ওয়াক্ত • রমজান) */}
                <div className="flex items-center justify-center gap-2 mt-2">
                    <button
                        type="button"
                        onClick={() => scrollToHeroSlide(0)}
                        style={{ touchAction: 'manipulation' }}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold transition-all cursor-pointer ${
                            activeHeroSlide === 0
                                ? 'bg-emerald-700 text-white shadow-xs'
                                : 'bg-gray-200/80 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                        }`}
                    >
                        <span className={`w-1.5 h-1.5 rounded-full ${activeHeroSlide === 0 ? 'bg-amber-300' : 'bg-gray-400'}`} />
                        <span>{language === 'bn' ? 'ওয়াক্ত' : 'Waqt'}</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => scrollToHeroSlide(1)}
                        style={{ touchAction: 'manipulation' }}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold transition-all cursor-pointer ${
                            activeHeroSlide === 1
                                ? 'bg-emerald-700 text-white shadow-xs'
                                : 'bg-gray-200/80 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                        }`}
                    >
                        <span className={`w-1.5 h-1.5 rounded-full ${activeHeroSlide === 1 ? 'bg-amber-300' : 'bg-gray-400'}`} />
                        <span>{language === 'bn' ? 'রমজান ও ঈদ' : 'Ramadan & Eid'}</span>
                    </button>
                </div>
            </div>

            {/* 2. SLIDE-LINKED DYNAMIC BODY: Slide 1 = 5 Waqt Schedule | Slide 2 = Ramadan Schedule & Reminders */}
            {activeHeroSlide === 0 ? (
                <motion.div
                    key="waqt-body"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0, transitionEnd: { transform: 'none' } }}
                    transition={{ duration: 0.2 }}
                    className="space-y-3"
                >
                    <div className="space-y-2.5 flex-col justify-center">
                        <div className="flex items-center justify-between px-1 mb-0.5">
                            <h3 className="text-xs font-black text-emerald-800 dark:text-emerald-400 uppercase tracking-wider">
                                {t.prayerSchedule}
                            </h3>
                            {isCustomTimesEnabled ? (
                                <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-0.5 rounded-full border border-amber-200 dark:border-amber-800/40 font-sans">
                                    {language === 'bn' ? 'কাস্টম সময়' : 'Custom Times'}
                                </span>
                            ) : (
                                <span className="text-[10px] text-gray-400 dark:text-gray-500 font-bold">
                                    {getFormattedUpdateDate()}
                                </span>
                            )}
                        </div>

                        {prayers.map((p) => {
                            const { isCurrentActive, isNextUpcoming, isPassed, isFuture, remainingText } = getWaqtStatus(p);
                            const themeObj = prayerThemes[p.id] || prayerThemes.fajr;
                            const formattedTimeStr = p.time.toLocaleTimeString(language === 'bn' ? 'bn-BD' : 'en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

                            return (
                                <WaqtCardItem
                                    key={p.id}
                                    p={p}
                                    themeObj={themeObj}
                                    isCurrentActive={isCurrentActive}
                                    isNextUpcoming={isNextUpcoming}
                                    isPassed={isPassed}
                                    isFuture={isFuture}
                                    remainingText={remainingText}
                                    formattedTimeStr={formattedTimeStr}
                                    language={language}
                                    onSelect={handleSelectPrayer}
                                />
                            );
                        })}
                    </div>

                    {/* 3. SALAT BANNER IMAGE: Shifted Upwards & Beautifully Visible Banner */}
                    <div className="w-full rounded-2xl overflow-hidden shadow-xs border border-emerald-100/60 dark:border-gray-800/80 bg-white/40 dark:bg-gray-800/40 shrink-0 flex items-center justify-center p-1">
                        <img
                            src="/salatimg.png"
                            alt="Salat Info Banner"
                            className="w-full h-auto max-h-48 object-contain rounded-2xl transition-transform duration-300 hover:scale-[1.01]"
                            loading="lazy"
                        />
                    </div>
                </motion.div>
            ) : (
                <motion.div
                    key="ramadan-body"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0, transitionEnd: { transform: 'none' } }}
                    transition={{ duration: 0.2 }}
                >
                    <RamadanSchedulePanel
                        ramadanSettings={ramadanSettings}
                        autoFajr={scheduleTimes.fajr}
                        autoMaghrib={scheduleTimes.maghrib}
                        districtName={isAutoLocation ? (language === 'bn' ? 'অটো লোকেশন' : 'Auto Location') : selectedDistrict.name}
                        language={language}
                        dateKey={currentTime.toDateString()}
                        onToggleSehriReminder={handleToggleSehriReminder}
                        onToggleIftarReminder={handleToggleIftarReminder}
                        onOpenCustomTimerPage={() => setShowCustomRamadanPage(true)}
                    />
                </motion.div>
            )}

            {/* 7. FULL-PAGE CUSTOM RAMADAN SEHRI & IFTAR TIMER SETUP (Portal -> document.body, z-[9999]) */}
            <CustomRamadanTimerPage
                isOpen={showCustomRamadanPage}
                initialSettings={ramadanSettings}
                districtOffset={selectedDistrict.offset}
                userCoords={userCoords}
                language={language}
                onClose={() => setShowCustomRamadanPage(false)}
                onSaveSettings={handleSaveRamadanSettings}
                onResetAll={handleResetRamadanSettings}
                onShowRamadanWarning={() => setShowRamadanWarningModal(true)}
            />

            {/* 8. RAMADAN NOT STARTED WARNING POPUP MODAL (Portal -> document.body, z-[10000]) */}
            <RamadanNotStartedWarningModal
                isOpen={showRamadanWarningModal}
                language={language}
                onClose={() => setShowRamadanWarningModal(false)}
            />

            {/* 4. DISTRICT SELECTOR POPUP MODAL (React Portal -> document.body, z-[9999]) */}
            {typeof document !== 'undefined' && createPortal(
                <AnimatePresence>
                    {showDistrictList && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            onClick={() => setShowDistrictList(false)}
                            className={`fixed inset-0 w-screen h-screen h-[100dvh] bg-black/70 backdrop-blur-xs z-[9999] flex items-center justify-center p-4 ${language === 'en' ? 'font-sans' : 'calendar-page-font'}`}
                        >
                            <motion.div
                                initial={{ scale: 0.93, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.93, opacity: 0 }}
                                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                                onClick={(e) => e.stopPropagation()}
                                className="bg-white dark:bg-gray-900 border border-emerald-100 dark:border-gray-800 rounded-3xl p-5 w-full max-w-md flex flex-col max-h-[82dvh] text-gray-800 dark:text-white shadow-2xl overflow-hidden"
                            >
                            {/* Modal Header */}
                            <div className="flex justify-between items-center pb-3 border-b border-gray-100 dark:border-gray-800">
                                <div className="flex items-center space-x-2">
                                    <MapPin className="text-emerald-600 dark:text-emerald-400" size={18} />
                                    <h3 className="text-base font-black text-emerald-950 dark:text-white">
                                        {t.districtTitle}
                                    </h3>
                                </div>
                                <button
                                    onClick={() => setShowDistrictList(false)}
                                    className="p-1.5 rounded-full text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                >
                                    <CloseIcon size={18} />
                                </button>
                            </div>

                            {/* Search & Auto-Location / Lock Controls */}
                            <div className="space-y-2.5 my-3">
                                <div className="flex items-center space-x-2 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                                    <Search size={16} className="text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder={language === 'bn' ? 'জেলা খুঁজুন...' : 'Search district...'}
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="bg-transparent w-full outline-none text-sm font-bold text-gray-900 dark:text-white"
                                    />
                                </div>

                                <div className="flex items-center justify-between gap-2">
                                    <button
                                        onClick={() => {
                                            setIsAutoLocation(!isAutoLocation);
                                            setShowDistrictList(false);
                                        }}
                                        className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center space-x-1.5 border transition-all ${
                                            isAutoLocation 
                                                ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm' 
                                                : 'bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700'
                                        }`}
                                    >
                                        <Target size={14} className={isAutoLocation ? 'animate-pulse' : ''} />
                                        <span>{language === 'bn' ? 'অটো লোকেশন (GPS)' : 'Auto Location'}</span>
                                    </button>

                                    <button
                                        onClick={async () => {
                                            const newState = !isLocked;
                                            setIsLocked(newState);
                                            if (newState) {
                                                localStorage.setItem('lockedDistrict', JSON.stringify(selectedDistrict));
                                                await syncPrayerTimes(selectedDistrict.name);
                                                schedulePrayerNotifications();
                                            } else {
                                                localStorage.removeItem('lockedDistrict');
                                            }
                                        }}
                                        className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center space-x-1.5 border transition-all ${
                                            isLocked 
                                                ? 'bg-amber-600 text-white border-amber-600' 
                                                : 'bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700'
                                        }`}
                                    >
                                        {isLocked ? <Lock size={14} /> : <Unlock size={14} />}
                                        <span>{isLocked ? (language === 'bn' ? 'লকড' : 'Locked') : (language === 'bn' ? 'লক করুন' : 'Lock')}</span>
                                    </button>
                                </div>
                            </div>

                            {/* 64 Districts List */}
                            <div className="flex-1 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800 pr-1 no-scrollbar max-h-60">
                                {filteredDistricts.map(d => (
                                    <button
                                        key={d.name}
                                        onClick={async () => {
                                            setSelectedDistrict(d);
                                            setIsAutoLocation(false);
                                            setSearchQuery('');
                                            setShowDistrictList(false);
                                            await syncPrayerTimes(d.name);
                                            schedulePrayerNotifications();
                                        }}
                                        className={`w-full text-left p-3 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 font-bold transition-colors flex items-center justify-between rounded-xl ${
                                            selectedDistrict.name === d.name && !isAutoLocation ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' : ''
                                        }`}
                                    >
                                        <span className="text-sm">{d.name}</span>
                                        <ChevronRight size={14} className="text-gray-300" />
                                    </button>
                                ))}
                            </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>,
                document.body
            )}

            {/* 5. FULL-SCREEN RAKAAT DETAILS PAGE (React Portal -> document.body, hides Bottom MenuBar) */}
            {typeof document !== 'undefined' && createPortal(
                <AnimatePresence>
                    {selectedPrayer && (() => {
                        const data = prayerMetaData[selectedPrayer.id];
                        const waqtTheme = prayerThemes[selectedPrayer.id] || prayerThemes.fajr;
                        return (
                            <motion.div
                                initial={{ opacity: 0, x: 24 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 24 }}
                                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                                style={{
                                    paddingTop: 'max(env(safe-area-inset-top, 0px), 0px)',
                                    paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 16px)',
                                }}
                                className={`fixed inset-0 w-screen h-screen h-[100dvh] z-[9999] bg-emerald-50 dark:bg-gray-950 flex flex-col select-none ${language === 'en' ? 'font-sans' : 'calendar-page-font'}`}
                            >
                                {/* Vibrant Top Header Bar */}
                                <div className={`w-full px-4 py-3.5 ${waqtTheme.activeBg} shadow-lg shrink-0`}>
                                    <div className="max-w-lg mx-auto grid grid-cols-[40px_1fr_40px] items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setSelectedPrayer(null)}
                                            style={{ touchAction: 'manipulation' }}
                                            className="w-10 h-10 rounded-2xl bg-white/20 hover:bg-white/30 active:scale-90 text-white flex items-center justify-center transition-transform cursor-pointer border border-white/20"
                                            aria-label={language === 'bn' ? 'ফিরে যান' : 'Go Back'}
                                        >
                                            <ArrowLeft size={20} />
                                        </button>

                                        <div className="flex flex-col items-center justify-center text-center min-w-0">
                                            <div className="inline-flex items-center space-x-2">
                                                <div className="w-8 h-8 rounded-xl bg-white/95 flex items-center justify-center shadow-sm shrink-0">
                                                    {getWaqtIcon(selectedPrayer.id, 22)}
                                                </div>
                                                <h2
                                                    style={{ fontFamily: WAQT_NAME_FONT }}
                                                    className="text-xl sm:text-2xl font-bold text-white tracking-wide truncate"
                                                >
                                                    {selectedPrayer.name}
                                                </h2>
                                            </div>
                                            <p className="text-xs font-semibold text-white/85 mt-0.5">
                                                {t.rakat}
                                            </p>
                                        </div>

                                        <div className="w-10 h-10" aria-hidden="true" />
                                    </div>
                                </div>

                                {/* Scrollable Rakaat & Niyat Content */}
                                <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 no-scrollbar">
                                    <div className="max-w-lg mx-auto space-y-4">
                                        {/* Rakaat Card */}
                                        <div className="p-5 rounded-3xl bg-white dark:bg-gray-900 border border-emerald-100 dark:border-gray-800 shadow-md space-y-2.5">
                                            <div className="flex items-center space-x-2">
                                                <RakaatBookIcon size={20} />
                                                <span className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                                                    {t.rakat}
                                                </span>
                                            </div>
                                            <p className="text-lg sm:text-xl font-black text-gray-800 dark:text-white leading-relaxed">
                                                {data.rakat}
                                            </p>
                                        </div>

                                        {/* Arabic Niyat Card */}
                                        <div className="p-5 rounded-3xl bg-white dark:bg-gray-900 border border-emerald-100 dark:border-gray-800 shadow-md space-y-3">
                                            <div className="flex items-center space-x-2">
                                                <NiyatDomeIcon size={20} />
                                                <span className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                                                    {t.niyat}
                                                </span>
                                            </div>
                                            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/30 p-5 rounded-2xl border border-emerald-200/70 dark:border-emerald-800/50">
                                                <p className="text-2xl font-bold text-emerald-950 dark:text-emerald-100 leading-loose text-center font-arabic" dir="rtl">
                                                    {data.niyat}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Bengali Meaning Card */}
                                        <div className="p-5 rounded-3xl bg-white dark:bg-gray-900 border border-indigo-100 dark:border-gray-800 shadow-md space-y-2.5">
                                            <div className="flex items-center space-x-2">
                                                <MeaningBadgeIcon size={20} />
                                                <span className="text-xs font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
                                                    {t.meaning}
                                                </span>
                                            </div>
                                            <p className="text-base sm:text-lg font-semibold text-gray-700 dark:text-gray-200 leading-relaxed italic">
                                                "{data.meaning}"
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })()}
                </AnimatePresence>,
                document.body
            )}

            {/* 6. FULL-PAGE COLORFUL CUSTOM PRAYER TIMES SETTINGS (React Portal -> document.body, hides Bottom MenuBar) */}
            {typeof document !== 'undefined' && createPortal(
                <AnimatePresence>
                    {showCustomTimeModal && (
                        <motion.div
                            initial={{ opacity: 0, x: 24 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 24 }}
                            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                            style={{
                                paddingTop: 'max(env(safe-area-inset-top, 0px), 0px)',
                            }}
                            className="fixed inset-0 w-screen h-screen h-[100dvh] z-[9999] bg-emerald-50 dark:bg-gray-950 flex flex-col font-siliguri select-none"
                        >
                            {/* Vibrant Colored Top Header Bar */}
                            <div className="w-full px-4 py-3.5 bg-gradient-to-r from-emerald-700 via-teal-700 to-cyan-800 text-white shadow-lg shrink-0">
                                <div className="max-w-lg mx-auto grid grid-cols-[40px_1fr_40px] items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setShowCustomTimeModal(false)}
                                        style={{ touchAction: 'manipulation' }}
                                        className="w-10 h-10 rounded-2xl bg-white/15 hover:bg-white/25 active:scale-90 text-white flex items-center justify-center transition-transform cursor-pointer border border-white/20"
                                        aria-label={language === 'bn' ? 'ফিরে যান' : 'Go Back'}
                                    >
                                        <ArrowLeft size={20} />
                                    </button>

                                    <div className="flex flex-col items-center justify-center text-center min-w-0">
                                        <div className="inline-flex items-center space-x-2">
                                            <CustomSettingsClockIcon size={20} />
                                            <h3
                                                style={{ fontFamily: WAQT_NAME_FONT }}
                                                className="text-lg sm:text-xl font-bold text-white tracking-wide truncate"
                                            >
                                                {t.customTimeTitle}
                                            </h3>
                                        </div>
                                        <p className="text-[11px] font-semibold text-emerald-100/90 mt-0.5 truncate max-w-full">
                                            {language === 'bn' ? 'আপনার এলাকার মসজিদের জামাত/ওয়াক্ত সময় সেট করুন' : 'Set custom prayer or jamaat times'}
                                        </p>
                                    </div>

                                    <div className="w-10 h-10" aria-hidden="true" />
                                </div>
                            </div>

                            {/* Scrollable Colorful Waqt Cards Area */}
                            <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 no-scrollbar">
                                <div className="max-w-lg mx-auto space-y-3.5">
                                    {/* Enable/Disable Toggle Card */}
                                    <div className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-gray-900 border border-emerald-200/80 dark:border-emerald-800/50 shadow-sm">
                                        <div className="pr-3">
                                            <span className="text-sm sm:text-base font-black text-emerald-950 dark:text-white block">
                                                {t.useCustomTime}
                                            </span>
                                            <span className="text-xs text-emerald-700/80 dark:text-emerald-300/80 font-semibold">
                                                {tempCustomEnabled
                                                    ? (language === 'bn' ? 'কাস্টম ওয়াক্ত সময় চালু আছে' : 'Custom times enabled')
                                                    : (language === 'bn' ? 'ডিফল্ট জেলা সময় চালু আছে' : 'Auto district times active')}
                                            </span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setTempCustomEnabled(!tempCustomEnabled)}
                                            style={{ touchAction: 'manipulation' }}
                                            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                                                tempCustomEnabled ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-700'
                                            }`}
                                        >
                                            <span
                                                className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                                    tempCustomEnabled ? 'translate-x-5' : 'translate-x-0'
                                                }`}
                                            />
                                        </button>
                                    </div>

                                    {/* 5 Pastel-Tinted Waqt Time Cards */}
                                    <div className="space-y-2.5">
                                        {[
                                            { id: 'fajr', bn: 'ফজর', en: 'Fajr', card: 'bg-sky-50/90 dark:bg-sky-950/35 border-sky-200/80 dark:border-sky-800/50 border-l-sky-500', label: 'text-sky-900 dark:text-sky-200' },
                                            { id: 'dhuhr', bn: 'জোহর', en: 'Dhuhr', card: 'bg-amber-50/90 dark:bg-amber-950/35 border-amber-200/80 dark:border-amber-800/50 border-l-amber-500', label: 'text-amber-900 dark:text-amber-200' },
                                            { id: 'asr', bn: 'আছর', en: 'Asr', card: 'bg-orange-50/90 dark:bg-orange-950/35 border-orange-200/80 dark:border-orange-800/50 border-l-orange-500', label: 'text-orange-900 dark:text-orange-200' },
                                            { id: 'maghrib', bn: 'মাগরিব', en: 'Maghrib', card: 'bg-rose-50/90 dark:bg-rose-950/35 border-rose-200/80 dark:border-rose-800/50 border-l-rose-500', label: 'text-rose-900 dark:text-rose-200' },
                                            { id: 'isha', bn: 'এশা', en: 'Isha', card: 'bg-indigo-50/90 dark:bg-indigo-950/35 border-indigo-200/80 dark:border-indigo-800/50 border-l-indigo-500', label: 'text-indigo-900 dark:text-indigo-200' }
                                        ].map((item) => (
                                            <div
                                                key={item.id}
                                                className={`flex items-center justify-between p-3.5 rounded-2xl border border-l-4 shadow-xs ${item.card}`}
                                            >
                                                <div className="flex items-center space-x-3">
                                                    <div className="w-11 h-11 rounded-2xl bg-white/95 dark:bg-gray-900/90 border border-white/80 dark:border-gray-700/70 flex items-center justify-center shadow-xs shrink-0">
                                                        {getWaqtIcon(item.id, 28)}
                                                    </div>
                                                    <div>
                                                        <span
                                                            style={{ fontFamily: WAQT_NAME_FONT }}
                                                            className={`font-bold text-lg block leading-tight ${item.label}`}
                                                        >
                                                            {language === 'bn' ? item.bn : item.en}
                                                        </span>
                                                        <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                                                            {language === 'bn' ? 'সময় পরিবর্তন করুন' : 'Pick time'}
                                                        </span>
                                                    </div>
                                                </div>

                                                <input
                                                    type="time"
                                                    value={tempCustomTimes[item.id] || '12:00'}
                                                    onChange={(e) => {
                                                        setTempCustomTimes({
                                                            ...tempCustomTimes,
                                                            [item.id]: e.target.value
                                                        });
                                                    }}
                                                    className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2 text-sm font-mono font-black text-gray-900 dark:text-white outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 shadow-xs"
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Sticky Bottom Action Bar with Safe Area Support */}
                            <div
                                style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 14px)' }}
                                className="w-full px-4 pt-3 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-t border-gray-200/80 dark:border-gray-800 shrink-0"
                            >
                                <div className="max-w-lg mx-auto grid grid-cols-2 gap-3">
                                    <button
                                        type="button"
                                        onClick={handleResetToAutoTimes}
                                        style={{ touchAction: 'manipulation' }}
                                        className="py-3.5 px-3 rounded-2xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 font-black text-sm flex items-center justify-center space-x-1.5 transition-transform active:scale-95 cursor-pointer border border-gray-200 dark:border-gray-700"
                                    >
                                        <RotateCcw size={16} />
                                        <span>{t.resetAuto}</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleSaveCustomTimes}
                                        style={{ touchAction: 'manipulation' }}
                                        className="py-3.5 px-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-sm flex items-center justify-center space-x-1.5 shadow-lg shadow-emerald-600/30 active:scale-95 transition-transform cursor-pointer"
                                    >
                                        <Save size={16} />
                                        <span>{t.saveChanges}</span>
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>,
                document.body
            )}
        </div>
    );
};

export default IslamicFeatures;
