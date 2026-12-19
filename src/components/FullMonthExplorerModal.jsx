import React, { useState, useEffect, useMemo, useRef, memo } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, X as CloseIcon, RotateCcw, Check } from 'lucide-react';
import { toBengaliNumber } from '../utils/bengaliUtils';
import { ColorfulWallCalendarIcon } from './CalendarIcons';

const CALENDAR_BN_FONT = "'CleanBengaliDigits', 'AlinurTatsamaNoDigits', 'Hind Siliguri', 'Noto Sans Bengali', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

const MONTH_NAMES_BN = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
const MONTH_NAMES_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS_BN_SUN = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];
const WEEKDAYS_EN_SUN = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const DAY_FULL_BN = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
const DAY_FULL_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const YEARS_RANGE = Array.from({ length: 150 }, (_, i) => 1950 + i); // 1950–2099

const isSameDay = (a, b) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

const getDayDiffFromToday = (targetDate) => {
    const now = new Date();
    const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const targetUtc = Date.UTC(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
    return Math.round((targetUtc - todayUtc) / 86400000);
};

const FullMonthExplorerModal = memo(({ isOpen, initialDate, language = 'bn', theme = 'light', onClose, onConfirmDate }) => {
    const [viewYear, setViewYear] = useState(() => initialDate.getFullYear());
    const [viewMonth, setViewMonth] = useState(() => initialDate.getMonth());
    const [pickedDate, setPickedDate] = useState(() => new Date(initialDate));
    const [subPicker, setSubPicker] = useState(null); // null | 'month' | 'year'
    const activeYearBtnRef = useRef(null);

    // Sync state when modal opens
    useEffect(() => {
        if (isOpen) {
            const d = new Date(initialDate);
            setViewYear(d.getFullYear());
            setViewMonth(d.getMonth());
            setPickedDate(d);
            setSubPicker(null);
        }
    }, [isOpen, initialDate]);

    // Scroll active year into view when Year selector opens
    useEffect(() => {
        if (subPicker === 'year' && activeYearBtnRef.current) {
            activeYearBtnRef.current.scrollIntoView({ block: 'center', behavior: 'instant' });
        }
    }, [subPicker]);

    // Lock background body scroll while open
    useEffect(() => {
        if (!isOpen) return;
        const prevBody = document.body.style.overflow;
        const prevHtml = document.documentElement.style.overflow;
        document.body.style.overflow = 'hidden';
        document.documentElement.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = prevBody;
            document.documentElement.style.overflow = prevHtml;
        };
    }, [isOpen]);

    const today = useMemo(() => new Date(), [isOpen]);

    const calendarCells = useMemo(() => {
        const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay(); // 0=Sun .. 6=Sat
        const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
        const cells = [];
        for (let i = 0; i < firstDayOfWeek; i++) {
            cells.push({ type: 'empty', key: `e-${i}` });
        }
        for (let day = 1; day <= totalDays; day++) {
            const dateObj = new Date(viewYear, viewMonth, day);
            const dow = dateObj.getDay();
            cells.push({
                type: 'day',
                key: `d-${viewYear}-${viewMonth}-${day}`,
                day,
                dateObj,
                isWeekend: dow === 5 || dow === 6, // Friday or Saturday
                isFriday: dow === 5,
                isToday: isSameDay(dateObj, today),
                isSelected: isSameDay(dateObj, pickedDate),
            });
        }
        return cells;
    }, [viewYear, viewMonth, today, pickedDate]);

    const pickedSummary = useMemo(() => {
        const d = pickedDate;
        const dayName = language === 'bn' ? DAY_FULL_BN[d.getDay()] : DAY_FULL_EN[d.getDay()];
        const mName = language === 'bn' ? MONTH_NAMES_BN[d.getMonth()] : MONTH_NAMES_EN[d.getMonth()];
        const dayNum = language === 'bn' ? toBengaliNumber(d.getDate()) : d.getDate();
        const yrNum = language === 'bn' ? toBengaliNumber(d.getFullYear()) : d.getFullYear();
        const fullTitle = language === 'bn'
            ? `${dayName}, ${dayNum} ${mName} ${yrNum}`
            : `${dayName}, ${mName} ${dayNum}, ${yrNum}`;

        const diff = getDayDiffFromToday(d);
        let relativeText = '';
        if (diff === 0) {
            relativeText = language === 'bn' ? 'আজকের তারিখ' : 'Today';
        } else if (diff > 0) {
            relativeText = language === 'bn'
                ? `আজ থেকে ${toBengaliNumber(diff)} দিন পর`
                : `${diff} day${diff > 1 ? 's' : ''} from today`;
        } else {
            const absDiff = Math.abs(diff);
            relativeText = language === 'bn'
                ? `আজ থেকে ${toBengaliNumber(absDiff)} দিন আগে`
                : `${absDiff} day${absDiff > 1 ? 's' : ''} ago`;
        }
        return { fullTitle, relativeText, isToday: diff === 0 };
    }, [pickedDate, language]);

    const handlePrevMonth = () => {
        const prev = new Date(viewYear, viewMonth - 1, 1);
        setViewYear(prev.getFullYear());
        setViewMonth(prev.getMonth());
    };

    const handleNextMonth = () => {
        const next = new Date(viewYear, viewMonth + 1, 1);
        setViewYear(next.getFullYear());
        setViewMonth(next.getMonth());
    };

    const handleJumpToday = () => {
        const now = new Date();
        setViewYear(now.getFullYear());
        setViewMonth(now.getMonth());
        setPickedDate(now);
        setSubPicker(null);
    };

    const handleApply = () => {
        onConfirmDate(pickedDate);
        onClose();
    };

    if (typeof document === 'undefined') return null;

    const isDark = theme === 'dark';
    const weekdays = language === 'bn' ? WEEKDAYS_BN_SUN : WEEKDAYS_EN_SUN;
    const monthLabel = language === 'bn' ? MONTH_NAMES_BN[viewMonth] : MONTH_NAMES_EN[viewMonth];
    const yearLabel = language === 'bn' ? toBengaliNumber(viewYear) : viewYear;

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    onClick={onClose}
                    style={{ fontFamily: CALENDAR_BN_FONT }}
                    className="calendar-page-font fixed inset-0 w-screen h-screen h-[100dvh] z-[9999] bg-black/65 backdrop-blur-xs flex items-center justify-center p-3.5 select-none"
                >
                    <motion.div
                        initial={{ scale: 0.92, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.92, opacity: 0 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        onClick={(e) => e.stopPropagation()}
                        className={`w-full max-w-[390px] max-h-[90dvh] rounded-[28px] shadow-2xl border flex flex-col overflow-hidden ${
                            isDark
                                ? 'bg-gray-950 border-indigo-500/25 text-white'
                                : 'bg-white border-indigo-100 text-gray-900'
                        }`}
                    >
                        {/* Top Vibrant Header */}
                        <div className="px-4 py-3.5 bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 text-white flex items-center justify-between gap-2 shrink-0">
                            <div className="flex items-center space-x-2.5 min-w-0">
                                <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                                    <ColorfulWallCalendarIcon size={24} />
                                </div>
                                <div className="min-w-0">
                                    <h3 className="text-sm sm:text-base font-black leading-[1.45] truncate">
                                        {language === 'bn' ? 'পূর্ণাঙ্গ ক্যালেন্ডার এক্সপ্লোরার' : 'Full-Month Calendar'}
                                    </h3>
                                    <p className="text-[11px] font-medium text-indigo-100 leading-[1.4] truncate">
                                        {language === 'bn' ? 'যেকোনো সাল, মাস ও তারিখ দেখুন' : 'Explore any past or future date'}
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={onClose}
                                style={{ touchAction: 'manipulation' }}
                                className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 active:scale-90 flex items-center justify-center transition-transform cursor-pointer shrink-0"
                                aria-label="Close"
                            >
                                <CloseIcon size={18} />
                            </button>
                        </div>

                        {/* Month & Year Controls Bar */}
                        <div className={`px-3.5 py-2.5 border-b flex items-center justify-between gap-2 shrink-0 ${
                            isDark ? 'bg-gray-900/70 border-gray-800' : 'bg-indigo-50/50 border-indigo-100'
                        }`}>
                            <button
                                type="button"
                                onClick={handlePrevMonth}
                                style={{ touchAction: 'manipulation' }}
                                className={`w-9 h-9 rounded-xl border flex items-center justify-center active:scale-90 transition-transform cursor-pointer shrink-0 ${
                                    isDark
                                        ? 'bg-gray-900 border-gray-700 text-gray-200 hover:border-indigo-400'
                                        : 'bg-white border-indigo-200 text-indigo-700 hover:bg-indigo-50'
                                }`}
                                aria-label="Previous Month"
                            >
                                <ChevronLeft size={18} />
                            </button>

                            <div className="flex items-center gap-1.5 flex-1 justify-center">
                                <button
                                    type="button"
                                    onClick={() => setSubPicker((p) => (p === 'month' ? null : 'month'))}
                                    style={{ touchAction: 'manipulation' }}
                                    className={`px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1 leading-[1.5] overflow-visible transition-all cursor-pointer active:scale-95 ${
                                        subPicker === 'month'
                                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                                            : isDark
                                                ? 'bg-gray-900 border-gray-700 text-white hover:border-indigo-400'
                                                : 'bg-white border-indigo-200 text-indigo-950 hover:border-indigo-400'
                                    }`}
                                >
                                    <span>{monthLabel}</span>
                                    <span className="text-[10px] opacity-80">▾</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setSubPicker((p) => (p === 'year' ? null : 'year'))}
                                    style={{ touchAction: 'manipulation' }}
                                    className={`px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1 leading-[1.5] overflow-visible transition-all cursor-pointer active:scale-95 ${
                                        subPicker === 'year'
                                            ? 'bg-violet-600 text-white border-violet-600 shadow-sm'
                                            : isDark
                                                ? 'bg-gray-900 border-gray-700 text-white hover:border-violet-400'
                                                : 'bg-white border-violet-200 text-violet-950 hover:border-violet-400'
                                    }`}
                                >
                                    <span>{yearLabel}</span>
                                    <span className="text-[10px] opacity-80">▾</span>
                                </button>
                            </div>

                            <button
                                type="button"
                                onClick={handleNextMonth}
                                style={{ touchAction: 'manipulation' }}
                                className={`w-9 h-9 rounded-xl border flex items-center justify-center active:scale-90 transition-transform cursor-pointer shrink-0 ${
                                    isDark
                                        ? 'bg-gray-900 border-gray-700 text-gray-200 hover:border-indigo-400'
                                        : 'bg-white border-indigo-200 text-indigo-700 hover:bg-indigo-50'
                                }`}
                                aria-label="Next Month"
                            >
                                <ChevronRight size={18} />
                            </button>
                        </div>

                        {/* Body: Either Month Picker, Year Picker, or Full Month Grid */}
                        <div className="p-3.5 overflow-y-auto overscroll-contain flex-1 no-scrollbar">
                            {subPicker === 'month' && (
                                <div className="grid grid-cols-3 gap-2 py-1">
                                    {MONTH_NAMES_BN.map((bnName, idx) => {
                                        const isActive = idx === viewMonth;
                                        return (
                                            <button
                                                key={bnName}
                                                type="button"
                                                onClick={() => {
                                                    setViewMonth(idx);
                                                    setSubPicker(null);
                                                }}
                                                style={{ touchAction: 'manipulation' }}
                                                className={`py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold leading-[1.5] overflow-visible inline-flex items-center justify-center border transition-all cursor-pointer active:scale-95 ${
                                                    isActive
                                                        ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white border-indigo-600 shadow-md'
                                                        : isDark
                                                            ? 'bg-gray-900 text-gray-200 border-gray-800 hover:border-indigo-500/40'
                                                            : 'bg-gray-50 text-gray-800 border-gray-200 hover:border-indigo-300'
                                                }`}
                                            >
                                                {language === 'bn' ? bnName : MONTH_NAMES_EN[idx].slice(0, 3)}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}

                            {subPicker === 'year' && (
                                <div className="grid grid-cols-4 gap-1.5 max-h-[250px] overflow-y-auto pr-0.5 no-scrollbar">
                                    {YEARS_RANGE.map((yNum) => {
                                        const isActive = yNum === viewYear;
                                        return (
                                            <button
                                                key={yNum}
                                                ref={isActive ? activeYearBtnRef : null}
                                                type="button"
                                                onClick={() => {
                                                    setViewYear(yNum);
                                                    setSubPicker(null);
                                                }}
                                                style={{ touchAction: 'manipulation' }}
                                                className={`py-2 px-1.5 rounded-xl text-xs font-bold leading-[1.5] overflow-visible inline-flex items-center justify-center border transition-all cursor-pointer active:scale-95 ${
                                                    isActive
                                                        ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white border-violet-600 shadow-md'
                                                        : isDark
                                                            ? 'bg-gray-900 text-gray-300 border-gray-800 hover:border-violet-500/40'
                                                            : 'bg-gray-50 text-gray-800 border-gray-200 hover:border-violet-300'
                                                }`}
                                            >
                                                {language === 'bn' ? toBengaliNumber(yNum) : yNum}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}

                            {subPicker === null && (
                                <div className="space-y-2">
                                    {/* 7-Day Weekday Header (Sun -> Sat) */}
                                    <div className="grid grid-cols-7 gap-1 text-center">
                                        {weekdays.map((dayLabel, idx) => {
                                            const isWknd = idx === 5 || idx === 6;
                                            return (
                                                <div
                                                    key={dayLabel}
                                                    className={`text-[11px] font-bold py-1 leading-[1.4] overflow-visible ${
                                                        isWknd
                                                            ? 'text-rose-500 dark:text-rose-400'
                                                            : isDark
                                                                ? 'text-gray-400'
                                                                : 'text-gray-500'
                                                    }`}
                                                >
                                                    {dayLabel}
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Full Month Grid (1..28/29/30/31) */}
                                    <div className="grid grid-cols-7 gap-1 justify-items-center">
                                        {calendarCells.map((cell) => {
                                            if (cell.type === 'empty') {
                                                return <div key={cell.key} className="w-10 h-10" />;
                                            }
                                            return (
                                                <button
                                                    key={cell.key}
                                                    type="button"
                                                    onClick={() => setPickedDate(cell.dateObj)}
                                                    style={{ touchAction: 'manipulation' }}
                                                    className={`relative w-10 h-10 rounded-full text-[13.5px] font-bold leading-[1.5] overflow-visible inline-flex items-center justify-center transition-all cursor-pointer active:scale-90 ${
                                                        cell.isSelected
                                                            ? 'bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-600 text-white shadow-md shadow-indigo-500/40 scale-105'
                                                            : cell.isToday
                                                                ? isDark
                                                                    ? 'bg-emerald-500/20 text-emerald-300 ring-2 ring-emerald-400/80'
                                                                    : 'bg-emerald-50 text-emerald-700 ring-2 ring-emerald-500'
                                                                : cell.isWeekend
                                                                    ? isDark
                                                                        ? 'bg-rose-500/10 text-rose-300 hover:bg-rose-500/20'
                                                                        : 'bg-rose-50/90 text-rose-600 hover:bg-rose-100'
                                                                    : isDark
                                                                        ? 'text-gray-200 hover:bg-gray-800'
                                                                        : 'text-gray-800 hover:bg-indigo-50'
                                                    }`}
                                                >
                                                    <span>{language === 'bn' ? toBengaliNumber(cell.day) : cell.day}</span>
                                                    {cell.isToday && !cell.isSelected && (
                                                        <span className="absolute -bottom-0.5 w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Selected Date Detailed Summary Bar + Action Buttons */}
                        <div className={`px-4 py-3.5 border-t space-y-3 shrink-0 ${
                            isDark ? 'bg-gray-900/85 border-gray-800' : 'bg-gradient-to-b from-indigo-50/70 to-white border-indigo-100'
                        }`}>
                            <div className={`px-3.5 py-2.5 rounded-2xl border flex items-center justify-between gap-2 ${
                                isDark
                                    ? 'bg-indigo-950/50 border-indigo-500/30'
                                    : 'bg-white border-indigo-200/80 shadow-xs'
                            }`}>
                                <div className="min-w-0">
                                    <p className={`text-sm font-black leading-[1.5] truncate overflow-visible ${
                                        isDark ? 'text-indigo-200' : 'text-indigo-950'
                                    }`}>
                                        {pickedSummary.fullTitle}
                                    </p>
                                    <p className={`text-xs font-semibold leading-[1.45] overflow-visible ${
                                        pickedSummary.isToday
                                            ? 'text-emerald-600 dark:text-emerald-400'
                                            : isDark
                                                ? 'text-gray-400'
                                                : 'text-gray-600'
                                    }`}>
                                        {pickedSummary.relativeText}
                                    </p>
                                </div>
                                {pickedSummary.isToday && (
                                    <span className="px-2.5 py-1 rounded-full bg-emerald-500 text-white text-[10.5px] font-bold shrink-0 leading-[1.3]">
                                        {language === 'bn' ? 'আজ' : 'Today'}
                                    </span>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-2.5">
                                <button
                                    type="button"
                                    onClick={handleJumpToday}
                                    style={{ touchAction: 'manipulation' }}
                                    className={`py-2.5 px-3 rounded-2xl text-xs sm:text-sm font-bold leading-[1.5] overflow-visible inline-flex items-center justify-center gap-1.5 border transition-transform active:scale-95 cursor-pointer ${
                                        isDark
                                            ? 'bg-gray-800 border-gray-700 text-gray-200 hover:bg-gray-700'
                                            : 'bg-gray-100 border-gray-200 text-gray-800 hover:bg-gray-200'
                                    }`}
                                >
                                    <RotateCcw size={14} />
                                    <span>{language === 'bn' ? 'আজকের তারিখ' : 'Today'}</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={handleApply}
                                    style={{ touchAction: 'manipulation' }}
                                    className="py-2.5 px-3 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs sm:text-sm font-bold leading-[1.5] overflow-visible inline-flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/30 transition-transform active:scale-95 cursor-pointer"
                                >
                                    <Check size={15} />
                                    <span>{language === 'bn' ? 'এই তারিখ দেখুন' : 'View Date'}</span>
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>,
        document.body
    );
});

export default FullMonthExplorerModal;
