import React, { useState, useEffect, useContext, useMemo } from 'react';
import { getRamadanInfo, getNextEidCountdown, toBengaliNumber } from '../utils/bengaliUtils';
import { districts } from '../data/districts';
import { MapPin, Clock, Moon, Lock, Unlock, Search, Target, Home, Star, Heart, Shield, Calendar, ArrowLeft, ChevronRight, Info, Settings, Sliders, CheckCircle2, RotateCcw, Save, X as CloseIcon, Bell, Check } from 'lucide-react';
import { Coordinates, CalculationMethod, PrayerTimes, Madhab } from 'adhan';
import { Geolocation } from '@capacitor/geolocation';
import { Capacitor } from '@capacitor/core';
import { AppContext } from '../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import { schedulePrayerNotifications } from '../utils/notificationService';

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
        { id: 'fajr', name: language === 'bn' ? 'ফজর' : 'Fajr', time: scheduleTimes.fajr, icon: <Star size={17} /> },
        { id: 'dhuhr', name: language === 'bn' ? 'জোহর' : 'Dhuhr', time: scheduleTimes.dhuhr, icon: <Home size={17} /> },
        { id: 'asr', name: language === 'bn' ? 'আছর' : 'Asr', time: scheduleTimes.asr, icon: <Target size={17} /> },
        { id: 'maghrib', name: language === 'bn' ? 'মাগরিব' : 'Maghrib', time: scheduleTimes.maghrib, icon: <Moon size={17} /> },
        { id: 'isha', name: language === 'bn' ? 'এশা' : 'Isha', time: scheduleTimes.isha, icon: <Shield size={17} /> },
    ], [scheduleTimes, language]);

    const prayerThemes = useMemo(() => ({
        fajr: {
            bg: 'bg-cyan-50/70 dark:bg-cyan-950/25 border-cyan-200/70 dark:border-cyan-800/40 hover:border-cyan-300',
            activeBg: 'bg-gradient-to-r from-cyan-600 via-teal-600 to-emerald-700 text-white shadow-md shadow-cyan-600/30',
            iconBg: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300',
            activeIconBg: 'bg-white/20 text-white',
            text: 'text-cyan-950 dark:text-cyan-100',
            timeText: 'text-cyan-900 dark:text-cyan-200'
        },
        dhuhr: {
            bg: 'bg-amber-50/70 dark:bg-amber-950/25 border-amber-200/70 dark:border-amber-800/40 hover:border-amber-300',
            activeBg: 'bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white shadow-md shadow-amber-600/30',
            iconBg: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
            activeIconBg: 'bg-white/20 text-white',
            text: 'text-amber-950 dark:text-amber-100',
            timeText: 'text-amber-900 dark:text-amber-200'
        },
        asr: {
            bg: 'bg-orange-50/70 dark:bg-orange-950/25 border-orange-200/70 dark:border-orange-800/40 hover:border-orange-300',
            activeBg: 'bg-gradient-to-r from-orange-600 via-amber-700 to-orange-800 text-white shadow-md shadow-orange-600/30',
            iconBg: 'bg-orange-500/15 text-orange-700 dark:text-orange-300',
            activeIconBg: 'bg-white/20 text-white',
            text: 'text-orange-950 dark:text-orange-100',
            timeText: 'text-orange-900 dark:text-orange-200'
        },
        maghrib: {
            bg: 'bg-rose-50/70 dark:bg-rose-950/25 border-rose-200/70 dark:border-rose-800/40 hover:border-rose-300',
            activeBg: 'bg-gradient-to-r from-rose-600 via-pink-700 to-purple-800 text-white shadow-md shadow-rose-600/30',
            iconBg: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
            activeIconBg: 'bg-white/20 text-white',
            text: 'text-rose-950 dark:text-rose-100',
            timeText: 'text-rose-900 dark:text-rose-200'
        },
        isha: {
            bg: 'bg-indigo-50/70 dark:bg-indigo-950/25 border-indigo-200/70 dark:border-indigo-800/40 hover:border-indigo-300',
            activeBg: 'bg-gradient-to-r from-indigo-700 via-blue-800 to-slate-900 text-white shadow-md shadow-indigo-600/30',
            iconBg: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300',
            activeIconBg: 'bg-white/20 text-white',
            text: 'text-indigo-950 dark:text-indigo-100',
            timeText: 'text-indigo-900 dark:text-indigo-200'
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

    if (selectedPrayer) {
        const data = prayerMetaData[selectedPrayer.id];
        return (
            <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6 pb-24"
            >
                <div className="flex items-center space-x-4 mb-4">
                    <button
                        onClick={() => setSelectedPrayer(null)}
                        className="p-3 bg-white dark:bg-gray-800 rounded-2xl shadow-lg text-emerald-600 dark:text-emerald-400 active:scale-95 transition-all"
                    >
                        <ArrowLeft size={22} />
                    </button>
                    <div>
                        <h2 className="text-2xl font-black text-emerald-800 dark:text-white">{selectedPrayer.name}</h2>
                        <p className="text-emerald-600 dark:text-emerald-400 font-bold">{t.rakat}</p>
                    </div>
                </div>

                <div className="glass-card p-6 sm:p-8 rounded-[2.5rem] bg-white dark:bg-gray-800 shadow-2xl border-none space-y-6">
                    <div className="space-y-2">
                        <div className="flex items-center space-x-2 text-emerald-600 dark:text-emerald-400 font-black uppercase tracking-widest text-xs">
                            <Info size={14} />
                            <span>{t.rakat}</span>
                        </div>
                        <p className="text-xl font-bold text-gray-800 dark:text-white leading-relaxed">
                            {data.rakat}
                        </p>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center space-x-2 text-emerald-600 dark:text-emerald-400 font-black uppercase tracking-widest text-xs">
                            <Moon size={14} />
                            <span>{t.niyat}</span>
                        </div>
                        <div className="bg-emerald-50 dark:bg-emerald-900/20 p-6 rounded-3xl border border-emerald-100 dark:border-emerald-800/50">
                            <p className="text-2xl font-bold text-emerald-900 dark:text-emerald-100 leading-loose text-center font-arabic" dir="rtl">
                                {data.niyat}
                            </p>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="flex items-center space-x-2 text-emerald-600 dark:text-emerald-400 font-black uppercase tracking-widest text-xs">
                            <Star size={14} />
                            <span>{t.meaning}</span>
                        </div>
                        <p className="text-lg font-medium text-gray-600 dark:text-gray-300 leading-relaxed italic">
                            "{data.meaning}"
                        </p>
                    </div>
                </div>
            </motion.div>
        );
    }

    const countdownParts = countdownStr.split(':');
    const hrVal = countdownParts[0] || '00';
    const minVal = countdownParts[1] || '00';
    const secVal = countdownParts[2] || '00';

    return (
        <div className="flex flex-col h-full max-w-lg mx-auto gap-3 sm:gap-3.5 pb-2 fade-in select-none">
            {/* 1. TOP HERO SECTION: Expanded & Premium Live Timer Card */}
            <div className="p-4 sm:p-5 rounded-[2rem] bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-950 dark:from-emerald-950 dark:via-emerald-900 dark:to-gray-950 text-white shadow-xl shadow-emerald-950/35 border border-emerald-500/25 relative overflow-hidden shrink-0">
                {/* Islamic Ambient Glow Overlays */}
                <div className="absolute -top-16 -right-16 w-52 h-52 bg-emerald-400/20 rounded-full blur-3xl pointer-events-none"></div>
                <div className="absolute -bottom-16 -left-16 w-52 h-52 bg-teal-400/15 rounded-full blur-3xl pointer-events-none"></div>
                <Moon className="absolute -bottom-6 -right-6 opacity-5 w-40 h-40 rotate-12 pointer-events-none" />

                <div className="relative z-10 flex flex-col space-y-3">
                    {/* Header Row: Back Button (if onBack) + Inline Location Selector Pill + Settings Button */}
                    <div className="w-full flex items-center justify-between gap-2">
                        <div className="flex items-center space-x-2 min-w-0">
                            {onBack && (
                                <button
                                    onClick={onBack}
                                    className="p-2 rounded-xl bg-white/15 hover:bg-white/25 active:scale-95 transition-all text-white border border-white/10 shrink-0"
                                    title={language === 'bn' ? 'ফিরে যান' : 'Go Back'}
                                >
                                    <ArrowLeft size={18} />
                                </button>
                            )}

                            {/* Integrated Location Pill Chip */}
                            <button
                                onClick={() => setShowDistrictList(true)}
                                className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-white/15 hover:bg-white/25 rounded-full backdrop-blur-md border border-white/15 shadow-xs active:scale-95 transition-all min-w-0 text-left"
                                title={t.districtTitle}
                            >
                                <MapPin size={14} className={isAutoLocation ? 'text-emerald-300 animate-pulse' : 'text-emerald-200'} />
                                <span className="text-xs sm:text-sm font-black text-white truncate max-w-[120px] sm:max-w-[150px]">
                                    {isAutoLocation ? (language === 'bn' ? 'অটো লোকেশন' : 'Auto Location') : selectedDistrict.name}
                                </span>
                                {isLocked && <Lock size={12} className="text-emerald-300 shrink-0" />}
                            </button>
                        </div>

                        {/* Top Right Action Row: Status Pill + Settings Gear */}
                        <div className="flex items-center space-x-2 shrink-0">
                            <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 bg-white/10 rounded-full border border-white/10 text-[11px] font-black text-emerald-100">
                                <span className="w-2 h-2 rounded-full bg-emerald-300 animate-ping" />
                                <span>{t.nextPrayer}</span>
                            </div>

                            <button
                                onClick={openCustomTimeModal}
                                className="p-2 rounded-xl bg-white/15 hover:bg-white/25 active:scale-95 transition-all text-white border border-white/10 shadow-xs"
                                title={t.customTimeTitle}
                            >
                                <Sliders size={16} className="text-emerald-200" />
                            </button>
                        </div>
                    </div>

                    {/* Next Prayer Title & Live Digital Countdown Grid */}
                    <div className="flex flex-col items-center text-center pt-1 pb-1">
                        <div className="flex items-center justify-center space-x-2 mb-1">
                            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white leading-tight">
                                {displayNextName}
                            </h2>
                            {nextPrayerObj?.icon && (
                                <div className="p-1.5 rounded-full bg-white/10 text-emerald-200 shrink-0">
                                    {nextPrayerObj.icon}
                                </div>
                            )}
                        </div>
                        <span className="text-xs font-bold text-emerald-200/80 mb-3 block">
                            {language === 'bn' ? 'ওয়াক্ত শুরু হতে বাকি আছে' : 'Time remaining until start'}
                        </span>

                        {/* Prominent Digital Countdown Digit Boxes for Hour : Min : Sec */}
                        <div className="flex items-center justify-center space-x-2 sm:space-x-3 w-full max-w-xs mx-auto">
                            <div className="bg-black/35 backdrop-blur-md rounded-2xl py-2 px-3 sm:py-2.5 sm:px-4 border border-white/15 text-center flex-1 shadow-inner">
                                <span className="text-2xl sm:text-3xl font-black font-mono leading-none block text-white">
                                    {language === 'bn' ? toBengaliNumber(hrVal) : hrVal}
                                </span>
                                <span className="text-[10px] font-bold text-emerald-200/80 block uppercase mt-1">{t.hr}</span>
                            </div>
                            <span className="font-black text-white/60 text-lg sm:text-xl">:</span>
                            <div className="bg-black/35 backdrop-blur-md rounded-2xl py-2 px-3 sm:py-2.5 sm:px-4 border border-white/15 text-center flex-1 shadow-inner">
                                <span className="text-2xl sm:text-3xl font-black font-mono leading-none block text-white">
                                    {language === 'bn' ? toBengaliNumber(minVal) : minVal}
                                </span>
                                <span className="text-[10px] font-bold text-emerald-200/80 block uppercase mt-1">{t.min}</span>
                            </div>
                            <span className="font-black text-white/60 text-lg sm:text-xl">:</span>
                            <div className="bg-black/35 backdrop-blur-md rounded-2xl py-2 px-3 sm:py-2.5 sm:px-4 border border-white/15 text-center flex-1 shadow-inner">
                                <span className="text-2xl sm:text-3xl font-black font-mono leading-none block text-emerald-300 animate-pulse">
                                    {language === 'bn' ? toBengaliNumber(secVal) : secVal}
                                </span>
                                <span className="text-[10px] font-bold text-emerald-200/80 block uppercase mt-1">{t.sec}</span>
                            </div>
                        </div>
                    </div>

                    {/* Azan & Jamaat Time Schedule Row - Clear and Prominent */}
                    <div className="grid grid-cols-2 gap-2.5 w-full pt-2.5 border-t border-white/15 text-center">
                        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-2 sm:p-2.5 border border-white/10 flex items-center justify-between px-3">
                            <span className="text-xs font-bold text-emerald-100/80">{t.azanTime}:</span>
                            <span className="text-sm sm:text-base font-black font-sans text-white">
                                {nextPrayerAzanTime ? nextPrayerAzanTime.toLocaleTimeString(language === 'bn' ? 'bn-BD' : 'en-US', { hour: '2-digit', minute: '2-digit', hour12: true }) : '--:--'}
                            </span>
                        </div>
                        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-2 sm:p-2.5 border border-white/10 flex items-center justify-between px-3">
                            <span className="text-xs font-bold text-emerald-100/80">{t.jamaatTime}:</span>
                            <span className="text-sm sm:text-base font-black font-sans text-emerald-200">
                                {nextJamaatTime ? nextJamaatTime.toLocaleTimeString(language === 'bn' ? 'bn-BD' : 'en-US', { hour: '2-digit', minute: '2-digit', hour12: true }) : '--:--'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* 2. DAILY 5 WAQT PRAYER SCHEDULE LIST: Standard Proportionate Card Size & Bold Typography */}
            <div className="space-y-2 flex-col justify-center">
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

                {prayers.map(p => {
                    const { isCurrentActive, isNextUpcoming, isPassed, isFuture, remainingText } = getWaqtStatus(p);
                    const themeObj = prayerThemes[p.id] || prayerThemes.fajr;

                    return (
                        <button
                            key={p.id}
                            onClick={() => setSelectedPrayer(p)}
                            className={`w-full flex items-center justify-between py-3 px-3.5 sm:py-3.5 sm:px-4 rounded-2xl transition-all border flex-shrink-0 relative overflow-hidden group shadow-xs ${
                                isCurrentActive 
                                    ? `${themeObj.activeBg} scale-[1.01]` 
                                    : `${themeObj.bg} ${themeObj.text}`
                            }`}
                        >
                            {isCurrentActive && <div className="absolute top-0 left-0 w-1.5 h-full bg-white opacity-90" />}
                            
                            <div className="flex items-center space-x-3 min-w-0">
                                <div className={`p-2 rounded-xl transition-colors ${isCurrentActive ? themeObj.activeIconBg : themeObj.iconBg}`}>
                                    {p.icon}
                                </div>
                                <div className="text-left min-w-0">
                                    <div className="flex items-center space-x-2">
                                        <span className="font-black text-base sm:text-lg block leading-tight truncate">{p.name}</span>
                                        {/* Status 1: Passed (✔ Green checkmark ONLY) */}
                                        {isPassed && (
                                            <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded-md bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[10px] sm:text-xs font-bold">
                                                <CheckCircle2 size={11} className="text-emerald-600 dark:text-emerald-400" />
                                                <span>{language === 'bn' ? 'অতিক্রান্ত' : 'Passed'}</span>
                                            </span>
                                        )}
                                    </div>

                                    {/* Status 2 & 3: Active / Upcoming with Live Countdown & Clock Icon */}
                                    <div className="flex items-center space-x-1 mt-0.5">
                                        {isCurrentActive ? (
                                            <div className="inline-flex items-center space-x-1 text-[10px] sm:text-xs font-bold opacity-95 text-emerald-100">
                                                <Clock size={11} className="animate-spin" style={{ animationDuration: '4s' }} />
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
                                                {language === 'bn' ? 'ভবিষ্যৎ ওয়াক্ত' : 'Future'}
                                            </span>
                                        ) : null}
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center space-x-2.5 shrink-0">
                                <span className={`font-black text-base sm:text-lg tabular-nums font-sans ${isCurrentActive ? 'text-white' : themeObj.timeText}`}>
                                    {p.time.toLocaleTimeString(language === 'bn' ? 'bn-BD' : 'en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}
                                </span>
                                <ChevronRight size={16} className={`opacity-40 group-hover:opacity-100 group-hover:translate-x-1 transition-all ${isCurrentActive ? 'text-white' : 'text-gray-400'}`} />
                            </div>
                        </button>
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

            {/* 4. DISTRICT SELECTOR POPUP MODAL */}
            <AnimatePresence>
                {showDistrictList && (
                    <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="bg-white dark:bg-gray-900 border border-emerald-100 dark:border-gray-800 rounded-3xl p-5 w-full max-w-md flex flex-col max-h-[80vh] text-gray-800 dark:text-white shadow-2xl overflow-hidden"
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
                    </div>
                )}
            </AnimatePresence>

            {/* 5. CUSTOM PRAYER TIMES SETTINGS MODAL */}
            <AnimatePresence>
                {showCustomTimeModal && (
                    <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="bg-white dark:bg-gray-900 border border-emerald-100 dark:border-gray-800 rounded-3xl p-5 w-full max-w-md flex flex-col max-h-[85vh] text-gray-800 dark:text-white shadow-2xl overflow-y-auto no-scrollbar"
                        >
                            {/* Modal Header */}
                            <div className="flex justify-between items-center pb-3 border-b border-gray-100 dark:border-gray-800">
                                <div className="flex items-center space-x-2">
                                    <Sliders className="text-emerald-600 dark:text-emerald-400" size={18} />
                                    <h3 className="text-base font-black text-emerald-950 dark:text-white">
                                        {t.customTimeTitle}
                                    </h3>
                                </div>
                                <button
                                    onClick={() => setShowCustomTimeModal(false)}
                                    className="p-1.5 rounded-full text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                >
                                    <CloseIcon size={18} />
                                </button>
                            </div>

                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 mb-3 leading-relaxed">
                                {t.customDesc}
                            </p>

                            {/* Enable/Disable Toggle */}
                            <div className="flex items-center justify-between p-3 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-800/40 mb-3">
                                <div>
                                    <span className="text-sm font-black text-emerald-950 dark:text-white block">
                                        {t.useCustomTime}
                                    </span>
                                    <span className="text-[10px] text-emerald-800/70 dark:text-emerald-300/70">
                                        {tempCustomEnabled 
                                            ? (language === 'bn' ? 'কাস্টম ওয়াক্ত সময় চালু আছে' : 'Custom times enabled') 
                                            : (language === 'bn' ? 'ডিফল্ট জেলা সময় চালু আছে' : 'Auto district times active')}
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setTempCustomEnabled(!tempCustomEnabled)}
                                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                                        tempCustomEnabled ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-700'
                                    }`}
                                >
                                    <span
                                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                            tempCustomEnabled ? 'translate-x-5' : 'translate-x-0'
                                        }`}
                                    />
                                </button>
                            </div>

                            {/* 5 Waqts Time Inputs */}
                            <div className="space-y-2 mb-4">
                                {[
                                    { id: 'fajr', bn: 'ফজর', en: 'Fajr', icon: <Star size={14} /> },
                                    { id: 'dhuhr', bn: 'জোহর', en: 'Dhuhr', icon: <Home size={14} /> },
                                    { id: 'asr', bn: 'আছর', en: 'Asr', icon: <Target size={14} /> },
                                    { id: 'maghrib', bn: 'মাগরিব', en: 'Maghrib', icon: <Moon size={14} /> },
                                    { id: 'isha', bn: 'এশা', en: 'Isha', icon: <Shield size={14} /> }
                                ].map((item) => {
                                    return (
                                        <div
                                            key={item.id}
                                            className="flex items-center justify-between p-2 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-700/60"
                                        >
                                            <div className="flex items-center space-x-2">
                                                <div className="p-1 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400">
                                                    {item.icon}
                                                </div>
                                                <span className="font-bold text-xs text-gray-800 dark:text-gray-200">
                                                    {language === 'bn' ? item.bn : item.en}
                                                </span>
                                            </div>

                                            <div className="flex items-center space-x-2">
                                                <input
                                                    type="time"
                                                    value={tempCustomTimes[item.id] || '12:00'}
                                                    onChange={(e) => {
                                                        setTempCustomTimes({
                                                            ...tempCustomTimes,
                                                            [item.id]: e.target.value
                                                        });
                                                    }}
                                                    className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-0.5 text-xs font-mono font-black text-gray-900 dark:text-white outline-none focus:border-emerald-500 shadow-xs"
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Actions: Reset to Auto & Save */}
                            <div className="flex space-x-2 pt-3 border-t border-gray-100 dark:border-gray-800 mt-2">
                                <button
                                    onClick={handleResetToAutoTimes}
                                    className="flex-1 py-2.5 px-3 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-bold text-xs flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
                                >
                                    <RotateCcw size={14} />
                                    <span>{t.resetAuto}</span>
                                </button>
                                <button
                                    onClick={handleSaveCustomTimes}
                                    className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center space-x-1.5 shadow-md shadow-emerald-600/30 active:scale-95 transition-all cursor-pointer"
                                >
                                    <Save size={14} />
                                    <span>{t.saveChanges}</span>
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default IslamicFeatures;
