import React, { useState, useContext, useMemo } from 'react';
import { toBengaliNumber } from '../utils/bengaliUtils';
import { 
    differenceInYears, differenceInMonths, differenceInDays, 
    addYears, addMonths, isValid, parseISO, isBefore, isSameDay, format 
} from 'date-fns';
import { AppContext } from '../context/AppContext';
import { 
    Calendar, User, Gift, Clock, ArrowLeft, Sparkles, 
    CalendarDays, Sun, Timer, Zap, Activity, Check, X,
    ChevronDown, RotateCcw, Flame
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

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

    // Days in current modal selection
    const modalDaysCount = useMemo(() => {
        return getDaysInMonth(pickerModal.year, pickerModal.month);
    }, [pickerModal.year, pickerModal.month]);

    const yearsList = useMemo(() => {
        const currentYear = today.getFullYear() + 2;
        const list = [];
        for (let y = currentYear; y >= 1920; y--) {
            list.push(y);
        }
        return list;
    }, []);

    return (
        <div className="w-full mx-auto flex flex-col space-y-3.5 pb-8 pt-0 px-1 box-border font-siliguri select-none">
            
            {/* Topbar: Minimal Clean Header without AppBar */}
            <div className="flex items-center justify-between py-1 px-1 shrink-0">
                <div className="flex items-center space-x-2">
                    {onBack && (
                        <button
                            onClick={() => { triggerHaptics(); onBack(); }}
                            className="p-1.5 -ml-1 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all active:scale-95 cursor-pointer"
                            title="ফিরে যান"
                        >
                            <ArrowLeft size={20} />
                        </button>
                    )}
                    <div>
                        <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white flex items-center space-x-2">
                            <span>{language === 'bn' ? 'বয়স ক্যালকুলেটর' : 'Age Calculator'}</span>
                            <span className="text-[10px] uppercase font-black tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300/60 dark:border-emerald-800/80">
                                PRO
                            </span>
                        </h1>
                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                            {language === 'bn' ? 'আপনার বয়স ও পূর্ণাঙ্গ জীবন পরিসংখ্যান' : 'Accurate age and complete life statistics'}
                        </p>
                    </div>
                </div>

                <button
                    onClick={() => {
                        triggerHaptics();
                        setDob('');
                        setTargetDate(todayISO);
                        setCalculated(false);
                    }}
                    className="p-2.5 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 rounded-2xl border border-emerald-200/80 dark:border-emerald-800/80 shadow-xs transition-all active:scale-95 cursor-pointer flex items-center space-x-1 text-xs font-bold"
                    title="রিসেট করুন"
                >
                    <RotateCcw size={15} />
                    <span className="hidden sm:inline">{language === 'bn' ? 'রিসেট' : 'Reset'}</span>
                </button>
            </div>

            {/* Top Featured Hero Banner */}
            <div className="w-full px-5 py-4 rounded-3xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700 text-white shadow-xl relative overflow-hidden flex items-center justify-between border border-emerald-400/30">
                <div className="absolute -right-6 -bottom-6 w-36 h-36 rounded-full bg-white/10 blur-2xl pointer-events-none" />
                <div className="absolute right-12 opacity-15 rotate-12 pointer-events-none text-white">
                    <Calendar size={75} />
                </div>

                <div className="relative z-10 flex items-center space-x-3.5">
                    <div className="w-11 h-11 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center text-white shrink-0 shadow-inner">
                        <Sparkles size={22} className="text-emerald-100" />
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
                            <User size={14} className="text-emerald-600 dark:text-emerald-400" />
                            <span>{language === 'bn' ? 'আপনার জন্ম তারিখ' : 'Date of Birth'}</span>
                        </label>
                        <div
                            onClick={() => openDatePicker('dob')}
                            className="w-full p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-900 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/30 border border-gray-200 dark:border-gray-700/80 hover:border-emerald-400 transition-all cursor-pointer flex items-center justify-between group shadow-xs active:scale-[0.99]"
                        >
                            <div className="flex items-center space-x-2.5 min-w-0">
                                <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                                    <Calendar size={16} />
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
                            <Clock size={14} className="text-teal-600 dark:text-teal-400" />
                            <span>{language === 'bn' ? 'হিসাবের তারিখ (আজকের)' : 'Target Date (Today)'}</span>
                        </label>
                        <div
                            onClick={() => openDatePicker('target')}
                            className="w-full p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-900 hover:bg-teal-50/50 dark:hover:bg-teal-950/30 border border-gray-200 dark:border-gray-700/80 hover:border-teal-400 transition-all cursor-pointer flex items-center justify-between group shadow-xs active:scale-[0.99]"
                        >
                            <div className="flex items-center space-x-2.5 min-w-0">
                                <div className="w-8 h-8 rounded-xl bg-teal-100 dark:bg-teal-900/60 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
                                    <Clock size={16} />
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

                {/* Calculate Age Button (Triggers age calculation) */}
                <button
                    type="button"
                    onClick={handleCalculate}
                    className="w-full py-3.5 sm:py-4 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 active:scale-98 text-white font-black rounded-2xl shadow-lg shadow-emerald-600/30 flex items-center justify-center space-x-2 transition-all cursor-pointer text-base tracking-wide"
                >
                    <Sparkles size={18} />
                    <span>{language === 'bn' ? 'বয়স হিসাব করুন' : 'Calculate Age'}</span>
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

            {/* ============================================================ */}
            {/* FULL-PAGE & SPACIOUS MODERN DATE PICKER DIALOG MODAL        */}
            {/* ============================================================ */}
            <AnimatePresence>
                {pickerModal.isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-3.5 sm:p-6 bg-black/75 backdrop-blur-md"
                        onClick={() => { triggerHaptics(); setPickerModal(prev => ({ ...prev, isOpen: false })); }}
                    >
                        <motion.div
                            initial={{ scale: 0.92, opacity: 0, y: 15 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.92, opacity: 0, y: 15 }}
                            transition={{ type: 'spring', damping: 26, stiffness: 360 }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-lg bg-white dark:bg-gray-900 rounded-3xl p-5 sm:p-7 shadow-2xl border border-gray-100 dark:border-gray-800 space-y-5 font-siliguri max-h-[92vh] flex flex-col justify-between overflow-y-auto no-scrollbar relative"
                        >
                            {/* Modal Header */}
                            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3.5">
                                <div className="flex items-center space-x-3">
                                    <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 shadow-inner">
                                        <Calendar size={20} />
                                    </div>
                                    <div>
                                        <h3 className="text-lg sm:text-xl font-black text-gray-900 dark:text-white leading-tight">
                                            {pickerModal.field === 'dob' 
                                                ? (language === 'bn' ? 'জন্ম তারিখ নির্বাচন করুন' : 'Select Date of Birth') 
                                                : (language === 'bn' ? 'হিসাবের তারিখ নির্বাচন করুন' : 'Select Target Date')}
                                        </h3>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold mt-0.5">
                                            {language === 'bn' ? 'দিন, মাস ও সাল নির্বাচন করে কনফার্ম করুন' : 'Choose day, month, and year'}
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => { triggerHaptics(); setPickerModal(prev => ({ ...prev, isOpen: false })); }}
                                    className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-2xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-all cursor-pointer"
                                >
                                    <X size={22} />
                                </button>
                            </div>

                            {/* Selected Date Prominent Highlight Banner */}
                            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-cyan-500/15 dark:from-emerald-950/40 dark:via-teal-950/30 dark:to-cyan-950/40 border border-emerald-300/80 dark:border-emerald-800/80 flex items-center justify-between">
                                <span className="text-xs font-black uppercase text-emerald-700 dark:text-emerald-300 tracking-wider">
                                    {language === 'bn' ? 'নির্বাচিত তারিখ:' : 'Selected Date:'}
                                </span>
                                <span className="text-base sm:text-lg font-black text-emerald-900 dark:text-emerald-100">
                                    {language === 'bn' 
                                        ? `${toBengaliNumber(pickerModal.day)} ${MONTH_NAMES_BN[pickerModal.month - 1]} ${toBengaliNumber(pickerModal.year)}` 
                                        : `${pickerModal.day} ${MONTH_NAMES_EN[pickerModal.month - 1]} ${pickerModal.year}`}
                                </span>
                            </div>

                            {/* 3 Large Spacious Selectors: Day, Month, Year */}
                            <div className="grid grid-cols-3 gap-2.5 sm:gap-4 py-1">
                                
                                {/* 1. Day Selector */}
                                <div className="space-y-1.5">
                                    <label className="text-xs font-black text-gray-600 dark:text-gray-300 uppercase tracking-wider block text-center">
                                        {language === 'bn' ? 'দিন (Day)' : 'Day'}
                                    </label>
                                    <div className="relative">
                                        <select
                                            value={pickerModal.day}
                                            onChange={(e) => {
                                                triggerHaptics();
                                                setPickerModal(prev => ({ ...prev, day: parseInt(e.target.value, 10) }));
                                            }}
                                            className="w-full min-h-[52px] sm:min-h-[56px] px-2 py-3 rounded-2xl bg-gray-50 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 hover:border-emerald-400 dark:hover:border-emerald-500 text-gray-900 dark:text-white font-black text-base sm:text-lg text-center outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer transition-all appearance-none"
                                        >
                                            {Array.from({ length: modalDaysCount }, (_, i) => i + 1).map((d) => (
                                                <option key={d} value={d}>
                                                    {num(d)}
                                                </option>
                                            ))}
                                        </select>
                                        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                                            <ChevronDown size={16} />
                                        </div>
                                    </div>
                                </div>

                                {/* 2. Month Selector */}
                                <div className="space-y-1.5">
                                    <label className="text-xs font-black text-gray-600 dark:text-gray-300 uppercase tracking-wider block text-center">
                                        {language === 'bn' ? 'মাস (Month)' : 'Month'}
                                    </label>
                                    <div className="relative">
                                        <select
                                            value={pickerModal.month}
                                            onChange={(e) => {
                                                triggerHaptics();
                                                setPickerModal(prev => ({ ...prev, month: parseInt(e.target.value, 10) }));
                                            }}
                                            className="w-full min-h-[52px] sm:min-h-[56px] px-2 py-3 rounded-2xl bg-gray-50 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 hover:border-emerald-400 dark:hover:border-emerald-500 text-gray-900 dark:text-white font-black text-sm sm:text-base text-center outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer transition-all appearance-none"
                                        >
                                            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                                                <option key={m} value={m}>
                                                    {language === 'bn' ? MONTH_NAMES_BN[m - 1] : MONTH_NAMES_EN[m - 1]}
                                                </option>
                                            ))}
                                        </select>
                                        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                                            <ChevronDown size={16} />
                                        </div>
                                    </div>
                                </div>

                                {/* 3. Year Selector */}
                                <div className="space-y-1.5">
                                    <label className="text-xs font-black text-gray-600 dark:text-gray-300 uppercase tracking-wider block text-center">
                                        {language === 'bn' ? 'সাল (Year)' : 'Year'}
                                    </label>
                                    <div className="relative">
                                        <select
                                            value={pickerModal.year}
                                            onChange={(e) => {
                                                triggerHaptics();
                                                setPickerModal(prev => ({ ...prev, year: parseInt(e.target.value, 10) }));
                                            }}
                                            className="w-full min-h-[52px] sm:min-h-[56px] px-2 py-3 rounded-2xl bg-gray-50 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 hover:border-emerald-400 dark:hover:border-emerald-500 text-gray-900 dark:text-white font-black text-base sm:text-lg text-center outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer transition-all appearance-none"
                                        >
                                            {yearsList.map((y) => (
                                                <option key={y} value={y}>
                                                    {num(y)}
                                                </option>
                                            ))}
                                        </select>
                                        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                                            <ChevronDown size={16} />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Shortcut: Set to Today button */}
                            <div className="flex justify-end pt-1">
                                <button
                                    type="button"
                                    onClick={() => {
                                        triggerHaptics();
                                        setPickerModal(prev => ({
                                            ...prev,
                                            year: today.getFullYear(),
                                            month: today.getMonth() + 1,
                                            day: today.getDate()
                                        }));
                                    }}
                                    className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center space-x-1 cursor-pointer py-1"
                                >
                                    <Clock size={13} />
                                    <span>{language === 'bn' ? 'আজকের তারিখ সেট করুন' : 'Set to Today'}</span>
                                </button>
                            </div>

                            {/* Modal Action Buttons: Cancel and Confirm */}
                            <div className="grid grid-cols-2 gap-3.5 pt-3 border-t border-gray-100 dark:border-gray-800">
                                <button
                                    type="button"
                                    onClick={() => { triggerHaptics(); setPickerModal(prev => ({ ...prev, isOpen: false })); }}
                                    className="w-full py-3.5 sm:py-4 rounded-2xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-black text-sm sm:text-base transition-all cursor-pointer active:scale-95 border border-gray-200 dark:border-gray-700/60"
                                >
                                    {language === 'bn' ? 'বাতিল' : 'Cancel'}
                                </button>
                                <button
                                    type="button"
                                    onClick={confirmDatePicker}
                                    className="w-full py-3.5 sm:py-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-sm sm:text-base transition-all cursor-pointer active:scale-95 shadow-lg shadow-emerald-600/30 flex items-center justify-center space-x-2"
                                >
                                    <Check size={18} />
                                    <span>{language === 'bn' ? 'কনফার্ম করুন' : 'Confirm'}</span>
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AgeCalculator;
