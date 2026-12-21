import React, { useState, useContext, useMemo, useRef, useEffect, useCallback, memo } from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { toBengaliNumber } from '../utils/bengaliUtils';
import FullMonthExplorerModal from './FullMonthExplorerModal';
import {
    ColorfulWallCalendarIcon,
    ColorfulProgressChartIcon,
    ColorfulElapsedCheckIcon,
    ColorfulRemainingClockIcon,
    ColorfulBriefcaseIcon,
    ColorfulHolidaySunIcon,
    ColorfulYearTrackerIcon,
} from './CalendarIcons';

const CALENDAR_BN_FONT = "'Anek Bangla', sans-serif";
const WHEEL_ITEM_WIDTH = 74;

// Helper: Day of year (existing calculation logic preserved 100%)
const getDayOfYear = (date) => {
    const start = new Date(date.getFullYear(), 0, 0);
    const diff = date - start;
    const oneDay = 1000 * 60 * 60 * 24;
    return Math.floor(diff / oneDay);
};

// Helper: Days remaining in year (existing calculation logic preserved 100%)
const getDaysRemainingInYear = (date) => {
    const end = new Date(date.getFullYear(), 11, 31);
    const diff = end - date;
    const oneDay = 1000 * 60 * 60 * 24;
    return Math.ceil(diff / oneDay);
};

// Helper: Check leap year (existing calculation logic preserved 100%)
const isLeapYear = (year) => {
    return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
};

const getBanglaDayName = (dayIndex) => {
    const names = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
    return names[dayIndex];
};

const getBanglaShortDayName = (dayIndex) => {
    const names = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];
    return names[dayIndex];
};

const getEnglishDayName = (dayIndex) => {
    const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return names[dayIndex];
};

const getEnglishShortDayName = (dayIndex) => {
    const names = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    return names[dayIndex];
};

const MONTH_NAMES_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTH_NAMES_BN = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];

const isSameCalendarDay = (a, b) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

// Memoized individual date card on the Half-Wheel arc
const HalfWheelDayCard = memo(({ item, isCenterSelected, language, isDark, onTap, cardRef }) => {
    const dayNumText = language === 'bn' ? toBengaliNumber(item.dayNum) : item.dayNum;
    const dayLabel = language === 'bn'
        ? (isCenterSelected ? item.dayFullBn : item.dayShortBn)
        : (isCenterSelected ? item.dayShortEn : item.dayShortEn);

    return (
        <div
            style={{ width: `${WHEEL_ITEM_WIDTH}px`, scrollSnapAlign: 'center' }}
            className="shrink-0 flex items-start justify-center pt-3 pb-10"
        >
            <button
                ref={cardRef}
                type="button"
                onClick={onTap}
                style={{
                    touchAction: 'pan-x pan-y',
                    willChange: 'transform, opacity',
                    WebkitTapHighlightColor: 'transparent',
                }}
                className={`relative w-[66px] min-h-[96px] rounded-[22px] px-1.5 py-2.5 flex flex-col items-center justify-center gap-0.5 cursor-pointer select-none border transition-colors duration-150 overflow-visible ${
                    isCenterSelected
                        ? 'bg-gradient-to-b from-indigo-600 via-violet-600 to-purple-700 text-white border-amber-300/70 shadow-[0_12px_28px_rgba(99,102,241,0.45)] z-20'
                        : item.isWeekend
                            ? isDark
                                ? 'bg-rose-950/50 text-rose-200 border-rose-500/25 z-10'
                                : 'bg-rose-50/90 text-rose-700 border-rose-200/80 z-10'
                            : isDark
                                ? 'bg-gray-900/90 text-gray-200 border-gray-700/80 z-10'
                                : 'bg-white text-gray-800 border-indigo-100 shadow-xs z-10'
                }`}
            >
                {/* "আজ" / Today pill badge on active card or subtle dot on side */}
                {item.isToday && (
                    <span
                        className={`px-2 py-0.5 rounded-full text-[9.5px] font-bold leading-[1.2] overflow-visible ${
                            isCenterSelected
                                ? 'bg-amber-300 text-indigo-950 shadow-xs'
                                : 'bg-emerald-500 text-white'
                        }`}
                    >
                        {language === 'bn' ? 'আজ' : 'Today'}
                    </span>
                )}

                {/* Large Day Number */}
                <span
                    className={`font-black leading-[1.35] overflow-visible inline-flex items-center justify-center ${
                        isCenterSelected
                            ? 'text-[26px] text-white drop-shadow-xs'
                            : 'text-[20px]'
                    }`}
                >
                    {dayNumText}
                </span>

                {/* Day Name */}
                <span
                    className={`font-bold leading-[1.35] whitespace-nowrap overflow-visible ${
                        isCenterSelected
                            ? 'text-[10.5px] text-amber-200'
                            : item.isWeekend
                                ? 'text-[10px] text-rose-500 dark:text-rose-300'
                                : isDark
                                    ? 'text-[10px] text-gray-400'
                                    : 'text-[10px] text-gray-500'
                    }`}
                >
                    {dayLabel}
                </span>

                {/* Subtle month indicator if edge day belongs to adjacent month */}
                {!item.isCurrentMonth && (
                    <span
                        className={`text-[8.5px] font-semibold leading-none ${
                            isCenterSelected ? 'text-indigo-200' : 'text-gray-400'
                        }`}
                    >
                        {language === 'bn' ? MONTH_NAMES_BN[item.monthIdx].slice(0, 4) : MONTH_NAMES_EN[item.monthIdx].slice(0, 3)}
                    </span>
                )}
            </button>
        </div>
    );
});

const CustomCalendar = ({ onBack }) => {
    const { language, theme } = useContext(AppContext);
    const isDark = theme === 'dark';

    const [currentDate, setCurrentDate] = useState(() => new Date());
    const [selectedDate, setSelectedDate] = useState(() => new Date());
    const [showExplorerModal, setShowExplorerModal] = useState(false);

    const wheelContainerRef = useRef(null);
    const cardRefs = useRef([]);
    const rafIdRef = useRef(null);
    const settleTimerRef = useRef(null);
    const prevMonthKeyRef = useRef('');

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const monthName = language === 'bn' ? MONTH_NAMES_BN[month] : MONTH_NAMES_EN[month];

    const todayObj = useMemo(() => new Date(), []);
    const isSelectedToday = isSameCalendarDay(selectedDate, todayObj);

    // Build wheel items: 3 trailing days of prev month + all days of active month + 3 leading days of next month
    const wheelDays = useMemo(() => {
        const totalDays = new Date(year, month + 1, 0).getDate();
        const items = [];
        for (let offset = -2; offset <= totalDays + 3; offset++) {
            const d = new Date(year, month, offset);
            const dow = d.getDay();
            items.push({
                key: `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`,
                dateObj: d,
                dayNum: d.getDate(),
                monthIdx: d.getMonth(),
                yearNum: d.getFullYear(),
                dayShortBn: getBanglaShortDayName(dow),
                dayFullBn: getBanglaDayName(dow),
                dayShortEn: getEnglishShortDayName(dow),
                isCurrentMonth: d.getMonth() === month && d.getFullYear() === year,
                isToday: isSameCalendarDay(d, todayObj),
                isWeekend: dow === 5 || dow === 6,
            });
        }
        return items;
    }, [year, month, todayObj]);

    const selectedWheelIndex = useMemo(() => {
        const idx = wheelDays.findIndex((item) => isSameCalendarDay(item.dateObj, selectedDate));
        return idx >= 0 ? idx : 3;
    }, [wheelDays, selectedDate]);

    // 60fps GPU-accelerated arc geometry calculation (direct DOM mutation via rAF — zero React re-renders during swipe)
    const applyArcTransforms = useCallback(() => {
        const container = wheelContainerRef.current;
        if (!container) return;
        const scrollLeft = container.scrollLeft;

        for (let i = 0; i < wheelDays.length; i++) {
            const el = cardRefs.current[i];
            if (!el) continue;
            const d = (i * WHEEL_ITEM_WIDTH - scrollLeft) / WHEEL_ITEM_WIDTH;
            const absD = Math.min(Math.abs(d), 3.4);

            // Parabolic half-wheel arc curve + radial tilt + scale + atmospheric edge fade & blur
            const y = absD * absD * 9.5;
            const rot = d * 9.5;
            const scale = Math.max(0.76, 1.08 - absD * 0.125);
            const opacity = absD < 0.35 ? 1 : Math.max(0.32, 0.68 - (absD - 0.35) * 0.18);
            const blur = absD < 0.35 ? 0 : Math.min(1.05, (absD - 0.35) * 0.45);

            el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) rotateZ(${rot.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
            el.style.opacity = opacity.toFixed(3);
            el.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : 'none';
        }
    }, [wheelDays.length]);

    // Center the wheel on selectedDate whenever month changes or selectedDate changes externally
    useEffect(() => {
        const container = wheelContainerRef.current;
        if (!container) return;
        const targetLeft = selectedWheelIndex * WHEEL_ITEM_WIDTH;
        const monthKey = `${year}-${month}`;
        const monthChanged = prevMonthKeyRef.current !== monthKey;
        prevMonthKeyRef.current = monthKey;

        if (monthChanged) {
            container.scrollLeft = targetLeft;
            applyArcTransforms();
        } else if (Math.abs(container.scrollLeft - targetLeft) > 3) {
            container.scrollTo({ left: targetLeft, behavior: 'smooth' });
        } else {
            applyArcTransforms();
        }
    }, [selectedWheelIndex, year, month, applyArcTransforms]);

    // Attach passive scroll listener for 60fps wheel arc + snap settle
    useEffect(() => {
        const container = wheelContainerRef.current;
        if (!container) return;

        const handleScroll = () => {
            if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
            rafIdRef.current = requestAnimationFrame(applyArcTransforms);

            if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
            settleTimerRef.current = setTimeout(() => {
                const snappedIdx = Math.max(
                    0,
                    Math.min(wheelDays.length - 1, Math.round(container.scrollLeft / WHEEL_ITEM_WIDTH))
                );
                const snappedItem = wheelDays[snappedIdx];
                if (snappedItem && !isSameCalendarDay(snappedItem.dateObj, selectedDate)) {
                    setSelectedDate(snappedItem.dateObj);
                    if (snappedItem.monthIdx !== month || snappedItem.yearNum !== year) {
                        setCurrentDate(new Date(snappedItem.yearNum, snappedItem.monthIdx, 1));
                    }
                }
            }, 110);
        };

        container.addEventListener('scroll', handleScroll, { passive: true });
        applyArcTransforms();

        return () => {
            container.removeEventListener('scroll', handleScroll);
            if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
            if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
        };
    }, [wheelDays, selectedDate, month, year, applyArcTransforms]);

    const handleWheelCardTap = useCallback((idx, item) => {
        const container = wheelContainerRef.current;
        if (container) {
            container.scrollTo({ left: idx * WHEEL_ITEM_WIDTH, behavior: 'smooth' });
        }
        setSelectedDate(item.dateObj);
        if (item.monthIdx !== month || item.yearNum !== year) {
            setCurrentDate(new Date(item.yearNum, item.monthIdx, 1));
        }
    }, [month, year]);

    const handleReturnToToday = useCallback(() => {
        const now = new Date();
        setSelectedDate(now);
        setCurrentDate(new Date(now.getFullYear(), now.getMonth(), 1));
    }, []);

    const handleExplorerConfirm = useCallback((pickedDate) => {
        const d = new Date(pickedDate);
        setSelectedDate(d);
        setCurrentDate(new Date(d.getFullYear(), d.getMonth(), 1));
    }, []);

    // =========================================================================
    // EXISTING CALCULATION LOGIC — 100% PRESERVED UNCHANGED
    // =========================================================================
    const dayNameStr = language === 'bn' ? getBanglaDayName(selectedDate.getDay()) : getEnglishDayName(selectedDate.getDay());
    const dayOfYearNum = getDayOfYear(selectedDate);
    const daysRemainingNum = getDaysRemainingInYear(selectedDate);
    const totalDaysInSelectedYear = isLeapYear(selectedDate.getFullYear()) ? 366 : 365;
    const yearProgressPercent = Math.round((dayOfYearNum / totalDaysInSelectedYear) * 100);

    const formattedSelectedDate = useMemo(() => {
        if (language === 'bn') {
            return `${toBengaliNumber(selectedDate.getDate())} ${MONTH_NAMES_BN[selectedDate.getMonth()]} ${toBengaliNumber(selectedDate.getFullYear())}`;
        }
        return selectedDate.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    }, [selectedDate, language]);

    // SVG Circular Progress Ring math for Year Progress
    const radius = 22;
    const strokeWidth = 3.8;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (yearProgressPercent / 100) * circumference;

    // Real-time Month Progress & Life/Work Breakdown Calculation (100% preserved)
    const monthProgressData = useMemo(() => {
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth();
        const todayDate = now.getDate();

        const isCurrentMonth = year === currentYear && month === currentMonth;
        const isPastMonth = year < currentYear || (year === currentYear && month < currentMonth);
        const totalDays = new Date(year, month + 1, 0).getDate();

        let passedDays = 0;
        if (isCurrentMonth) {
            passedDays = todayDate;
        } else if (isPastMonth) {
            passedDays = totalDays;
        } else {
            passedDays = 0;
        }

        const remainingDays = Math.max(0, totalDays - passedDays);
        const percentage = Math.min(100, Math.max(0, Math.round((passedDays / totalDays) * 100)));

        // Calculate Fridays count and passed Fridays
        let totalFridays = 0;
        let fridaysPassed = 0;
        for (let d = 1; d <= totalDays; d++) {
            const dateObj = new Date(year, month, d);
            if (dateObj.getDay() === 5) {
                totalFridays++;
                if (isPastMonth || (isCurrentMonth && d <= passedDays)) {
                    fridaysPassed++;
                }
            }
        }
        const fridaysRemaining = Math.max(0, totalFridays - fridaysPassed);

        // Calculate working days (all days excluding Fridays)
        const totalWorkingDays = totalDays - totalFridays;
        const workingDaysPassed = Math.max(0, passedDays - fridaysPassed);
        const workingDaysRemaining = Math.max(0, totalWorkingDays - workingDaysPassed);

        return {
            totalDays,
            passedDays,
            remainingDays,
            percentage,
            totalFridays,
            fridaysPassed,
            fridaysRemaining,
            totalWorkingDays,
            workingDaysPassed,
            workingDaysRemaining,
            isCurrentMonth,
            isPastMonth,
        };
    }, [year, month]);

    const fmtNum = (n) => (language === 'bn' ? toBengaliNumber(n) : n);

    return (
        <div
            style={{ fontFamily: CALENDAR_BN_FONT }}
            className="calendar-page-font max-w-md mx-auto px-0 pb-28 select-none min-h-[calc(100vh-env(safe-area-inset-top,0px)-5.5rem)] flex flex-col justify-start items-center relative w-full"
        >
            {/* Full-Bleed Colored Top Header (Exact match to Custom Ramadan, Age Calculator & Calculator Hub + Android Safe Area) */}
            <header
                style={{
                    fontFamily: CALENDAR_BN_FONT,
                    paddingTop: 'calc(max(env(safe-area-inset-top, 0px), 14px) + 12px)',
                }}
                className="calendar-page-font w-[calc(100%+2rem)] -mx-4 px-4 pb-3.5 bg-gradient-to-r from-[#0C2D48] via-[#0B3B3C] to-[#162447] text-white shadow-lg border-b border-amber-200/20 shrink-0 z-30"
            >
                <div className="max-w-lg mx-auto grid grid-cols-[40px_1fr_40px] items-center gap-2">
                    <div className="flex items-center justify-start">
                        {onBack ? (
                            <button
                                type="button"
                                onClick={onBack}
                                style={{ fontFamily: 'inherit', touchAction: 'manipulation', transition: 'transform 80ms ease-out' }}
                                className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 active:scale-90 text-white border border-white/20 flex items-center justify-center cursor-pointer"
                                title={language === 'bn' ? 'ফিরে যান' : 'Go Back'}
                                aria-label={language === 'bn' ? 'ফিরে যান' : 'Go Back'}
                            >
                                <ArrowLeft size={20} />
                            </button>
                        ) : (
                            <div className="w-10 h-10" aria-hidden="true" />
                        )}
                    </div>

                    <div className="text-center min-w-0">
                        <h1 className="text-lg sm:text-xl font-black text-white tracking-wide leading-[1.45] truncate overflow-visible">
                            {language === 'bn' ? 'স্মার্ট ক্যালেন্ডার' : 'Smart Calendar'}
                        </h1>
                        <p className="text-[11px] font-semibold text-[#FDE68A]/95 leading-[1.45] truncate overflow-visible">
                            {language === 'bn' ? 'দিন ট্র্যাকার ও মাসের পূর্ণাঙ্গ অগ্রগতি' : 'Day tracker & monthly progress'}
                        </p>
                    </div>

                    <div className="w-10 h-10" aria-hidden="true" />
                </div>
            </header>

            {/* ===================================================================== */}
            {/* SECTION 1: HALF-WHEEL SEMI-CIRCULAR ARC CALENDAR DIAL                 */}
            {/* ===================================================================== */}
            <div
                className={`w-[calc(100%+2rem)] -mx-4 pt-3.5 pb-3 mb-3.5 border-b relative overflow-hidden flex flex-col items-center transition-colors duration-300 ${
                    isDark
                        ? 'bg-gradient-to-b from-slate-950 via-indigo-950/60 to-gray-950 border-indigo-500/20 shadow-[0_20px_50px_rgba(0,0,0,0.6)]'
                        : 'bg-gradient-to-b from-indigo-50/90 via-white to-emerald-50/40 border-indigo-100/90 shadow-sm'
                }`}
            >
                {/* Ambient Soft Radial Glow behind the Half-Wheel */}
                <div className="absolute top-6 left-1/2 -translate-x-1/2 w-72 h-40 rounded-full bg-indigo-500/12 dark:bg-indigo-500/20 blur-3xl pointer-events-none" />

                {/* Top Month & Year Clickable Explorer Pill + "আজে ফিরুন" Shortcut */}
                <div className="w-full px-4 flex items-center justify-between gap-2 z-20 mb-1">
                    <button
                        type="button"
                        onClick={() => setShowExplorerModal(true)}
                        style={{ touchAction: 'manipulation' }}
                        className={`flex items-center gap-2.5 pl-2.5 pr-3.5 py-2 rounded-2xl border transition-all active:scale-95 cursor-pointer shadow-xs ${
                            isDark
                                ? 'bg-gray-900/90 border-indigo-500/35 text-white hover:border-indigo-400'
                                : 'bg-white border-indigo-200/90 text-indigo-950 hover:border-indigo-400'
                        }`}
                        title={language === 'bn' ? 'পূর্ণাঙ্গ মাস ও সাল দেখুন' : 'Open Full Month Explorer'}
                    >
                        <ColorfulWallCalendarIcon size={24} className="shrink-0" />
                        <div className="text-left leading-tight">
                            <div className="flex items-center gap-1 text-sm sm:text-[15px] font-black leading-[1.4] overflow-visible">
                                <span>{monthName} {fmtNum(year)}</span>
                                <span className="text-indigo-500 dark:text-amber-300 text-xs">▾</span>
                            </div>
                            <span className="text-[10px] font-semibold text-indigo-500/85 dark:text-indigo-300/85 block leading-[1.3]">
                                {language === 'bn' ? 'ট্যাপ করে পুরো মাস দেখুন' : 'Tap for full month'}
                            </span>
                        </div>
                    </button>

                    {!isSelectedToday ? (
                        <button
                            type="button"
                            onClick={handleReturnToToday}
                            style={{ touchAction: 'manipulation' }}
                            className="px-3 py-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-bold leading-[1.4] overflow-visible inline-flex items-center gap-1.5 shadow-md shadow-emerald-600/25 active:scale-95 transition-transform cursor-pointer shrink-0"
                        >
                            <RotateCcw size={13} />
                            <span>{language === 'bn' ? 'আজে ফিরুন' : 'Today'}</span>
                        </button>
                    ) : (
                        <div
                            className={`px-3 py-1.5 rounded-full text-[11px] font-bold leading-[1.4] overflow-visible border ${
                                isDark
                                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                                    : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                            }`}
                        >
                            {language === 'bn' ? 'আজকের দিন' : 'Today Active'}
                        </div>
                    )}
                </div>

                {/* Half-Wheel Curved Arc Dial Viewport */}
                <div className="relative w-full h-[156px] flex items-start justify-center overflow-hidden">
                    {/* Semi-Circular Dial Track & Center Pointer SVG Backdrop */}
                    <svg
                        viewBox="0 0 400 165"
                        preserveAspectRatio="none"
                        className="absolute inset-x-0 top-0 w-full h-full pointer-events-none z-0"
                        aria-hidden="true"
                    >
                        <defs>
                            <linearGradient id="halfWheelArcStroke" x1="0" y1="0" x2="1" y2="0">
                                <stop offset="0%" stopColor={isDark ? '#6366F1' : '#818CF8'} stopOpacity="0" />
                                <stop offset="50%" stopColor={isDark ? '#A78BFA' : '#6366F1'} stopOpacity="0.45" />
                                <stop offset="100%" stopColor={isDark ? '#6366F1' : '#818CF8'} stopOpacity="0" />
                            </linearGradient>
                            <radialGradient id="halfWheelCenterGlow" cx="50%" cy="22%" r="48%">
                                <stop offset="0%" stopColor={isDark ? '#818CF8' : '#6366F1'} stopOpacity="0.2" />
                                <stop offset="100%" stopColor={isDark ? '#818CF8' : '#6366F1'} stopOpacity="0" />
                            </radialGradient>
                        </defs>
                        {/* Soft center halo */}
                        <ellipse cx="200" cy="48" rx="185" ry="95" fill="url(#halfWheelCenterGlow)" />
                        {/* Outer curved wheel rim */}
                        <path
                            d="M 8 152 Q 200 18 392 152"
                            fill="none"
                            stroke="url(#halfWheelArcStroke)"
                            strokeWidth="2.2"
                        />
                        {/* Inner dashed dial ring */}
                        <path
                            d="M 38 162 Q 200 46 362 162"
                            fill="none"
                            stroke="url(#halfWheelArcStroke)"
                            strokeWidth="1.2"
                            strokeDasharray="4 6"
                        />
                        {/* Center top pointer triangle */}
                        <polygon points="195,4 205,4 200,11" fill={isDark ? '#FDE047' : '#6366F1'} />
                    </svg>

                    {/* Left & Right Atmospheric Edge-Fade Gradient Masks */}
                    <div
                        className={`absolute inset-y-0 left-0 w-14 pointer-events-none z-30 ${
                            isDark
                                ? 'bg-gradient-to-r from-slate-950 via-slate-950/70 to-transparent'
                                : 'bg-gradient-to-r from-indigo-50/95 via-white/65 to-transparent'
                        }`}
                    />
                    <div
                        className={`absolute inset-y-0 right-0 w-14 pointer-events-none z-30 ${
                            isDark
                                ? 'bg-gradient-to-l from-slate-950 via-slate-950/70 to-transparent'
                                : 'bg-gradient-to-l from-indigo-50/95 via-white/65 to-transparent'
                        }`}
                    />

                    {/* Interactive Horizontal Scroll-Snap Wheel Track */}
                    <div
                        ref={wheelContainerRef}
                        style={{
                            scrollSnapType: 'x mandatory',
                            WebkitOverflowScrolling: 'touch',
                            touchAction: 'pan-x pan-y',
                            paddingLeft: `calc(50% - ${WHEEL_ITEM_WIDTH / 2}px)`,
                            paddingRight: `calc(50% - ${WHEEL_ITEM_WIDTH / 2}px)`,
                        }}
                        className="relative z-10 w-full h-full flex items-start overflow-x-auto no-scrollbar"
                    >
                        {wheelDays.map((item, idx) => (
                            <HalfWheelDayCard
                                key={item.key}
                                item={item}
                                isCenterSelected={idx === selectedWheelIndex}
                                language={language}
                                isDark={isDark}
                                onTap={() => handleWheelCardTap(idx, item)}
                                cardRef={(el) => {
                                    cardRefs.current[idx] = el;
                                }}
                            />
                        ))}
                    </div>
                </div>

                {/* Subtle Swipe Hint */}
                <p className={`text-[10.5px] font-medium -mt-2 mb-2 z-20 leading-[1.4] ${isDark ? 'text-indigo-300/70' : 'text-indigo-500/80'}`}>
                    {language === 'bn' ? '← আঙুল দিয়ে চাকা ঘুরিয়ে তারিখ বদলান →' : '← Swipe wheel to change date →'}
                </p>

                {/* ===================================================================== */}
                {/* SECTION 2: SELECTED DATE & YEAR TRACKER SUMMARY CARD                  */}
                {/* ===================================================================== */}
                <div className="w-full px-4 z-20">
                    <div
                        className={`w-full rounded-2xl p-3.5 border transition-colors ${
                            isDark
                                ? 'bg-gray-900/80 border-indigo-500/25 text-white'
                                : 'bg-white/95 border-indigo-100 text-gray-900 shadow-xs'
                        }`}
                    >
                        <div className="flex items-center justify-between gap-3">
                            {/* Left: Selected Date Details */}
                            <div className="flex-1 min-w-0 space-y-1.5">
                                <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-indigo-500/10">
                                    <div className="flex items-center gap-1.5 min-w-0">
                                        <ColorfulYearTrackerIcon size={18} className="shrink-0" />
                                        <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-300 leading-[1.4] truncate">
                                            {language === 'bn' ? 'নির্বাচিত তারিখ ও বার' : 'Selected Date'}
                                        </span>
                                    </div>
                                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 dark:bg-indigo-900/60 text-indigo-800 dark:text-indigo-200 leading-[1.35] shrink-0">
                                        {dayNameStr}
                                    </span>
                                </div>

                                <div className="text-base sm:text-[17px] font-black text-indigo-950 dark:text-white leading-[1.45] overflow-visible truncate">
                                    {formattedSelectedDate}
                                </div>

                                <div className="grid grid-cols-2 gap-2 pt-0.5">
                                    <div className={`px-2.5 py-1.5 rounded-xl ${isDark ? 'bg-gray-800/80' : 'bg-emerald-50/80'}`}>
                                        <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 block leading-[1.35]">
                                            {language === 'bn' ? 'বছরের অতিবাহিত' : 'Day of Year'}
                                        </span>
                                        <span className="text-xs sm:text-sm font-black text-emerald-900 dark:text-white leading-[1.45] overflow-visible">
                                            {fmtNum(dayOfYearNum)}{language === 'bn' ? 'তম দিন' : 'th Day'}
                                        </span>
                                    </div>
                                    <div className={`px-2.5 py-1.5 rounded-xl ${isDark ? 'bg-gray-800/80' : 'bg-sky-50/80'}`}>
                                        <span className="text-[10px] font-bold text-sky-700 dark:text-sky-300 block leading-[1.35]">
                                            {language === 'bn' ? 'বছরের বাকি' : 'Year Left'}
                                        </span>
                                        <span className="text-xs sm:text-sm font-black text-sky-900 dark:text-sky-200 leading-[1.45] overflow-visible">
                                            {fmtNum(daysRemainingNum)} {language === 'bn' ? 'দিন' : 'Days'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Right: Circular Year Progress Ring */}
                            <div className="flex flex-col items-center justify-center shrink-0 pl-2.5 border-l border-indigo-500/15">
                                <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 mb-1 leading-[1.3]">
                                    {language === 'bn' ? 'বছর পার' : 'Year'}
                                </span>
                                <div className="relative flex items-center justify-center w-14 h-14 select-none">
                                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 52 52">
                                        <circle
                                            cx="26"
                                            cy="26"
                                            r={radius}
                                            className="stroke-indigo-100 dark:stroke-gray-800 fill-none"
                                            strokeWidth={strokeWidth}
                                        />
                                        <circle
                                            cx="26"
                                            cy="26"
                                            r={radius}
                                            className="stroke-indigo-600 dark:stroke-violet-400 fill-none"
                                            strokeWidth={strokeWidth}
                                            strokeDasharray={circumference}
                                            strokeDashoffset={strokeDashoffset}
                                            strokeLinecap="round"
                                        />
                                    </svg>
                                    <span className="absolute text-xs font-black text-indigo-700 dark:text-violet-300 leading-none">
                                        {fmtNum(yearProgressPercent)}%
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ===================================================================== */}
            {/* SECTION 3: UPGRADED MONTHLY PROGRESS & COLORFUL STATS DASHBOARD       */}
            {/* ===================================================================== */}
            <div className="w-full px-1 space-y-3.5">
                {/* Monthly Progress Hero Card */}
                <div
                    className={`w-full rounded-3xl p-4 sm:p-5 border relative overflow-hidden transition-colors ${
                        isDark
                            ? 'bg-gradient-to-br from-indigo-950 via-violet-950 to-slate-950 border-indigo-500/30 text-white shadow-xl'
                            : 'bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 border-indigo-400/40 text-white shadow-lg shadow-indigo-500/20'
                    }`}
                >
                    <div className="absolute -top-12 -right-10 w-40 h-40 rounded-full bg-amber-400/15 blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-14 -left-10 w-40 h-40 rounded-full bg-emerald-400/15 blur-3xl pointer-events-none" />

                    <div className="relative z-10 space-y-3.5">
                        {/* Header Row */}
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="w-11 h-11 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0 shadow-inner">
                                    <ColorfulProgressChartIcon size={28} />
                                </div>
                                <div className="min-w-0">
                                    <span className="inline-block text-[10.5px] font-bold px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-amber-200 leading-[1.4]">
                                        {language === 'bn' ? 'মাসের অগ্রগতি ট্র্যাকার' : 'Monthly Progress'}
                                    </span>
                                    <h3 className="text-lg sm:text-xl font-black text-white leading-[1.4] mt-0.5 truncate overflow-visible">
                                        {monthName} {fmtNum(year)}
                                    </h3>
                                </div>
                            </div>

                            {/* Crisp Percentage Badge */}
                            <div className="px-3 py-1.5 rounded-2xl bg-white/18 border border-white/25 backdrop-blur-xs text-center shrink-0">
                                <span className="block text-lg font-black text-amber-200 leading-[1.2] overflow-visible">
                                    {fmtNum(monthProgressData.percentage)}%
                                </span>
                                <span className="block text-[9.5px] font-bold text-indigo-100 leading-[1.2] mt-0.5">
                                    {language === 'bn' ? 'সমাপ্ত' : 'Done'}
                                </span>
                            </div>
                        </div>

                        {/* Animated Gradient Progress Bar with Shimmer */}
                        <div className="space-y-1.5">
                            <div className="w-full h-3.5 rounded-full bg-black/25 border border-white/15 p-0.5 overflow-hidden">
                                <div
                                    style={{ width: `${monthProgressData.percentage}%` }}
                                    className="relative h-full rounded-full bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300 transition-all duration-500 overflow-hidden"
                                >
                                    <div className="calendar-shimmer-bar absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/50 to-transparent" />
                                </div>
                            </div>

                            {/* Balanced Passed vs Remaining Strip */}
                            <div className="flex items-center justify-between text-[11.5px] font-bold text-indigo-100 leading-[1.45] overflow-visible">
                                <span>
                                    {language === 'bn'
                                        ? `অতিক্রান্ত: ${fmtNum(monthProgressData.passedDays)} দিন`
                                        : `Elapsed: ${monthProgressData.passedDays}d`}
                                </span>
                                <span className="text-amber-200">
                                    {language === 'bn'
                                        ? `মোট ${fmtNum(monthProgressData.totalDays)} দিন`
                                        : `Total ${monthProgressData.totalDays}d`}
                                </span>
                                <span>
                                    {language === 'bn'
                                        ? `বাকি: ${fmtNum(monthProgressData.remainingDays)} দিন`
                                        : `Left: ${monthProgressData.remainingDays}d`}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 2x2 Colorful Pastel Statistics Grid */}
                <div className="grid grid-cols-2 gap-3">
                    {/* 1. Elapsed Days (Emerald) */}
                    <div
                        className={`rounded-2xl p-3.5 border border-t-4 border-t-emerald-500 flex flex-col justify-between gap-2 transition-colors ${
                            isDark
                                ? 'bg-emerald-950/35 border-emerald-500/25 text-white'
                                : 'bg-emerald-50/85 border-emerald-200/80 text-emerald-950 shadow-xs'
                        }`}
                    >
                        <div className="flex items-center justify-between gap-1.5">
                            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 leading-[1.45] overflow-visible">
                                {language === 'bn' ? 'অতিবাহিত দিন' : 'Elapsed Days'}
                            </span>
                            <ColorfulElapsedCheckIcon size={26} className="shrink-0" />
                        </div>
                        <div className="overflow-visible">
                            <div className="text-lg font-black text-emerald-900 dark:text-white leading-[1.4] overflow-visible">
                                {language === 'bn' ? `${fmtNum(monthProgressData.passedDays)} দিন` : `${monthProgressData.passedDays} Days`}
                            </div>
                            <p className="text-[11px] font-semibold text-emerald-700/85 dark:text-emerald-300/85 leading-[1.45] mt-0.5 overflow-visible">
                                {language === 'bn'
                                    ? `${fmtNum(monthProgressData.percentage)}% মাস শেষ`
                                    : `${monthProgressData.percentage}% completed`}
                            </p>
                        </div>
                    </div>

                    {/* 2. Remaining Days (Sky Blue + Gold) */}
                    <div
                        className={`rounded-2xl p-3.5 border border-t-4 border-t-sky-500 flex flex-col justify-between gap-2 transition-colors ${
                            isDark
                                ? 'bg-sky-950/35 border-sky-500/25 text-white'
                                : 'bg-sky-50/85 border-sky-200/80 text-sky-950 shadow-xs'
                        }`}
                    >
                        <div className="flex items-center justify-between gap-1.5">
                            <span className="text-xs font-bold text-sky-700 dark:text-sky-300 leading-[1.45] overflow-visible">
                                {language === 'bn' ? 'অবশিষ্ট দিন' : 'Days Left'}
                            </span>
                            <ColorfulRemainingClockIcon size={26} className="shrink-0" />
                        </div>
                        <div className="overflow-visible">
                            <div className="text-lg font-black text-sky-900 dark:text-white leading-[1.4] overflow-visible">
                                {language === 'bn' ? `${fmtNum(monthProgressData.remainingDays)} দিন` : `${monthProgressData.remainingDays} Days`}
                            </div>
                            <p className="text-[11px] font-semibold text-sky-700/85 dark:text-sky-300/85 leading-[1.45] mt-0.5 overflow-visible">
                                {language === 'bn'
                                    ? `${fmtNum(100 - monthProgressData.percentage)}% বাকি আছে`
                                    : `${100 - monthProgressData.percentage}% remaining`}
                            </p>
                        </div>
                    </div>

                    {/* 3. Working Days (Royal Indigo) */}
                    <div
                        className={`rounded-2xl p-3.5 border border-t-4 border-t-indigo-500 flex flex-col justify-between gap-2 transition-colors ${
                            isDark
                                ? 'bg-indigo-950/35 border-indigo-500/25 text-white'
                                : 'bg-indigo-50/85 border-indigo-200/80 text-indigo-950 shadow-xs'
                        }`}
                    >
                        <div className="flex items-center justify-between gap-1.5">
                            <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 leading-[1.45] overflow-visible">
                                {language === 'bn' ? 'কর্মদিবস' : 'Working Days'}
                            </span>
                            <ColorfulBriefcaseIcon size={26} className="shrink-0" />
                        </div>
                        <div className="overflow-visible">
                            <div className="text-lg font-black text-indigo-900 dark:text-white leading-[1.4] overflow-visible">
                                {language === 'bn' ? `${fmtNum(monthProgressData.totalWorkingDays)} দিন` : `${monthProgressData.totalWorkingDays} Days`}
                            </div>
                            <p className="text-[11px] font-semibold text-indigo-700/85 dark:text-indigo-300/85 leading-[1.45] mt-0.5 overflow-visible">
                                {language === 'bn'
                                    ? `${fmtNum(monthProgressData.workingDaysPassed)} দিন পার (${fmtNum(monthProgressData.workingDaysRemaining)} বাকি)`
                                    : `${monthProgressData.workingDaysPassed} done (${monthProgressData.workingDaysRemaining} left)`}
                            </p>
                        </div>
                    </div>

                    {/* 4. Weekly Holidays / Fridays (Warm Coral-Rose) */}
                    <div
                        className={`rounded-2xl p-3.5 border border-t-4 border-t-rose-500 flex flex-col justify-between gap-2 transition-colors ${
                            isDark
                                ? 'bg-rose-950/35 border-rose-500/25 text-white'
                                : 'bg-rose-50/85 border-rose-200/80 text-rose-950 shadow-xs'
                        }`}
                    >
                        <div className="flex items-center justify-between gap-1.5">
                            <span className="text-xs font-bold text-rose-700 dark:text-rose-300 leading-[1.45] overflow-visible">
                                {language === 'bn' ? 'সাপ্তাহিক ছুটি' : 'Holidays'}
                            </span>
                            <ColorfulHolidaySunIcon size={26} className="shrink-0" />
                        </div>
                        <div className="overflow-visible">
                            <div className="text-lg font-black text-rose-900 dark:text-white leading-[1.4] overflow-visible">
                                {language === 'bn' ? `${fmtNum(monthProgressData.totalFridays)}টি শুক্রবার` : `${monthProgressData.totalFridays} Fridays`}
                            </div>
                            <p className="text-[11px] font-semibold text-rose-700/85 dark:text-rose-300/85 leading-[1.45] mt-0.5 overflow-visible">
                                {language === 'bn'
                                    ? `${fmtNum(monthProgressData.fridaysPassed)}টি পার (${fmtNum(monthProgressData.fridaysRemaining)}টি বাকি)`
                                    : `${monthProgressData.fridaysPassed} passed (${monthProgressData.fridaysRemaining} left)`}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Full-Month Calendar & Year/Month Explorer Modal (Portal -> document.body, z-[9999]) */}
            <FullMonthExplorerModal
                isOpen={showExplorerModal}
                initialDate={selectedDate}
                language={language}
                theme={theme}
                onClose={() => setShowExplorerModal(false)}
                onConfirmDate={handleExplorerConfirm}
            />
        </div>
    );
};

export default CustomCalendar;
