import React, { useState, useContext, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { 
    ChevronLeft, 
    ChevronRight, 
    ChevronsLeft, 
    ChevronsRight, 
    X as CloseIcon, 
    Calendar,
    Clock,
    TrendingUp,
    Coffee,
    Briefcase,
    CheckCircle2
} from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { toBengaliNumber } from '../utils/bengaliUtils';
import { motion, AnimatePresence } from 'framer-motion';

// Helper: Day of year
const getDayOfYear = (date) => {
    const start = new Date(date.getFullYear(), 0, 0);
    const diff = date - start;
    const oneDay = 1000 * 60 * 60 * 24;
    return Math.floor(diff / oneDay);
};

// Helper: Days remaining in year
const getDaysRemainingInYear = (date) => {
    const end = new Date(date.getFullYear(), 11, 31);
    const diff = end - date;
    const oneDay = 1000 * 60 * 60 * 24;
    return Math.ceil(diff / oneDay);
};

// Helper: Count Fridays in a month
const getFridayCount = (year, month) => {
    let count = 0;
    const days = new Date(year, month + 1, 0).getDate();
    for (let day = 1; day <= days; day++) {
        const date = new Date(year, month, day);
        if (date.getDay() === 5) { // 5 is Friday
            count++;
        }
    }
    return count;
};

// Helper: Check leap year
const isLeapYear = (year) => {
    return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
};

const getBanglaDayName = (dayIndex) => {
    const names = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"];
    return names[dayIndex];
};

const getEnglishDayName = (dayIndex) => {
    const names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    return names[dayIndex];
};

const CustomCalendar = () => {
    const { language, theme } = useContext(AppContext);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [showPicker, setShowPicker] = useState(false);

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const monthNamesEn = useMemo(() => ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], []);
    const monthNamesBn = useMemo(() => ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"], []);
    const monthName = language === 'bn' ? monthNamesBn[month] : monthNamesEn[month];

    const daysOfWeekEn = useMemo(() => ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"], []);
    const daysOfWeekBn = useMemo(() => ["সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র", "শনি", "রবি"], []);
    const daysOfWeek = language === 'bn' ? daysOfWeekBn : daysOfWeekEn;

    // Days in current month
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    // First day index (Mon=0, ..., Sun=6)
    const firstDayIndex = (new Date(year, month, 1).getDay() + 6) % 7;

    const handlePrevMonth = () => {
        setCurrentDate(new Date(year, month - 1, 1));
    };

    const handleNextMonth = () => {
        setCurrentDate(new Date(year, month + 1, 1));
    };

    const handlePrevYear = () => {
        setCurrentDate(new Date(year - 1, month, 1));
    };

    const handleNextYear = () => {
        setCurrentDate(new Date(year + 1, month, 1));
    };

    const isToday = (day) => {
        const today = new Date();
        return today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;
    };

    const isSelected = (day) => {
        return selectedDate.getDate() === day && selectedDate.getMonth() === month && selectedDate.getFullYear() === year;
    };

    const handleDateClick = (day) => {
        setSelectedDate(new Date(year, month, day));
    };

    // Calculate details for selected date
    const dayNameStr = language === 'bn' ? getBanglaDayName(selectedDate.getDay()) : getEnglishDayName(selectedDate.getDay());
    const dayOfYearNum = getDayOfYear(selectedDate);
    const daysRemainingNum = getDaysRemainingInYear(selectedDate);
    const fridayCount = getFridayCount(year, month);
    
    // Year progress percentage
    const totalDaysInSelectedYear = isLeapYear(selectedDate.getFullYear()) ? 366 : 365;
    const yearProgressPercent = Math.round((dayOfYearNum / totalDaysInSelectedYear) * 100);

    const formattedSelectedDate = selectedDate.toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });

    const renderDays = () => {
        const dayCells = [];
        for (let i = 0; i < firstDayIndex; i++) {
            dayCells.push(<div key={`empty-${i}`} className="aspect-square"></div>);
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const active = isSelected(day);
            const today = isToday(day);

            dayCells.push(
                <button
                    key={`day-${day}`}
                    onClick={() => handleDateClick(day)}
                    className="aspect-square flex items-center justify-center relative group focus:outline-none w-full max-w-[2.75rem] max-h-[2.75rem]"
                >
                    {active && (
                        <motion.div
                            layoutId="activeDayGlow"
                            className="absolute inset-0.5 bg-purple-600 rounded-full shadow-[0_0_10px_rgba(147,51,234,0.5)] z-0"
                            transition={{ duration: 0.15, ease: "easeOut" }}
                        />
                    )}
                    <span className={`relative z-10 text-sm font-black transition-all duration-205 ${
                        active 
                            ? 'text-white scale-105' 
                            : today 
                                ? 'text-purple-500 font-black ring-1 ring-purple-500/30 rounded-full w-8 h-8 flex items-center justify-center' 
                                : theme === 'dark'
                                    ? 'text-gray-300 group-hover:text-purple-300'
                                    : 'text-gray-700 group-hover:text-purple-600'
                    }`}>
                        {language === 'bn' ? toBengaliNumber(day) : day}
                    </span>
                </button>
            );
        }
        return dayCells;
    };

    // SVG Circular Progress Ring math for Year Progress
    const radius = 22;
    const strokeWidth = 3.5;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (yearProgressPercent / 100) * circumference;

    // Real-time Month Progress & Life/Work Breakdown Calculation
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
            if (dateObj.getDay() === 5) { // Friday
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
            isPastMonth
        };
    }, [year, month]);

    return (
        <div className="max-w-md mx-auto px-0 pb-20 fade-in select-none min-h-[calc(100vh-env(safe-area-inset-top,0px)-5.5rem)] overflow-y-auto no-scrollbar flex flex-col justify-start items-center relative w-full space-y-3">
            
            {/* Unified premium calendar container wrapper */}
            <div className={`w-[calc(100%+2rem)] -mx-4 rounded-none p-4 border-y relative overflow-hidden flex flex-col justify-start items-center transition-colors duration-300 space-y-3 ${
                theme === 'dark' 
                    ? 'bg-gray-950 border-purple-500/10 shadow-[0_25px_60px_rgba(0,0,0,0.8)]' 
                    : 'bg-white border-purple-100 shadow-md shadow-purple-500/5'
            }`}>
                {/* Background soft purple mesh blur */}
                <div className="absolute -top-12 -left-12 w-48 h-48 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-teal-600/5 rounded-full blur-3xl pointer-events-none" />

                {/* 1. Header Row (Month & Year selectors) */}
                <div className="flex justify-between items-center z-10 w-full py-1">
                    <div className="flex space-x-1">
                        <button
                            onClick={handlePrevYear}
                            className={`p-1.5 rounded-lg border transition-all active:scale-90 ${
                                theme === 'dark'
                                    ? 'bg-gray-900 border-gray-800 text-gray-400 hover:text-purple-400 hover:border-purple-500/30'
                                    : 'bg-gray-50 border-gray-200 text-gray-600 hover:text-purple-600 hover:border-purple-300'
                            }`}
                            title={language === 'bn' ? 'পূর্ববর্তী বছর' : 'Previous Year'}
                        >
                            <ChevronsLeft size={14} />
                        </button>
                        <button
                            onClick={handlePrevMonth}
                            className={`p-1.5 rounded-lg border transition-all active:scale-90 ${
                                theme === 'dark'
                                    ? 'bg-gray-900 border-gray-800 text-gray-400 hover:text-purple-400 hover:border-purple-500/30'
                                    : 'bg-gray-50 border-gray-200 text-gray-600 hover:text-purple-600 hover:border-purple-300'
                            }`}
                            title={language === 'bn' ? 'পূর্ববর্তী মাস' : 'Previous Month'}
                        >
                            <ChevronLeft size={14} />
                        </button>
                    </div>
                    
                    <button
                        onClick={() => setShowPicker(true)}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-black tracking-widest uppercase transition-all active:scale-95 flex items-center space-x-1 ${
                            theme === 'dark'
                                ? 'bg-gray-900 border-gray-800 text-white hover:bg-gray-800 hover:border-purple-500/30'
                                : 'bg-gray-50 border-gray-200 text-black hover:bg-gray-100 hover:border-purple-300'
                        }`}
                        title={language === 'bn' ? 'মাস ও বছর সিলেক্ট করুন' : 'Select Month & Year'}
                    >
                        <span>{monthName} {language === 'bn' ? toBengaliNumber(year) : year}</span>
                        <span className="text-[10px] text-purple-500 ml-1">▼</span>
                    </button>

                    <div className="flex space-x-1">
                        <button
                            onClick={handleNextMonth}
                            className={`p-1.5 rounded-lg border transition-all active:scale-90 ${
                                theme === 'dark'
                                    ? 'bg-gray-900 border-gray-800 text-gray-400 hover:text-purple-400 hover:border-purple-500/30'
                                    : 'bg-gray-50 border-gray-200 text-gray-600 hover:text-purple-600 hover:border-purple-300'
                            }`}
                            title={language === 'bn' ? 'পরবর্তী মাস' : 'Next Month'}
                        >
                            <ChevronRight size={14} />
                        </button>
                        <button
                            onClick={handleNextYear}
                            className={`p-1.5 rounded-lg border transition-all active:scale-90 ${
                                theme === 'dark'
                                    ? 'bg-gray-900 border-gray-800 text-gray-400 hover:text-purple-400 hover:border-purple-500/30'
                                    : 'bg-gray-50 border-gray-200 text-gray-600 hover:text-purple-600 hover:border-purple-300'
                            }`}
                            title={language === 'bn' ? 'পরবর্তী বছর' : 'Next Year'}
                        >
                            <ChevronsRight size={14} />
                        </button>
                    </div>
                </div>

                {/* 2. Weekdays Header and Days Grid (Grouped together sequentially with fade transition) */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={`${year}-${month}`}
                        initial={{ opacity: 0.85, scale: 0.99 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0.85, scale: 0.99 }}
                        transition={{ duration: 0.12, ease: "easeOut" }}
                        className="flex flex-col justify-start items-center w-full"
                    >
                        {/* Weekdays Header */}
                        <div className="grid grid-cols-7 gap-0.5 text-center mb-1.5 w-full z-10">
                            {daysOfWeek.map((day) => (
                                <div key={day} className={`text-[10px] font-black tracking-wider ${theme === 'dark' ? 'text-gray-500' : 'text-gray-450'}`}>
                                    {day}
                                </div>
                            ))}
                        </div>

                        {/* Days Grid */}
                        <div className="grid grid-cols-7 gap-0.5 gap-y-0.5 z-10 justify-items-center w-full">
                            {renderDays()}
                        </div>
                    </motion.div>
                </AnimatePresence>

                {/* 3. Info Card (Sits immediately below the Days Grid) */}
                <div className={`w-full rounded-2xl p-3 mt-1 z-10 border transition-all duration-300 ${
                    theme === 'dark' 
                        ? 'bg-gray-900/50 border-purple-500/10 text-white' 
                        : 'bg-purple-50/40 border-purple-100 text-black'
                }`}>
                    <div className="flex items-center justify-between space-x-3.5 min-w-0">
                        {/* Left Side: Date Info Details */}
                        <div className="flex-1 min-w-0 space-y-1.5">
                            <div className="flex justify-between items-center border-b border-gray-900/10 dark:border-gray-800 pb-1">
                                <span className="text-[9px] font-bold text-purple-500/70 dark:text-purple-400/70 uppercase tracking-widest">
                                    {language === 'bn' ? 'তারিখ ও বার' : 'Date & Day'}
                                </span>
                                <span className={`text-xs font-black truncate max-w-[120px] ${theme === 'dark' ? 'text-white' : 'text-black'}`}>
                                    {dayNameStr}
                                </span>
                            </div>
                            <div className="text-base font-black text-purple-600 dark:text-purple-300 truncate">
                                {formattedSelectedDate}
                            </div>
                            <div className="grid grid-cols-2 gap-2 pt-1">
                                <div>
                                    <p className="text-[8px] text-gray-400 font-bold uppercase tracking-widest">
                                        {language === 'bn' ? 'বছরের দিন' : 'Day of Year'}
                                    </p>
                                    <p className={`text-xs font-black ${theme === 'dark' ? 'text-white' : 'text-black'}`}>
                                        {dayOfYearNum}{language === 'bn' ? 'তম' : ''}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-[8px] text-gray-400 font-bold uppercase tracking-widest">
                                        {language === 'bn' ? 'দিন বাকি' : 'Remaining'}
                                    </p>
                                    <p className="text-xs font-black text-teal-600 dark:text-teal-400">
                                        {daysRemainingNum} {language === 'bn' ? 'দিন' : 'Days'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Right Side: Percentage Progress Circle Integration */}
                        <div className="flex flex-col items-center justify-center shrink-0 border-l border-gray-900/10 dark:border-gray-800 pl-3">
                            <span className="text-[8px] text-gray-400 font-bold uppercase tracking-widest mb-1.5">
                                {language === 'bn' ? 'বছর পার' : 'Progress'}
                            </span>
                            <div className="relative flex items-center justify-center w-12 h-12 select-none">
                                <svg className="w-full h-full transform -rotate-90">
                                    <circle
                                        cx="24"
                                        cy="24"
                                        r={radius}
                                        className="stroke-gray-200 dark:stroke-gray-800 fill-none"
                                        strokeWidth={strokeWidth}
                                    />
                                    <circle
                                        cx="24"
                                        cy="24"
                                        r={radius}
                                        className="stroke-purple-600 dark:stroke-purple-400 fill-none"
                                        strokeWidth={strokeWidth}
                                        strokeDasharray={circumference}
                                        strokeDashoffset={strokeDashoffset}
                                        strokeLinecap="round"
                                    />
                                </svg>
                                <span className="absolute text-[10px] font-black text-purple-600 dark:text-purple-400">
                                    {yearProgressPercent}%
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 4. Month Progress & Dashboard Card */}
                <div className={`w-full rounded-3xl p-4 sm:p-5 z-10 border transition-all duration-300 relative group ${
                    theme === 'dark' 
                        ? 'bg-gradient-to-br from-purple-950/95 via-indigo-950/85 to-slate-950 border-purple-500/30 text-white shadow-2xl shadow-purple-950/40' 
                        : 'bg-gradient-to-br from-purple-600 via-indigo-600 to-purple-800 text-white shadow-xl shadow-purple-500/25 border-purple-400/30'
                }`}>
                    {/* Background Decorative Lighting */}
                    <div className="absolute -top-12 -right-12 w-44 h-44 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-12 -left-12 w-44 h-44 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
                    <Calendar className="absolute -right-6 -bottom-6 opacity-5 w-48 h-48 pointer-events-none rotate-12 transition-transform duration-700 group-hover:scale-105" />

                    <div className="relative z-10 space-y-4">
                        {/* Header: Month Name, Subtitle & Circular Progress */}
                        <div className="flex items-center justify-between gap-3">
                            <div className="space-y-1.5 min-w-0 flex-1 flex flex-col justify-center">
                                <div className={`inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider w-fit ${
                                    theme === 'dark' 
                                        ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' 
                                        : 'bg-white/20 text-white backdrop-blur-md'
                                }`}>
                                    <svg width="13" height="13" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                                        <circle cx="10" cy="10" r="8.5" fill="#FDE047" />
                                        <path d="M6.5 10.2L8.8 12.5L13.8 7.5" stroke="#065F46" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                    <span>{language === 'bn' ? 'চলতি মাসের অগ্রগতি' : 'Month Progress'}</span>
                                </div>
                                
                                <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-snug break-words">
                                    {monthName} {year}
                                </h3>

                                <p className={`text-[11px] sm:text-xs font-semibold leading-relaxed break-words ${
                                    theme === 'dark' ? 'text-purple-200/90' : 'text-purple-100'
                                }`}>
                                    {language === 'bn' 
                                        ? `মোট দিন: ${monthProgressData.totalDays} দিন | অতিক্রান্ত: ${monthProgressData.passedDays} দিন | বাকি: ${monthProgressData.remainingDays} দিন` 
                                        : `Total: ${monthProgressData.totalDays} Days | Passed: ${monthProgressData.passedDays} Days | Left: ${monthProgressData.remainingDays} Days`
                                    }
                                </p>
                            </div>

                            {/* Circular Progress Indicator (Always English Digits) */}
                            <div className="relative flex items-center justify-center w-[74px] h-[74px] shrink-0 select-none">
                                <svg className="w-full h-full transform -rotate-90">
                                    <circle
                                        cx="37"
                                        cy="37"
                                        r="30"
                                        className={theme === 'dark' ? 'stroke-purple-950/80 fill-none' : 'stroke-white/20 fill-none'}
                                        strokeWidth="6"
                                    />
                                    <circle
                                        cx="37"
                                        cy="37"
                                        r="30"
                                        className={theme === 'dark' ? 'stroke-purple-400 fill-none drop-shadow-[0_0_8px_rgba(192,132,252,0.4)]' : 'stroke-white fill-none'}
                                        strokeWidth="6"
                                        strokeDasharray={2 * Math.PI * 30}
                                        strokeDashoffset={(2 * Math.PI * 30) - (monthProgressData.percentage / 100) * (2 * Math.PI * 30)}
                                        strokeLinecap="round"
                                    />
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                                    <span className="text-sm sm:text-base font-black text-white leading-none">
                                        {monthProgressData.percentage}%
                                    </span>
                                    <span className={`text-[8px] font-bold mt-0.5 leading-none ${theme === 'dark' ? 'text-purple-300' : 'text-purple-100'}`}>
                                        {language === 'bn' ? 'সমাপ্ত' : 'Passed'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Detailed Statistics Grid (4-Grid / 2-Columns) - Always Pure English Digits */}
                        <div className="grid grid-cols-2 gap-2.5 pt-1 overflow-visible" style={{ overflow: 'visible' }}>
                            {/* 1. Days Remaining */}
                            <div 
                                className={`p-3.5 sm:px-4 sm:py-3.5 rounded-2xl border transition-all flex flex-col justify-between overflow-visible ${
                                    theme === 'dark'
                                        ? 'bg-purple-900/30 border-purple-500/25 hover:bg-purple-900/40'
                                        : 'bg-white/20 border-white/25 hover:bg-white/25'
                                } backdrop-blur-md`}
                                style={{ height: 'auto', minHeight: 'fit-content', overflow: 'visible' }}
                            >
                                <div className="overflow-visible" style={{ overflow: 'visible' }}>
                                    <div className="flex items-center space-x-1.5 mb-1.5 overflow-visible">
                                        <div className="p-1 rounded-lg bg-teal-400/20 text-teal-300 shrink-0">
                                            <Clock size={13} />
                                        </div>
                                        <span 
                                            className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-teal-200/90"
                                            style={{ display: 'inline-block', lineHeight: 1.8, paddingTop: '2px', paddingBottom: '4px', overflow: 'visible' }}
                                        >
                                            {language === 'bn' ? 'অবশিষ্ট দিন' : 'Days Left'}
                                        </span>
                                    </div>
                                    <div 
                                        className="text-xs sm:text-sm font-black text-white break-words flex items-center overflow-visible"
                                        style={{ display: 'inline-block', lineHeight: 1.8, paddingTop: '3px', paddingBottom: '5px', overflow: 'visible' }}
                                    >
                                        {language === 'bn' 
                                            ? `${monthProgressData.remainingDays} দিন বাকি` 
                                            : `${monthProgressData.remainingDays} Days Left`
                                        }
                                    </div>
                                </div>
                                <div 
                                    className="text-[10px] sm:text-[11px] font-medium text-teal-100/90 break-words pt-1.5 mt-1 border-t border-white/10 flex items-center overflow-visible"
                                    style={{ display: 'inline-block', lineHeight: 1.8, paddingTop: '4px', paddingBottom: '4px', overflow: 'visible' }}
                                >
                                    {language === 'bn' 
                                        ? `অতিক্রান্ত: ${monthProgressData.passedDays} দিন` 
                                        : `Passed: ${monthProgressData.passedDays} days`
                                    }
                                </div>
                            </div>

                            {/* 2. Month Passed % */}
                            <div 
                                className={`p-3.5 sm:px-4 sm:py-3.5 rounded-2xl border transition-all flex flex-col justify-between overflow-visible ${
                                    theme === 'dark'
                                        ? 'bg-purple-900/30 border-purple-500/25 hover:bg-purple-900/40'
                                        : 'bg-white/20 border-white/25 hover:bg-white/25'
                                } backdrop-blur-md`}
                                style={{ height: 'auto', minHeight: 'fit-content', overflow: 'visible' }}
                            >
                                <div className="overflow-visible" style={{ overflow: 'visible' }}>
                                    <div className="flex items-center space-x-1.5 mb-1.5 overflow-visible">
                                        <div className="p-1 rounded-lg bg-amber-400/20 text-amber-300 shrink-0">
                                            <TrendingUp size={13} />
                                        </div>
                                        <span 
                                            className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-amber-200/90"
                                            style={{ display: 'inline-block', lineHeight: 1.8, paddingTop: '2px', paddingBottom: '4px', overflow: 'visible' }}
                                        >
                                            {language === 'bn' ? 'অগ্রগতি শতাংশ' : 'Month Progress'}
                                        </span>
                                    </div>
                                    <div 
                                        className="text-xs sm:text-sm font-black text-white break-words flex items-center overflow-visible"
                                        style={{ display: 'inline-block', lineHeight: 1.8, paddingTop: '3px', paddingBottom: '5px', overflow: 'visible' }}
                                    >
                                        {language === 'bn' 
                                            ? `${monthProgressData.percentage}% সমাপ্ত` 
                                            : `${monthProgressData.percentage}% Done`
                                        }
                                    </div>
                                </div>
                                <div 
                                    className="text-[10px] sm:text-[11px] font-medium text-amber-100/90 break-words pt-1.5 mt-1 border-t border-white/10 flex items-center overflow-visible"
                                    style={{ display: 'inline-block', lineHeight: 1.8, paddingTop: '4px', paddingBottom: '4px', overflow: 'visible' }}
                                >
                                    {language === 'bn' 
                                        ? `${100 - monthProgressData.percentage}% বাকি রয়েছে` 
                                        : `${100 - monthProgressData.percentage}% remaining`
                                    }
                                </div>
                            </div>

                            {/* 3. Fridays / Holidays */}
                            <div 
                                className={`p-3.5 sm:px-4 sm:py-3.5 rounded-2xl border transition-all flex flex-col justify-between overflow-visible ${
                                    theme === 'dark'
                                        ? 'bg-purple-900/30 border-purple-500/25 hover:bg-purple-900/40'
                                        : 'bg-white/20 border-white/25 hover:bg-white/25'
                                } backdrop-blur-md`}
                                style={{ height: 'auto', minHeight: 'fit-content', overflow: 'visible' }}
                            >
                                <div className="overflow-visible" style={{ overflow: 'visible' }}>
                                    <div className="flex items-center space-x-1.5 mb-1.5 overflow-visible">
                                        <div className="p-1 rounded-lg bg-rose-400/20 text-rose-300 shrink-0">
                                            <Coffee size={13} />
                                        </div>
                                        <span 
                                            className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-rose-200/90"
                                            style={{ display: 'inline-block', lineHeight: 1.8, paddingTop: '2px', paddingBottom: '4px', overflow: 'visible' }}
                                        >
                                            {language === 'bn' ? 'সাপ্তাহিক ছুটি' : 'Weekly Holidays'}
                                        </span>
                                    </div>
                                    <div 
                                        className="text-xs sm:text-sm font-black text-white break-words flex items-center overflow-visible"
                                        style={{ display: 'inline-block', lineHeight: 1.8, paddingTop: '3px', paddingBottom: '5px', overflow: 'visible' }}
                                    >
                                        {language === 'bn' 
                                            ? `মোট ${monthProgressData.totalFridays}টি শুক্রবার` 
                                            : `Total ${monthProgressData.totalFridays} Fridays`
                                        }
                                    </div>
                                </div>
                                <div 
                                    className="text-[10px] sm:text-[11px] font-medium text-rose-100/90 break-words pt-1.5 mt-1 border-t border-white/10 flex items-center overflow-visible"
                                    style={{ display: 'inline-block', lineHeight: 1.8, paddingTop: '4px', paddingBottom: '4px', overflow: 'visible' }}
                                >
                                    {language === 'bn' 
                                        ? `${monthProgressData.fridaysPassed}টি পার (${monthProgressData.fridaysRemaining}টি বাকি)` 
                                        : `${monthProgressData.fridaysPassed} passed (${monthProgressData.fridaysRemaining} left)`
                                    }
                                </div>
                            </div>

                            {/* 4. Working Days */}
                            <div 
                                className={`p-3.5 sm:px-4 sm:py-3.5 rounded-2xl border transition-all flex flex-col justify-between overflow-visible ${
                                    theme === 'dark'
                                        ? 'bg-purple-900/30 border-purple-500/25 hover:bg-purple-900/40'
                                        : 'bg-white/20 border-white/25 hover:bg-white/25'
                                } backdrop-blur-md`}
                                style={{ height: 'auto', minHeight: 'fit-content', overflow: 'visible' }}
                            >
                                <div className="overflow-visible" style={{ overflow: 'visible' }}>
                                    <div className="flex items-center space-x-1.5 mb-1.5 overflow-visible">
                                        <div className="p-1 rounded-lg bg-indigo-400/20 text-indigo-300 shrink-0">
                                            <Briefcase size={13} />
                                        </div>
                                        <span 
                                            className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-indigo-200/90"
                                            style={{ display: 'inline-block', lineHeight: 1.8, paddingTop: '2px', paddingBottom: '4px', overflow: 'visible' }}
                                        >
                                            {language === 'bn' ? 'মোট কর্মদিবস' : 'Working Days'}
                                        </span>
                                    </div>
                                    <div 
                                        className="text-xs sm:text-sm font-black text-white break-words flex items-center overflow-visible"
                                        style={{ display: 'inline-block', lineHeight: 1.8, paddingTop: '3px', paddingBottom: '5px', overflow: 'visible' }}
                                    >
                                        {language === 'bn' 
                                            ? `ওয়ার্কিং ডে: ${monthProgressData.totalWorkingDays} দিন` 
                                            : `Work: ${monthProgressData.totalWorkingDays} Days`
                                        }
                                    </div>
                                </div>
                                <div 
                                    className="text-[10px] sm:text-[11px] font-medium text-indigo-100/90 break-words pt-1.5 mt-1 border-t border-white/10 flex items-center overflow-visible"
                                    style={{ display: 'inline-block', lineHeight: 1.8, paddingTop: '4px', paddingBottom: '4px', overflow: 'visible' }}
                                >
                                    {language === 'bn' 
                                        ? `${monthProgressData.workingDaysPassed} দিন অতিবাহিত` 
                                        : `${monthProgressData.workingDaysPassed} days completed`
                                    }
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Clickable Month-Year Picker Dialog (React Portal -> document.body, z-[9999]) */}
            {typeof document !== 'undefined' && createPortal(
                <AnimatePresence>
                    {showPicker && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            onClick={() => setShowPicker(false)}
                            className="fixed inset-0 w-screen h-screen h-[100dvh] bg-black/70 backdrop-blur-xs z-[9999] flex items-center justify-center p-4 font-siliguri"
                        >
                            <motion.div
                                initial={{ scale: 0.93, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.93, opacity: 0 }}
                                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                                onClick={(e) => e.stopPropagation()}
                                className="bg-gray-950 border border-purple-500/20 rounded-[2.5rem] p-6 w-full max-w-sm flex flex-col max-h-[82dvh] text-white shadow-2xl"
                            >
                            <div className="flex justify-between items-center mb-4 pb-2 border-b border-gray-900">
                                <h3 className="text-sm font-black text-purple-400 uppercase tracking-wider">
                                    {language === 'bn' ? 'মাস ও বছর নির্বাচন করুন' : 'Select Month & Year'}
                                </h3>
                                <button 
                                    onClick={() => setShowPicker(false)} 
                                    className="text-gray-400 hover:text-white p-1 rounded-full hover:bg-gray-900 transition-colors"
                                >
                                    <CloseIcon size={20} />
                                </button>
                            </div>
                            
                            {/* Months Grid */}
                            <div className="mb-4">
                                <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest block mb-2">
                                    {language === 'bn' ? 'মাস' : 'Month'}
                                </span>
                                <div className="grid grid-cols-4 gap-1.5">
                                    {monthNamesEn.map((mName, idx) => {
                                        const isSelMonth = month === idx;
                                        return (
                                            <button
                                                key={mName}
                                                onClick={() => {
                                                    setCurrentDate(new Date(year, idx, 1));
                                                }}
                                                className={`py-1.5 rounded-xl text-xs font-bold transition-all ${
                                                    isSelMonth 
                                                        ? 'bg-purple-600 text-white shadow-[0_0_10px_rgba(147,51,234,0.4)]' 
                                                        : 'bg-gray-900 hover:bg-gray-800 text-gray-300 border border-gray-800/40'
                                                }`}
                                            >
                                                {language === 'bn' ? monthNamesBn[idx].slice(0, 3) : mName.slice(0, 3)}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Scrollable Years Grid */}
                            <div className="flex-1 overflow-y-auto pr-1 mb-4 scrollbar-thin">
                                <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest block mb-2">
                                    {language === 'bn' ? 'বছর' : 'Year'}
                                </span>
                                <div className="grid grid-cols-3 gap-1.5">
                                    {Array.from({ length: 111 }, (_, i) => 1950 + i).map((yNum) => {
                                        const isSelYear = year === yNum;
                                        return (
                                            <button
                                                key={yNum}
                                                onClick={() => {
                                                    setCurrentDate(new Date(yNum, month, 1));
                                                }}
                                                className={`py-1.5 rounded-xl text-xs font-bold transition-all ${
                                                    isSelYear 
                                                        ? 'bg-purple-600 text-white shadow-[0_0_10px_rgba(147,51,234,0.4)]' 
                                                        : 'bg-gray-900 hover:bg-gray-800 text-gray-300 border border-gray-800/40'
                                                }`}
                                            >
                                                {language === 'bn' ? toBengaliNumber(yNum) : yNum}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <button
                                onClick={() => setShowPicker(false)}
                                className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-2xl shadow-[0_0_15px_rgba(147,51,234,0.5)] transition-all active:scale-95 text-sm"
                            >
                                {language === 'bn' ? 'ঠিক আছে' : 'Apply'}
                            </button>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>,
                document.body
            )}
        </div>
    );
};

export default CustomCalendar;
