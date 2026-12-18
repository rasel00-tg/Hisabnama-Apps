import React, { useEffect, useRef, useMemo, memo } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { toBengaliNumber } from '../utils/bengaliUtils';

const MONTH_NAMES_BN = [
    'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
    'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
];

const MONTH_NAMES_EN = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

const ITEM_HEIGHT = 44;
const VISIBLE_ITEMS = 5;
const WHEEL_HEIGHT = ITEM_HEIGHT * VISIBLE_ITEMS; // 220px
const SPACER_HEIGHT = ITEM_HEIGHT * 2; // 88px

const getDaysInMonth = (year, month) => new Date(year, month, 0).getDate();

const WheelColumn = memo(({ items, selectedValue, onSelect, formatLabel, ariaLabel }) => {
    const scrollRef = useRef(null);
    const rafRef = useRef(null);
    const isSyncingRef = useRef(false);

    const selectedIndex = useMemo(() => {
        const idx = items.indexOf(selectedValue);
        return idx >= 0 ? idx : 0;
    }, [items, selectedValue]);

    // Sync scroll position when selectedValue changes externally (e.g., on open or month/year clamp)
    useEffect(() => {
        const el = scrollRef.current;
        if (!el) return;
        const targetTop = selectedIndex * ITEM_HEIGHT;
        if (Math.abs(el.scrollTop - targetTop) > 2) {
            isSyncingRef.current = true;
            el.scrollTop = targetTop;
            const releaseId = requestAnimationFrame(() => {
                isSyncingRef.current = false;
            });
            return () => cancelAnimationFrame(releaseId);
        }
    }, [selectedIndex, items.length]);

    const handleScroll = () => {
        if (isSyncingRef.current) return;
        if (rafRef.current !== null) return;

        rafRef.current = requestAnimationFrame(() => {
            rafRef.current = null;
            const el = scrollRef.current;
            if (!el) return;
            const rawIdx = Math.round(el.scrollTop / ITEM_HEIGHT);
            const clampedIdx = Math.min(items.length - 1, Math.max(0, rawIdx));
            const nextVal = items[clampedIdx];
            if (nextVal !== undefined && nextVal !== selectedValue) {
                onSelect(nextVal);
            }
        });
    };

    useEffect(() => {
        return () => {
            if (rafRef.current !== null) {
                cancelAnimationFrame(rafRef.current);
            }
        };
    }, []);

    const handleItemTap = (idx, value) => {
        const el = scrollRef.current;
        if (el) {
            el.scrollTo({
                top: idx * ITEM_HEIGHT,
                behavior: 'smooth',
            });
        }
        if (value !== selectedValue) {
            onSelect(value);
        }
    };

    return (
        <div
            ref={scrollRef}
            onScroll={handleScroll}
            role="listbox"
            aria-label={ariaLabel}
            style={{
                height: `${WHEEL_HEIGHT}px`,
                scrollSnapType: 'y mandatory',
                WebkitOverflowScrolling: 'touch',
                overscrollBehavior: 'contain',
                touchAction: 'pan-y',
            }}
            className="overflow-y-auto no-scrollbar relative z-10 select-none"
        >
            <div style={{ height: `${SPACER_HEIGHT}px` }} aria-hidden="true" />
            {items.map((val, idx) => {
                const isSelected = val === selectedValue;
                return (
                    <button
                        key={val}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => handleItemTap(idx, val)}
                        style={{
                            height: `${ITEM_HEIGHT}px`,
                            scrollSnapAlign: 'center',
                            touchAction: 'manipulation',
                            WebkitTapHighlightColor: 'transparent',
                        }}
                        className={`w-full flex items-center justify-center cursor-pointer transition-all duration-150 focus:outline-none px-1 ${
                            isSelected
                                ? 'text-emerald-800 dark:text-emerald-200 font-black text-[17px] sm:text-lg scale-105'
                                : 'text-gray-400 dark:text-gray-500 font-semibold text-sm sm:text-[15px] hover:text-gray-600 dark:hover:text-gray-300'
                        }`}
                    >
                        <span className="truncate leading-none">{formatLabel(val)}</span>
                    </button>
                );
            })}
            <div style={{ height: `${SPACER_HEIGHT}px` }} aria-hidden="true" />
        </div>
    );
});

const SmoothWheelDatePicker = ({
    isOpen,
    field,
    year,
    month,
    day,
    language = 'bn',
    onChange,
    onCancel,
    onConfirm,
}) => {
    const currentYear = useMemo(() => new Date().getFullYear(), []);

    const yearsList = useMemo(() => {
        const list = [];
        for (let y = 1920; y <= currentYear; y++) {
            list.push(y);
        }
        return list;
    }, [currentYear]);

    const monthsList = useMemo(() => Array.from({ length: 12 }, (_, i) => i + 1), []);

    const maxDays = useMemo(() => getDaysInMonth(year, month), [year, month]);
    const clampedDay = Math.min(day, maxDays);

    const daysList = useMemo(
        () => Array.from({ length: maxDays }, (_, i) => i + 1),
        [maxDays]
    );

    // Auto-clamp day when month or year changes (e.g. Feb 28/29, Apr 30)
    useEffect(() => {
        if (day > maxDays) {
            onChange({ year, month, day: maxDays });
        }
    }, [day, maxDays, year, month, onChange]);

    // Lock background scroll while bottom sheet is open
    useEffect(() => {
        if (!isOpen) return;
        const prevBodyOverflow = document.body.style.overflow;
        const prevHtmlOverflow = document.documentElement.style.overflow;
        document.body.style.overflow = 'hidden';
        document.documentElement.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = prevBodyOverflow;
            document.documentElement.style.overflow = prevHtmlOverflow;
        };
    }, [isOpen]);

    const livePreviewText = useMemo(() => {
        if (language === 'bn') {
            return `${toBengaliNumber(clampedDay)} ${MONTH_NAMES_BN[month - 1]} ${toBengaliNumber(year)}`;
        }
        return `${clampedDay} ${MONTH_NAMES_EN[month - 1]} ${year}`;
    }, [clampedDay, month, year, language]);

    if (typeof document === 'undefined') return null;

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    onClick={onCancel}
                    className="fixed inset-0 w-screen h-screen h-[100dvh] z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs font-siliguri"
                >
                    <motion.div
                        initial={{ scale: 0.92, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.92, opacity: 0 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        style={{
                            willChange: 'transform, opacity',
                        }}
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-[360px] bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200/80 dark:border-gray-800 p-4 flex flex-col space-y-3"
                    >
                        {/* Header + Live Preview */}
                        <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-2.5">
                            <div>
                                <h3 className="text-base sm:text-lg font-black text-gray-900 dark:text-white leading-tight">
                                    {field === 'dob'
                                        ? (language === 'bn' ? 'জন্ম তারিখ নির্বাচন করুন' : 'Select Date of Birth')
                                        : (language === 'bn' ? 'হিসাবের তারিখ নির্বাচন করুন' : 'Select Target Date')}
                                </h3>
                                <p className="text-[11px] text-gray-500 dark:text-gray-400 font-semibold mt-0.5">
                                    {language === 'bn' ? 'স্ক্রোল বা ট্যাপ করে দিন, মাস ও বছর বাছাই করুন' : 'Scroll or tap to choose day, month & year'}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={onCancel}
                                style={{ touchAction: 'manipulation' }}
                                className="w-9 h-9 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-300 flex items-center justify-center active:scale-90 transition-transform cursor-pointer"
                                aria-label={language === 'bn' ? 'বন্ধ করুন' : 'Close'}
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Live Selected Date Preview Banner */}
                        <div className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500/12 via-teal-500/10 to-cyan-500/12 dark:from-emerald-950/60 dark:via-teal-950/50 dark:to-cyan-950/60 border border-emerald-500/20 flex items-center justify-between">
                            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                                {language === 'bn' ? 'নির্বাচিত তারিখ' : 'Selected Date'}
                            </span>
                            <span className="text-base sm:text-lg font-black text-emerald-900 dark:text-emerald-100 tracking-wide">
                                {livePreviewText}
                            </span>
                        </div>

                        {/* Column Labels */}
                        <div className="grid grid-cols-3 gap-2 text-center px-1">
                            <span className="text-[11px] font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                {language === 'bn' ? 'দিন' : 'Day'}
                            </span>
                            <span className="text-[11px] font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                {language === 'bn' ? 'মাস' : 'Month'}
                            </span>
                            <span className="text-[11px] font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                {language === 'bn' ? 'বছর' : 'Year'}
                            </span>
                        </div>

                        {/* 3-Column Wheel Drum Picker */}
                        <div className="relative rounded-2xl bg-gray-50/90 dark:bg-gray-950/60 border border-gray-200/80 dark:border-gray-800 overflow-hidden px-1">
                            {/* Center Selected Row Highlight Pill */}
                            <div
                                aria-hidden="true"
                                style={{ height: `${ITEM_HEIGHT}px` }}
                                className="pointer-events-none absolute left-2 right-2 top-1/2 -translate-y-1/2 rounded-xl bg-emerald-500/12 dark:bg-emerald-400/15 border border-emerald-500/30 shadow-2xs z-0"
                            />

                            {/* Top Fade Mask */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-gray-50 via-gray-50/85 to-transparent dark:from-gray-950 dark:via-gray-950/85 z-20"
                            />

                            {/* Bottom Fade Mask */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-gray-50 via-gray-50/85 to-transparent dark:from-gray-950 dark:via-gray-950/85 z-20"
                            />

                            <div className="grid grid-cols-3 gap-1">
                                {/* Day Wheel */}
                                <WheelColumn
                                    items={daysList}
                                    selectedValue={clampedDay}
                                    onSelect={(nextDay) => onChange({ year, month, day: nextDay })}
                                    formatLabel={(d) => {
                                        const padded = String(d).padStart(2, '0');
                                        return language === 'bn' ? toBengaliNumber(padded) : padded;
                                    }}
                                    ariaLabel={language === 'bn' ? 'দিন' : 'Day'}
                                />

                                {/* Month Wheel */}
                                <WheelColumn
                                    items={monthsList}
                                    selectedValue={month}
                                    onSelect={(nextMonth) => {
                                        const nextMax = getDaysInMonth(year, nextMonth);
                                        onChange({ year, month: nextMonth, day: Math.min(clampedDay, nextMax) });
                                    }}
                                    formatLabel={(m) => (language === 'bn' ? MONTH_NAMES_BN[m - 1] : MONTH_NAMES_EN[m - 1])}
                                    ariaLabel={language === 'bn' ? 'মাস' : 'Month'}
                                />

                                {/* Year Wheel */}
                                <WheelColumn
                                    items={yearsList}
                                    selectedValue={year}
                                    onSelect={(nextYear) => {
                                        const nextMax = getDaysInMonth(nextYear, month);
                                        onChange({ year: nextYear, month, day: Math.min(clampedDay, nextMax) });
                                    }}
                                    formatLabel={(y) => (language === 'bn' ? toBengaliNumber(y) : String(y))}
                                    ariaLabel={language === 'bn' ? 'বছর' : 'Year'}
                                />
                            </div>
                        </div>

                        {/* Bottom Action Buttons */}
                        <div className="grid grid-cols-2 gap-3 pt-1">
                            <button
                                type="button"
                                onClick={onCancel}
                                style={{ touchAction: 'manipulation' }}
                                className="w-full py-3.5 rounded-2xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 font-black text-sm transition-transform active:scale-95 cursor-pointer border border-gray-200 dark:border-gray-700"
                            >
                                {language === 'bn' ? 'বাতিল' : 'Cancel'}
                            </button>
                            <button
                                type="button"
                                onClick={onConfirm}
                                style={{ touchAction: 'manipulation' }}
                                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-sm transition-transform active:scale-95 cursor-pointer shadow-lg shadow-emerald-600/25 flex items-center justify-center space-x-1.5"
                            >
                                <Check size={17} />
                                <span>{language === 'bn' ? 'নিশ্চিত করুন' : 'Confirm'}</span>
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>,
        document.body
    );
};

export default SmoothWheelDatePicker;
