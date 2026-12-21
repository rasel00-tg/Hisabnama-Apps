import React, { useState, useContext, useMemo, useCallback } from 'react';
import { toBengaliNumber } from '../utils/bengaliUtils';
import { 
    differenceInYears, differenceInMonths, differenceInDays, 
    addYears, addMonths, isValid, parseISO, isBefore, isSameDay, format 
} from 'date-fns';
import { AppContext } from '../context/AppContext';
import { 
    Calendar, Gift, Clock, ArrowLeft, 
    CalendarDays, Sun, Timer, Zap, Activity,
    ChevronDown, Flame
} from 'lucide-react';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import SmoothWheelDatePicker from './SmoothWheelDatePicker';

// Realistic Multi-Tone Colorful SVG Icons (No AI Sparkles)
const ColorfulWallCalendarIcon = ({ size = 24 }) => (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="3" y="6" width="26" height="23" rx="5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
        <path d="M3 11C3 8.23858 5.23858 6 8 6H24C26.7614 6 29 8.23858 29 11V13H3V11Z" fill="#EF4444" />
        <rect x="9" y="3" width="3" height="6" rx="1.5" fill="#475569" />
        <rect x="20" y="3" width="3" height="6" rx="1.5" fill="#475569" />
        <rect x="7" y="16" width="4" height="3.5" rx="1" fill="#3B82F6" />
        <rect x="14" y="16" width="4" height="3.5" rx="1" fill="#10B981" />
        <rect x="21" y="16" width="4" height="3.5" rx="1" fill="#F59E0B" />
        <rect x="7" y="22" width="4" height="3.5" rx="1" fill="#10B981" />
        <rect x="14" y="22" width="4" height="3.5" rx="1" fill="#EF4444" />
        <rect x="21" y="22" width="4" height="3.5" rx="1" fill="#6366F1" />
    </svg>
);

const ColorfulBirthdayBadgeIcon = ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="3" y="12" width="18" height="9" rx="2.5" fill="#F43F5E" />
        <path d="M3 14.5C5 16 7 16 9 14.5C11 13 13 13 15 14.5C17 16 19 16 21 14.5V12.5C21 11.4 20.1 10.5 19 10.5H5C3.9 10.5 3 11.4 3 12.5V14.5Z" fill="#FDE68A" />
        <rect x="11" y="6" width="2" height="4.5" rx="1" fill="#38BDF8" />
        <path d="M12 2.2C12 2.2 14 4 14 5.2C14 6.2 13.1 6.8 12 6.8C10.9 6.8 10 6.2 10 5.2C10 4 12 2.2 12 2.2Z" fill="#F59E0B" />
    </svg>
);

const ColorfulAnalogClockIcon = ({ size = 22 }) => (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <circle cx="16" cy="16" r="13.5" fill="#2563EB" />
        <circle cx="16" cy="16" r="11" fill="#FFFFFF" />
        <circle cx="16" cy="7.5" r="1" fill="#94A3B8" />
        <circle cx="16" cy="24.5" r="1" fill="#94A3B8" />
        <circle cx="7.5" cy="16" r="1" fill="#94A3B8" />
        <circle cx="24.5" cy="16" r="1" fill="#94A3B8" />
        <path d="M16 16V10" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M16 16L21 18.5" stroke="#0EA5E9" strokeWidth="2" strokeLinecap="round" />
        <path d="M16 16L12.5 20.5" stroke="#EF4444" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="16" cy="16" r="1.8" fill="#F59E0B" />
    </svg>
);

const ColorfulHourglassIcon = ({ size = 20 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="5" y="2.5" width="14" height="2.4" rx="1.2" fill="#FDE047" />
        <rect x="5" y="19.1" width="14" height="2.4" rx="1.2" fill="#FDE047" />
        <path d="M7 5H17V7.2C17 9.4 15.2 11.2 13 12C15.2 12.8 17 14.6 17 16.8V19H7V16.8C7 14.6 8.8 12.8 11 12C8.8 11.2 7 9.4 7 7.2V5Z" fill="#FFFFFF" fillOpacity="0.92" />
        <path d="M9 7H15C14.7 8.8 13.5 10.1 12 10.7C10.5 10.1 9.3 8.8 9 7Z" fill="#F59E0B" />
        <path d="M8.5 18H15.5C15.2 16.2 13.8 15 12 14.4C10.2 15 8.8 16.2 8.5 18Z" fill="#F59E0B" />
    </svg>
);

const ColorfulResetIcon = ({ size = 20 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="#FFFFFF" fillOpacity="0.2" />
        <path d="M4.8 12A7.2 7.2 0 1 0 7.1 6.7L4.8 8.9" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4.8 4.8V8.9H8.9" stroke="#FDE047" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const MONTH_NAMES_BN = [
    'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
    'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
];

const MONTH_NAMES_EN = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

const getDaysInMonth = (year, month) => {
    return new Date(year, month, 0).getDate();
};

const AgeCalculator = ({ onBack }) => {
    const { language } = useContext(AppContext);

    // Initial state: DOB is completely empty by default. Target date defaults to Today.
    const today = new Date();
    const todayISO = format(today, 'yyyy-MM-dd');

    const [dob, setDob] = useState('');
    const [targetDate, setTargetDate] = useState(todayISO);
    const [calculated, setCalculated] = useState(false);

    // Modern Date Picker Modal state (Large / Full-Screen Dialog)
    const [pickerModal, setPickerModal] = useState({
        isOpen: false,
        field: 'dob', // 'dob' | 'target'
        year: 2000,
        month: 1, // 1-12
        day: 1
    });

    // Haptics Trigger
    const triggerHaptics = async () => {
        try {
            await Haptics.impact({ style: ImpactStyle.Light });
        } catch (e) {}
    };

    // Open Picker Modal
    const openDatePicker = (field) => {
        triggerHaptics();
        const currentDateStr = field === 'dob' ? dob : targetDate;
        let d = field === 'dob' ? new Date(2000, 0, 1) : new Date();
        if (currentDateStr) {
            const parsed = parseISO(currentDateStr);
            if (isValid(parsed)) d = parsed;
        }
        setPickerModal({
            isOpen: true,
            field,
            year: d.getFullYear(),
            month: d.getMonth() + 1,
            day: d.getDate()
        });
    };

    // Confirm Picker Selection (Only sets date in field, does NOT auto-calculate)
    const confirmDatePicker = () => {
        triggerHaptics();
        const maxDays = getDaysInMonth(pickerModal.year, pickerModal.month);
        const finalDay = Math.min(pickerModal.day, maxDays);
        const pad = (n) => String(n).padStart(2, '0');
        const formattedISO = `${pickerModal.year}-${pad(pickerModal.month)}-${pad(finalDay)}`;

        if (pickerModal.field === 'dob') {
            setDob(formattedISO);
        } else {
            setTargetDate(formattedISO);
        }
        setPickerModal(prev => ({ ...prev, isOpen: false }));
        // Note: Do NOT auto-calculate. Results are calculated when "বয়স হিসাব করুন" is clicked.
        setCalculated(false);
    };

    // Calculate Age Trigger
    const handleCalculate = () => {
        triggerHaptics();
        if (!dob) {
            openDatePicker('dob');
            return;
        }
        setCalculated(true);
    };

    // Core Calculation Logic
    const ageStats = useMemo(() => {
        if (!calculated || !dob || !targetDate) return null;
        const birthDate = parseISO(dob);
        const refDate = parseISO(targetDate);
        if (!isValid(birthDate) || !isValid(refDate)) return null;
        if (isBefore(refDate, birthDate)) return { isFuture: true };

        // 1. Primary Age: Years, Months, Days
        let years = differenceInYears(refDate, birthDate);
        let dateAfterYears = addYears(birthDate, years);
        if (dateAfterYears > refDate) {
            years--;
            dateAfterYears = addYears(birthDate, years);
        }

        let months = differenceInMonths(refDate, dateAfterYears);
        let dateAfterMonths = addMonths(dateAfterYears, months);
        if (dateAfterMonths > refDate) {
            months--;
            dateAfterMonths = addMonths(dateAfterYears, months);
        }
        let days = differenceInDays(refDate, dateAfterMonths);

        // 2. Next Birthday Calculation
        let nextBdayYear = refDate.getFullYear();
        let nextBday = new Date(nextBdayYear, birthDate.getMonth(), birthDate.getDate());
        
        // Leap year adjustment for Feb 29
        if (birthDate.getMonth() === 1 && birthDate.getDate() === 29) {
            const isLeap = (nextBdayYear % 4 === 0 && nextBdayYear % 100 !== 0) || (nextBdayYear % 400 === 0);
            if (!isLeap) nextBday = new Date(nextBdayYear, 1, 28);
        }

        if (isBefore(nextBday, refDate) && !isSameDay(nextBday, refDate)) {
            nextBdayYear++;
            nextBday = new Date(nextBdayYear, birthDate.getMonth(), birthDate.getDate());
            if (birthDate.getMonth() === 1 && birthDate.getDate() === 29) {
                const isLeap = (nextBdayYear % 4 === 0 && nextBdayYear % 100 !== 0) || (nextBdayYear % 400 === 0);
                if (!isLeap) nextBday = new Date(nextBdayYear, 1, 28);
            }
        }

        const daysToNextBday = differenceInDays(nextBday, refDate);
        const nextBdayMonths = differenceInMonths(nextBday, refDate);
        const nextBdayAfterMonths = addMonths(refDate, nextBdayMonths);
        const nextBdayDays = differenceInDays(nextBday, nextBdayAfterMonths);

        const nextBdayDayName = nextBday.toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US', { weekday: 'long' });
        const nextBdayFormatted = nextBday.toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' });

        // 3. Complete Lifetime Breakdown
        const totalDays = differenceInDays(refDate, birthDate);
        const totalMonths = differenceInMonths(refDate, birthDate);
        const totalWeeks = Math.floor(totalDays / 7);
        const totalHours = totalDays * 24;
        const totalMinutes = totalHours * 60;
        const totalSeconds = totalMinutes * 60;
        const dayOfWeekBorn = birthDate.toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US', { weekday: 'long' });

        return {
            years,
            months,
            days,
            dayOfWeekBorn,
            nextBday: {
                date: nextBdayFormatted,
                dayName: nextBdayDayName,
                totalDays: daysToNextBday,
                months: nextBdayMonths,
                days: nextBdayDays,
                isToday: daysToNextBday === 0
            },
            lifetime: {
                totalYears: years,
                totalMonths,
                totalWeeks,
                totalDays,
                totalHours,
                totalMinutes,
                totalSeconds
            }
        };
    }, [calculated, dob, targetDate, language]);

    // Format Date helper
    const formatDisplayDate = (isoStr) => {
        if (!isoStr) return null;
        const d = parseISO(isoStr);
        if (!isValid(d)) return null;
        const day = d.getDate();
        const monthIdx = d.getMonth();
        const year = d.getFullYear();
        const weekday = d.toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US', { weekday: 'short' });

        if (language === 'bn') {
            return `${toBengaliNumber(day)} ${MONTH_NAMES_BN[monthIdx]} ${toBengaliNumber(year)} (${weekday})`;
        }
        return `${day} ${MONTH_NAMES_EN[monthIdx]} ${year} (${weekday})`;
    };

    const num = (v) => {
        if (v === null || v === undefined) return '০';
        const str = typeof v === 'number' ? v.toLocaleString('en-US') : String(v);
        return language === 'bn' ? toBengaliNumber(str) : str;
    };

    const handlePickerChange = useCallback(({ year, month, day }) => {
        setPickerModal((prev) => ({
            ...prev,
            year,
            month,
            day,
        }));
    }, []);

    const handlePickerCancel = useCallback(() => {
        triggerHaptics();
        setPickerModal((prev) => ({ ...prev, isOpen: false }));
    }, []);

    const isShowingResult = Boolean(calculated && ageStats && !ageStats.isFuture);

    const handleResetCalculation = useCallback(() => {
        triggerHaptics();
        setCalculated(false);
        setDob('');
        setTargetDate(todayISO);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [todayISO]);

    return (
        <div className="w-full mx-auto flex flex-col pb-8 pt-0 px-0 box-border font-siliguri select-none">
            
            {/* Full-Bleed Colored Top Header (Exact match to Custom Ramadan Header + Android Edge-to-Edge Safe Area) */}
            <header
                style={{
                    paddingTop: 'calc(max(env(safe-area-inset-top, 0px), 14px) + 12px)',
                }}
                className="calendar-page-font w-full px-4 pb-3.5 bg-gradient-to-r from-[#0C2D48] via-[#0B3B3C] to-[#162447] text-white shadow-lg border-b border-amber-200/20 shrink-0"
            >
                <div className="max-w-lg mx-auto grid grid-cols-[40px_1fr_40px] items-center gap-2">
                    <div className="flex items-center justify-start">
                        {onBack ? (
                            <button
                                type="button"
                                onClick={() => { triggerHaptics(); onBack(); }}
                                style={{ fontFamily: 'inherit', touchAction: 'manipulation' }}
                                className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 active:scale-90 text-white flex items-center justify-center transition-transform cursor-pointer border border-white/20"
                                title="ফিরে যান"
                                aria-label="ফিরে যান"
                            >
                                <ArrowLeft size={20} />
                            </button>
                        ) : (
                            <div className="w-10 h-10" aria-hidden="true" />
                        )}
                    </div>

                    <div className="text-center min-w-0">
                        <h1 className="inline-flex items-center justify-center gap-1.5 max-w-full leading-[1.45] overflow-visible">
                            <span className="text-lg sm:text-xl font-black text-white tracking-wide truncate overflow-visible">
                                {language === 'bn' ? 'বয়স ক্যালকুলেটর' : 'Age Calculator'}
                            </span>
                            <span className="text-[10px] uppercase font-black tracking-wider px-2 py-0.5 rounded-full bg-amber-300/20 text-[#FDE68A] border border-amber-300/45 shrink-0 leading-none">
                                PRO
                            </span>
                        </h1>
                        <p className="text-[11px] font-semibold text-[#FDE68A]/95 leading-[1.45] truncate overflow-visible">
                            {language === 'bn' ? 'আপনার বয়স ও পূর্ণাঙ্গ জীবন পরিসংখ্যান' : 'Accurate age and complete life statistics'}
                        </p>
                    </div>

                    {/* Equal-width balance spacer for mathematical true horizontal center */}
                    <div className="w-10 h-10" aria-hidden="true" />
                </div>
            </header>

            {/* Inner Body Content with Balanced Top Gap below Header */}
            <div className="w-full flex flex-col space-y-3.5 px-2.5 pt-3.5">

            {/* Top Featured Hero Banner */}
            <div className="w-full px-5 py-4 rounded-3xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700 text-white shadow-xl relative overflow-hidden flex items-center justify-between border border-emerald-400/30">
                <div className="absolute -right-6 -bottom-6 w-36 h-36 rounded-full bg-white/10 blur-2xl pointer-events-none" />
                <div className="absolute right-12 opacity-15 rotate-12 pointer-events-none text-white">
                    <Calendar size={75} />
                </div>

                <div className="relative z-10 flex items-center space-x-3.5">
                    <div className="w-11 h-11 rounded-2xl bg-white/95 border border-white/40 flex items-center justify-center shrink-0 shadow-md">
                        <ColorfulWallCalendarIcon size={26} />
                    </div>
                    <div className="flex flex-col justify-center">
                        <h2 className="text-xl sm:text-2xl font-black text-white leading-tight tracking-tight drop-shadow-sm">
                            {language === 'bn' ? 'সঠিক বয়স নির্ণয়' : 'Precise Age Calculator'}
                        </h2>
                        <span className="text-[11px] font-semibold text-emerald-100/90 leading-tight mt-0.5">
                            {language === 'bn' ? 'দিন, মাস, বছর ও মোট সেকেন্ডের নিখুঁত হিসাব' : 'Exact years, months, days and lifetime breakdown'}
                        </span>
                    </div>
                </div>
            </div>

            {/* Input Cards: Date of Birth & Target Date */}
            <div className="bg-white dark:bg-gray-800/95 rounded-3xl p-4 sm:p-5 border border-gray-200/90 dark:border-gray-700/80 shadow-sm space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    
                    {/* 1. Date of Birth Picker Button (Completely empty initially) */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-black text-gray-700 dark:text-gray-300 flex items-center space-x-1.5 px-1">
                            <ColorfulBirthdayBadgeIcon size={16} />
                            <span>{language === 'bn' ? 'আপনার জন্ম তারিখ' : 'Date of Birth'}</span>
                        </label>
                        <div
                            onClick={() => openDatePicker('dob')}
                            style={{ touchAction: 'manipulation' }}
                            className="w-full p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-900 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/30 border border-gray-200 dark:border-gray-700/80 hover:border-emerald-400 transition-all cursor-pointer flex items-center justify-between group shadow-xs active:scale-[0.99]"
                        >
                            <div className="flex items-center space-x-2.5 min-w-0">
                                <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200/60 dark:border-rose-800/50 flex items-center justify-center shrink-0 shadow-2xs">
                                    <ColorfulWallCalendarIcon size={22} />
                                </div>
                                <div className="truncate">
                                    {dob ? (
                                        <>
                                            <span className="text-sm font-black text-gray-900 dark:text-white block leading-tight truncate">
                                                {formatDisplayDate(dob)}
                                            </span>
                                            <span className="text-[10px] text-gray-400 font-semibold">
                                                {language === 'bn' ? 'ট্যাপ করে পরিবর্তন করুন' : 'Tap to change'}
                                            </span>
                                        </>
                                    ) : (
                                        <span className="text-xs sm:text-sm font-bold text-gray-400 dark:text-gray-500 block leading-tight truncate">
                                            {language === 'bn' 
                                                ? 'জন্মতারিখ নির্বাচন করুন (দিন/মাস/বছর)' 
                                                : 'Select Date of Birth (DD/MM/YYYY)'}
                                        </span>
                                    )}
                                </div>
                            </div>
                            <ChevronDown size={17} className="text-gray-400 group-hover:text-emerald-600 transition-colors shrink-0" />
                        </div>
                    </div>

                    {/* 2. Target Date Picker Button (Defaults to Today) */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-black text-gray-700 dark:text-gray-300 flex items-center space-x-1.5 px-1">
                            <ColorfulAnalogClockIcon size={16} />
                            <span>{language === 'bn' ? 'হিসাবের তারিখ (আজকের)' : 'Target Date (Today)'}</span>
                        </label>
                        <div
                            onClick={() => openDatePicker('target')}
                            style={{ touchAction: 'manipulation' }}
                            className="w-full p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-900 hover:bg-teal-50/50 dark:hover:bg-teal-950/30 border border-gray-200 dark:border-gray-700/80 hover:border-teal-400 transition-all cursor-pointer flex items-center justify-between group shadow-xs active:scale-[0.99]"
                        >
                            <div className="flex items-center space-x-2.5 min-w-0">
                                <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200/60 dark:border-blue-800/50 flex items-center justify-center shrink-0 shadow-2xs">
                                    <ColorfulAnalogClockIcon size={22} />
                                </div>
                                <div className="truncate">
                                    <span className="text-sm font-black text-gray-900 dark:text-white block leading-tight truncate">
                                        {formatDisplayDate(targetDate) || (language === 'bn' ? 'আজকের তারিখ' : 'Today')}
                                    </span>
                                    <span className="text-[10px] text-gray-400 font-semibold">
                                        {language === 'bn' ? 'বর্তমান দিন' : 'Current Date'}
                                    </span>
                                </div>
                            </div>
                            <ChevronDown size={17} className="text-gray-400 group-hover:text-teal-600 transition-colors shrink-0" />
                        </div>
                    </div>
                </div>

                {/* Calculate Age / Reset Calculation Toggle Button */}
                <button
                    type="button"
                    onClick={isShowingResult ? handleResetCalculation : handleCalculate}
                    style={{ touchAction: 'manipulation' }}
                    className={`w-full py-3.5 sm:py-4 active:scale-98 text-white font-black rounded-2xl flex items-center justify-center space-x-2 transition-all cursor-pointer text-base tracking-wide ${
                        isShowingResult
                            ? 'bg-gradient-to-r from-rose-500 via-red-500 to-rose-600 hover:from-rose-400 hover:to-red-500 shadow-lg shadow-rose-500/30'
                            : 'bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 shadow-lg shadow-emerald-600/30'
                    }`}
                >
                    {isShowingResult ? (
                        <>
                            <ColorfulResetIcon size={20} />
                            <span>{language === 'bn' ? 'হিসাব রিসেট করুন' : 'Reset Calculation'}</span>
                        </>
                    ) : (
                        <>
                            <ColorfulHourglassIcon size={20} />
                            <span>{language === 'bn' ? 'বয়স হিসাব করুন' : 'Calculate Age'}</span>
                        </>
                    )}
                </button>
            </div>

            {/* ============================================================ */}
            {/* RESULTS SECTION: PRIMARY AGE HIGHLIGHT & NEXT BIRTHDAY       */}
            {/* ============================================================ */}
            {calculated && ageStats && !ageStats.isFuture && (
                <div className="space-y-3.5">
                    
                    {/* Primary Highlight Card: [ X বছর, Y মাস, Z দিন ] */}
                    <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-800 text-white shadow-xl relative overflow-hidden border border-emerald-400/30">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none" />
                        
                        <div className="flex items-center justify-between mb-3 border-b border-white/20 pb-2.5">
                            <span className="text-xs font-black uppercase tracking-wider text-emerald-100 flex items-center space-x-1.5">
                                <Flame size={14} className="text-amber-300" />
                                <span>{language === 'bn' ? 'আপনার বর্তমান বয়স' : 'Your Current Age'}</span>
                            </span>
                            <span className="text-[11px] font-bold text-emerald-100/90 bg-white/15 px-2.5 py-0.5 rounded-full backdrop-blur-xs">
                                {language === 'bn' ? `জন্মবার: ${ageStats.dayOfWeekBorn}` : `Born on: ${ageStats.dayOfWeekBorn}`}
                            </span>
                        </div>

                        {/* 3 Main Highlight Metric Pills */}
                        <div className="grid grid-cols-3 gap-2 sm:gap-3">
                            <div className="bg-white/15 backdrop-blur-md rounded-2xl p-3 text-center border border-white/20 shadow-inner">
                                <span className="block text-2xl sm:text-3xl font-black text-white leading-tight">
                                    {num(ageStats.years)}
                                </span>
                                <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-100">
                                    {language === 'bn' ? 'বছর' : 'Years'}
                                </span>
                            </div>

                            <div className="bg-white/15 backdrop-blur-md rounded-2xl p-3 text-center border border-white/20 shadow-inner">
                                <span className="block text-2xl sm:text-3xl font-black text-white leading-tight">
                                    {num(ageStats.months)}
                                </span>
                                <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-100">
                                    {language === 'bn' ? 'মাস' : 'Months'}
                                </span>
                            </div>

                            <div className="bg-white/15 backdrop-blur-md rounded-2xl p-3 text-center border border-white/20 shadow-inner">
                                <span className="block text-2xl sm:text-3xl font-black text-white leading-tight">
                                    {num(ageStats.days)}
                                </span>
                                <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-100">
                                    {language === 'bn' ? 'দিন' : 'Days'}
                                </span>
                            </div>
                        </div>

                        {/* Combined summary tagline */}
                        <div className="mt-3 text-center text-xs font-bold text-emerald-100 bg-white/10 rounded-xl py-1.5 px-3">
                            {language === 'bn' 
                                ? `মোট ${toBengaliNumber(ageStats.years)} বছর, ${toBengaliNumber(ageStats.months)} মাস ও ${toBengaliNumber(ageStats.days)} দিন অতিক্রম করেছেন` 
                                : `You have lived ${ageStats.years} years, ${ageStats.months} months and ${ageStats.days} days`}
                        </div>
                    </div>

                    {/* Next Birthday Countdown Card */}
                    <div className="p-4 rounded-3xl bg-gradient-to-r from-rose-500/15 via-pink-500/10 to-purple-500/15 dark:from-rose-950/40 dark:via-pink-950/30 dark:to-purple-950/40 border border-rose-300/80 dark:border-rose-800/80 shadow-xs flex items-center justify-between">
                        <div className="flex items-center space-x-3 min-w-0">
                            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-500 text-white flex items-center justify-center shrink-0 shadow-md shadow-rose-500/30">
                                <Gift size={22} />
                            </div>
                            <div className="min-w-0">
                                <span className="text-[10px] font-black uppercase tracking-wider text-rose-600 dark:text-rose-400 block">
                                    {language === 'bn' ? 'পরবর্তী জন্মদিন' : 'Next Birthday'}
                                </span>
                                <h4 className="text-sm font-black text-gray-900 dark:text-white leading-tight truncate">
                                    {ageStats.nextBday.date}
                                </h4>
                                <p className="text-[11px] text-gray-500 dark:text-gray-400 font-semibold">
                                    {language === 'bn' ? 'দিনটি হবে: ' : 'Day will be: '}
                                    <span className="font-bold text-rose-600 dark:text-rose-400">{ageStats.nextBday.dayName}</span>
                                </p>
                            </div>
                        </div>

                        <div className="text-right pl-2 shrink-0">
                            <span className="text-xl sm:text-2xl font-black text-rose-600 dark:text-rose-400 block leading-tight">
                                {num(ageStats.nextBday.totalDays)}
                            </span>
                            <span className="text-[10px] font-black text-gray-500 dark:text-gray-400 uppercase">
                                {language === 'bn' ? 'দিন বাকি' : 'Days left'}
                            </span>
                        </div>
                    </div>

                    {/* ============================================================ */}
                    {/* DETAILED LIFETIME BREAKDOWN GRID (Life Stats)                */}
                    {/* ============================================================ */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between px-1">
                            <div className="flex items-center space-x-1.5">
                                <Activity size={16} className="text-emerald-600 dark:text-emerald-400" />
                                <h3 className="text-xs sm:text-sm font-black text-gray-800 dark:text-gray-200 uppercase tracking-wider">
                                    {language === 'bn' ? 'সম্পূর্ণ জীবন পরিসংখ্যান' : 'Detailed Lifetime Breakdown'}
                                </h3>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5">
                            
                            {/* 1. Total Years */}
                            <div className="p-3 sm:p-3.5 rounded-2xl bg-white dark:bg-gray-800/90 border border-gray-200/90 dark:border-gray-700/80 shadow-xs flex items-center space-x-2.5">
                                <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                                    <Calendar size={18} />
                                </div>
                                <div className="min-w-0">
                                    <span className="text-[10px] font-bold text-gray-400 block uppercase">
                                        {language === 'bn' ? 'মোট বছর' : 'Total Years'}
                                    </span>
                                    <span className="text-base font-black text-gray-900 dark:text-white leading-tight block truncate">
                                        {num(ageStats.lifetime.totalYears)}
                                    </span>
                                </div>
                            </div>

                            {/* 2. Total Months */}
                            <div className="p-3 sm:p-3.5 rounded-2xl bg-white dark:bg-gray-800/90 border border-gray-200/90 dark:border-gray-700/80 shadow-xs flex items-center space-x-2.5">
                                <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                                    <Clock size={18} />
                                </div>
                                <div className="min-w-0">
                                    <span className="text-[10px] font-bold text-gray-400 block uppercase">
                                        {language === 'bn' ? 'মোট মাস' : 'Total Months'}
                                    </span>
                                    <span className="text-base font-black text-gray-900 dark:text-white leading-tight block truncate">
                                        {num(ageStats.lifetime.totalMonths)}
                                    </span>
                                </div>
                            </div>

                            {/* 3. Total Weeks */}
                            <div className="p-3 sm:p-3.5 rounded-2xl bg-white dark:bg-gray-800/90 border border-gray-200/90 dark:border-gray-700/80 shadow-xs flex items-center space-x-2.5">
                                <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                                    <CalendarDays size={18} />
                                </div>
                                <div className="min-w-0">
                                    <span className="text-[10px] font-bold text-gray-400 block uppercase">
                                        {language === 'bn' ? 'মোট সপ্তাহ' : 'Total Weeks'}
                                    </span>
                                    <span className="text-base font-black text-gray-900 dark:text-white leading-tight block truncate">
                                        {num(ageStats.lifetime.totalWeeks)}
                                    </span>
                                </div>
                            </div>

                            {/* 4. Total Days */}
                            <div className="p-3 sm:p-3.5 rounded-2xl bg-white dark:bg-gray-800/90 border border-gray-200/90 dark:border-gray-700/80 shadow-xs flex items-center space-x-2.5">
                                <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                                    <Sun size={18} />
                                </div>
                                <div className="min-w-0">
                                    <span className="text-[10px] font-bold text-gray-400 block uppercase">
                                        {language === 'bn' ? 'মোট দিন' : 'Total Days'}
                                    </span>
                                    <span className="text-base font-black text-gray-900 dark:text-white leading-tight block truncate">
                                        {num(ageStats.lifetime.totalDays)}
                                    </span>
                                </div>
                            </div>

                            {/* 5. Total Hours */}
                            <div className="p-3 sm:p-3.5 rounded-2xl bg-white dark:bg-gray-800/90 border border-gray-200/90 dark:border-gray-700/80 shadow-xs flex items-center space-x-2.5">
                                <div className="w-9 h-9 rounded-xl bg-teal-100 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                                    <Timer size={18} />
                                </div>
                                <div className="min-w-0">
                                    <span className="text-[10px] font-bold text-gray-400 block uppercase">
                                        {language === 'bn' ? 'মোট ঘণ্টা' : 'Total Hours'}
                                    </span>
                                    <span className="text-base font-black text-gray-900 dark:text-white leading-tight block truncate">
                                        {num(ageStats.lifetime.totalHours)}
                                    </span>
                                </div>
                            </div>

                            {/* 6. Total Minutes */}
                            <div className="p-3 sm:p-3.5 rounded-2xl bg-white dark:bg-gray-800/90 border border-gray-200/90 dark:border-gray-700/80 shadow-xs flex items-center space-x-2.5">
                                <div className="w-9 h-9 rounded-xl bg-cyan-100 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
                                    <Zap size={18} />
                                </div>
                                <div className="min-w-0">
                                    <span className="text-[10px] font-bold text-gray-400 block uppercase">
                                        {language === 'bn' ? 'মোট মিনিট' : 'Total Minutes'}
                                    </span>
                                    <span className="text-base font-black text-gray-900 dark:text-white leading-tight block truncate">
                                        {num(ageStats.lifetime.totalMinutes)}
                                    </span>
                                </div>
                            </div>

                            {/* 7. Total Seconds (Full width on 2-col or highlighted) */}
                            <div className="col-span-2 sm:col-span-3 p-3 sm:p-3.5 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/40 border border-emerald-200/80 dark:border-emerald-800/80 shadow-xs flex items-center justify-between">
                                <div className="flex items-center space-x-2.5">
                                    <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-emerald-600/30">
                                        <Activity size={18} />
                                    </div>
                                    <div>
                                        <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 block uppercase">
                                            {language === 'bn' ? 'মোট সেকেন্ড (অতিক্রান্ত)' : 'Total Seconds Lived'}
                                        </span>
                                        <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                                            {language === 'bn' ? 'আপনার জীবনের প্রতি মুহূর্ত' : 'Every heartbeat & moment'}
                                        </span>
                                    </div>
                                </div>
                                <span className="text-lg sm:text-xl font-black text-emerald-700 dark:text-emerald-300 tabular-nums">
                                    {num(ageStats.lifetime.totalSeconds)}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Error Message for Future Date */}
            {calculated && ageStats && ageStats.isFuture && (
                <div className="p-4 rounded-3xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/80 text-center text-rose-600 dark:text-rose-400 font-bold text-sm">
                    {language === 'bn' 
                        ? 'জন্ম তারিখ অবশ্যই হিসাবের তারিখের চেয়ে আগের হতে হবে।' 
                        : 'Date of birth must be before target date.'}
                </div>
            )}

            {/* Smooth 3-Column Wheel Bottom Sheet Date Picker (Portal -> document.body, z-[9999]) */}
            <SmoothWheelDatePicker
                isOpen={pickerModal.isOpen}
                field={pickerModal.field}
                year={pickerModal.year}
                month={pickerModal.month}
                day={pickerModal.day}
                language={language}
                onChange={handlePickerChange}
                onCancel={handlePickerCancel}
                onConfirm={confirmDatePicker}
            />
            </div>
        </div>
    );
};

export default AgeCalculator;
