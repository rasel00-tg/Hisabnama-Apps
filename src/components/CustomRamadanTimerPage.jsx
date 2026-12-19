import React, { useState, useEffect, useMemo, useRef, useCallback, memo } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Bell, ChevronLeft, ChevronRight, RotateCcw, Save } from 'lucide-react';
import { toBengaliNumber } from '../utils/bengaliUtils';
import {
    getDynamicRamadanEidState,
    hijriToGregorianDate,
    getBengaliOrdinal,
    getEnglishOrdinal,
    formatCompactEventDate,
} from '../utils/hijriCalendarUtils';
import {
    getDefaultRamadanSettings,
    getAutoSehriIftarForDate,
    formatDateToHHMM,
    resolveEffectiveRamadanDayTimes,
} from '../utils/notificationService';
import { SehriLanternColorIcon, IftarSunsetColorIcon } from './RamadanSchedulePanel';

// Scoped Bengali font stack: CleanBengaliDigits (U+09E6-09EF) for crisp tall ০-৯ + AlinurTatsamaNoDigits (excludes ০-৯) + Hind Siliguri / Noto Sans Bengali
const GLOBAL_BN_FONT = "'CleanBengaliDigits', 'AlinurTatsamaNoDigits', 'Hind Siliguri', 'Noto Sans Bengali', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
const SEHRI_PRESET_MINS = [5, 10, 15, 30, 45, 60];
const IFTAR_PRESET_MINS = [5, 10, 15, 30];
const RAMADAN_DAYS = Array.from({ length: 30 }, (_, i) => i + 1);

// Deterministic pure-English 12h formatter (never uses locale Bengali AM/PM)
const formatEnTime12 = (dateObj) => {
    if (!dateObj || isNaN(dateObj.getTime())) return '--:--';
    const h24 = dateObj.getHours();
    const m = String(dateObj.getMinutes()).padStart(2, '0');
    const period = h24 >= 12 ? 'PM' : 'AM';
    const h12 = String(h24 % 12 || 12).padStart(2, '0');
    return `${h12}:${m} ${period}`;
};

// Realistic Colorful Calendar-Warning SVG Icon (No AI Sparkles)
const ColorfulRamadanWarningIcon = ({ size = 44 }) => (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="6" y="10" width="32" height="30" rx="7" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.8" />
        <path d="M6 17C6 13.134 9.13401 10 13 10H31C34.866 10 38 13.134 38 17V19H6V17Z" fill="#0F766E" />
        <rect x="14" y="6" width="3.5" height="8" rx="1.75" fill="#475569" />
        <rect x="26.5" y="6" width="3.5" height="8" rx="1.75" fill="#475569" />
        <path d="M22.5 23.2C19.6 23.2 17.4 25.6 17.6 28.5C17.8 31.1 20 33.1 22.6 33.2C23.9 33.3 25.1 32.8 26 32C24.7 32.3 23.4 31.8 22.4 30.8C21 29.5 21 27.3 22.1 25.8C22.6 25.1 23.4 24.6 24.2 24.3C23.8 23.6 23.2 23.2 22.5 23.2Z" fill="#F59E0B" />
        <circle cx="35.5" cy="35.5" r="9.5" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2.2" />
        <path d="M35.5 31V36" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="35.5" cy="39.5" r="1.4" fill="#FFFFFF" />
    </svg>
);

// Realistic Colorful Green Check Success SVG Icon
const ColorfulSuccessCheckIcon = ({ size = 44 }) => (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <circle cx="24" cy="24" r="20" fill="#10B981" />
        <circle cx="24" cy="24" r="16" fill="#059669" />
        <path d="M16 24.5L21.5 30L33 18.5" stroke="#FFFFFF" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

// Unified Full-Screen Centered Global Popup Modal (Portal -> document.body, z-[10000])
export const RamadanGlobalPopup = memo(({ isOpen, variant = 'warning', title, message, buttonLabel, language = 'bn', onClose }) => {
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

    if (typeof document === 'undefined') return null;

    const isSuccess = variant === 'success';

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    onClick={onClose}
                    style={{ fontFamily: GLOBAL_BN_FONT }}
                    className="ramadan-custom-page-font fixed inset-0 w-screen h-screen h-[100dvh] z-[10000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-none"
                >
                    <motion.div
                        initial={{ scale: 0.92, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.92, opacity: 0 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        onClick={(e) => e.stopPropagation()}
                        className={`w-full max-w-[345px] bg-white dark:bg-gray-900 rounded-3xl p-6 shadow-2xl border text-center space-y-4 relative overflow-hidden ${
                            isSuccess
                                ? 'border-emerald-300/70 dark:border-emerald-700/60'
                                : 'border-amber-300/70 dark:border-amber-700/60'
                        }`}
                    >
                        <div
                            className={`absolute top-0 inset-x-0 h-1.5 ${
                                isSuccess
                                    ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500'
                                    : 'bg-gradient-to-r from-amber-500 via-teal-500 to-emerald-600'
                            }`}
                        />

                        <div
                            className={`w-16 h-16 mx-auto rounded-2xl border flex items-center justify-center shadow-inner ${
                                isSuccess
                                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200/80 dark:border-emerald-800/60'
                                    : 'bg-amber-50 dark:bg-amber-950/50 border-amber-200/80 dark:border-amber-800/60'
                            }`}
                        >
                            {isSuccess ? <ColorfulSuccessCheckIcon size={40} /> : <ColorfulRamadanWarningIcon size={42} />}
                        </div>

                        <div className="space-y-2">
                            <h3 className="text-lg sm:text-xl font-black text-gray-900 dark:text-white leading-relaxed">
                                {title}
                            </h3>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-300 leading-relaxed">
                                {message}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            style={{ fontFamily: 'inherit', touchAction: 'manipulation' }}
                            className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:scale-95 text-white font-bold text-sm sm:text-base shadow-md shadow-emerald-600/25 transition-transform cursor-pointer leading-normal"
                        >
                            {buttonLabel || (language === 'bn' ? 'ঠিক আছে' : 'OK')}
                        </button>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>,
        document.body
    );
});

// Named export preserved for IslamicFeatures.jsx external triggers
export const RamadanNotStartedWarningModal = memo(({ isOpen, language = 'bn', onClose }) => (
    <RamadanGlobalPopup
        isOpen={isOpen}
        variant="warning"
        title={language === 'bn' ? 'রমজান এখনো শুরু হয়নি' : 'Ramadan Has Not Started Yet'}
        message={
            language === 'bn'
                ? 'পবিত্র রমজান মাস শুরু হলেই আপনি প্রতিদিনের কাস্টম সময় সংরক্ষণ ও রিমাইন্ডার সেট করতে পারবেন।'
                : 'Once the Holy Month of Ramadan begins, you will be able to save daily custom times and enable reminders.'
        }
        language={language}
        onClose={onClose}
    />
));

// Memoized Ramadan Day Chip (Day 1 to Day 30) — Exact global font-siliguri, generous padding, zero clipping
const RamadanDayChip = memo(({ dayNum, dateLabel, isSelected, hasCustom, language, onSelect, chipRef }) => (
    <button
        ref={chipRef}
        type="button"
        onClick={() => onSelect(dayNum)}
        style={{
            fontFamily: GLOBAL_BN_FONT,
            letterSpacing: '0',
            fontFeatureSettings: 'normal',
            fontVariantNumeric: 'normal',
            textRendering: 'optimizeLegibility',
            touchAction: 'manipulation',
            WebkitTapHighlightColor: 'transparent',
            transition: 'transform 80ms ease-out, background-color 150ms ease-out',
        }}
        className={`relative shrink-0 min-w-[108px] px-3.5 py-2.5 rounded-2xl border text-center cursor-pointer active:scale-95 inline-flex flex-col items-center justify-center overflow-visible leading-[1.5] ${
            isSelected
                ? 'bg-gradient-to-br from-emerald-600 to-teal-700 text-white border-emerald-500 shadow-md shadow-emerald-600/25'
                : 'bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-200 border-gray-200 dark:border-gray-700/80 hover:border-emerald-400'
        }`}
    >
        {hasCustom && (
            <span
                className={`absolute top-1.5 right-1.5 w-2 h-2 rounded-full ${
                    isSelected ? 'bg-[#FDE047]' : 'bg-emerald-500'
                }`}
                title="কাস্টম সময় সেভ করা আছে"
            />
        )}
        <span
            style={{
                fontFamily: GLOBAL_BN_FONT,
                letterSpacing: '0',
                fontFeatureSettings: 'normal',
                fontVariantNumeric: 'normal',
                textRendering: 'optimizeLegibility',
            }}
            className="inline-flex items-center justify-center text-[13.5px] font-medium leading-[1.5] whitespace-nowrap overflow-visible"
        >
            {language === 'bn' ? `${getBengaliOrdinal(dayNum)} রমজান` : `${getEnglishOrdinal(dayNum)} Ram.`}
        </span>
        <span
            style={{
                fontFamily: GLOBAL_BN_FONT,
                letterSpacing: '0',
                fontFeatureSettings: 'normal',
                fontVariantNumeric: 'normal',
                textRendering: 'optimizeLegibility',
            }}
            className={`inline-flex items-center justify-center text-[11.5px] font-normal leading-[1.5] whitespace-nowrap overflow-visible ${
                isSelected ? 'text-emerald-100' : 'text-gray-500 dark:text-gray-400'
            }`}
        >
            {dateLabel}
        </span>
    </button>
));

const CustomRamadanTimerPage = ({
    isOpen,
    initialSettings,
    districtOffset = 0,
    userCoords = null,
    language = 'bn',
    onClose,
    onSaveSettings,
    onResetAll,
}) => {
    const ramadanState = useMemo(() => getDynamicRamadanEidState(new Date()), [isOpen]);
    const isRamadanActive = ramadanState.isRamadan;
    const targetHijriYear = isRamadanActive ? ramadanState.todayHijri.year : ramadanState.nextRamadan.hijriYear;

    const [draft, setDraft] = useState(initialSettings);
    const [selectedDay, setSelectedDay] = useState(() => (isRamadanActive ? ramadanState.ramadanDay : 1));
    const [popupState, setPopupState] = useState({ isOpen: false, variant: 'warning', title: '', message: '' });
    const chipRefs = useRef({});

    const openGlobalPopup = useCallback((variant, title, message) => {
        setPopupState({ isOpen: true, variant, title, message });
    }, []);

    const closeGlobalPopup = useCallback(() => {
        setPopupState((prev) => ({ ...prev, isOpen: false }));
    }, []);

    const showPreRamadanBlockedPopup = useCallback(() => {
        openGlobalPopup(
            'warning',
            language === 'bn' ? 'রমজান এখনো শুরু হয়নি' : 'Ramadan Has Not Started Yet',
            language === 'bn'
                ? 'পবিত্র রমজান মাস শুরু হলেই আপনি প্রতিদিনের কাস্টম সময় সংরক্ষণ ও রিমাইন্ডার সেট করতে পারবেন।'
                : 'Once the Holy Month of Ramadan begins, you will be able to save daily custom times and enable reminders.'
        );
    }, [language, openGlobalPopup]);

    useEffect(() => {
        if (isOpen) {
            setDraft(initialSettings);
            const initialDay = isRamadanActive ? ramadanState.ramadanDay : 1;
            setSelectedDay(initialDay);
            setTimeout(() => {
                const chipEl = chipRefs.current[initialDay];
                if (chipEl && chipEl.scrollIntoView) {
                    chipEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
                }
            }, 80);
        }
    }, [isOpen, initialSettings, isRamadanActive, ramadanState.ramadanDay]);

    // Lock background scroll while full-page setup is open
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

    // Pre-compute all 30 Ramadan dates and compact labels
    const allRamadanDaysMeta = useMemo(() => {
        return RAMADAN_DAYS.map((dayNum) => {
            const gDate = hijriToGregorianDate(targetHijriYear, 9, dayNum);
            return {
                dayNum,
                date: gDate,
                shortLabel: formatCompactEventDate(gDate, language),
            };
        });
    }, [targetHijriYear, language]);

    const currentDayMeta = allRamadanDaysMeta[selectedDay - 1] || allRamadanDaysMeta[0];

    // Auto-calculated district Sehri & Iftar times for the selected Ramadan day
    const autoDayTimes = useMemo(
        () => getAutoSehriIftarForDate(currentDayMeta.date, districtOffset, userCoords),
        [currentDayMeta.date, districtOffset, userCoords]
    );

    const autoSehriHHMM = formatDateToHHMM(autoDayTimes.fajr);
    const autoIftarHHMM = formatDateToHHMM(autoDayTimes.maghrib);
    const autoSehriStr = formatEnTime12(autoDayTimes.fajr);
    const autoIftarStr = formatEnTime12(autoDayTimes.maghrib);

    const savedDayEntry = draft.ramadanDailyTimes?.[selectedDay] || {};
    const isCustomSehri = Boolean(savedDayEntry.isCustomSehri);
    const isCustomIftar = Boolean(savedDayEntry.isCustomIftar);
    const currentSehriValue = isCustomSehri && savedDayEntry.sehriTime ? savedDayEntry.sehriTime : autoSehriHHMM;
    const currentIftarValue = isCustomIftar && savedDayEntry.iftarTime ? savedDayEntry.iftarTime : autoIftarHHMM;

    const effectivePreviewTimes = useMemo(
        () => resolveEffectiveRamadanDayTimes(draft, selectedDay, currentDayMeta.date, autoDayTimes.fajr, autoDayTimes.maghrib),
        [draft, selectedDay, currentDayMeta.date, autoDayTimes.fajr, autoDayTimes.maghrib]
    );

    const previewSehriTimeEn = formatEnTime12(effectivePreviewTimes.sehriDate);
    const previewIftarTimeEn = formatEnTime12(effectivePreviewTimes.iftarDate);

    const updateSelectedDayField = useCallback((patch) => {
        setDraft((prev) => {
            const existing = prev.ramadanDailyTimes?.[selectedDay] || {
                sehriTime: autoSehriHHMM,
                iftarTime: autoIftarHHMM,
                isCustomSehri: false,
                isCustomIftar: false,
            };
            return {
                ...prev,
                ramadanDailyTimes: {
                    ...(prev.ramadanDailyTimes || {}),
                    [selectedDay]: {
                        ...existing,
                        ...patch,
                    },
                },
            };
        });
    }, [selectedDay, autoSehriHHMM, autoIftarHHMM]);

    const handleSelectDay = useCallback((dayNum) => {
        setSelectedDay(dayNum);
        const chipEl = chipRefs.current[dayNum];
        if (chipEl && chipEl.scrollIntoView) {
            chipEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
    }, []);

    const handleAttemptToggleReminder = (key) => {
        if (!isRamadanActive) {
            showPreRamadanBlockedPopup();
            return;
        }
        setDraft((p) => ({ ...p, [key]: !p[key] }));
    };

    const handleSaveCurrentDay = () => {
        if (!isRamadanActive) {
            showPreRamadanBlockedPopup();
            return;
        }
        onSaveSettings(draft);
        openGlobalPopup(
            'success',
            language === 'bn' ? 'সময় সংরক্ষিত হয়েছে' : 'Times Saved',
            language === 'bn'
                ? `${getBengaliOrdinal(selectedDay)} রমজানের সেহরি ও ইফতারের সময় সফলভাবে সংরক্ষিত হয়েছে।`
                : `Sehri & Iftar times for ${getEnglishOrdinal(selectedDay)} Ramadan have been saved.`
        );
    };

    const handleResetCurrentDay = () => {
        if (!isRamadanActive) {
            showPreRamadanBlockedPopup();
            return;
        }
        const nextDaily = { ...(draft.ramadanDailyTimes || {}) };
        delete nextDaily[selectedDay];
        const nextDraft = { ...draft, ramadanDailyTimes: nextDaily };
        setDraft(nextDraft);
        onSaveSettings(nextDraft);
        openGlobalPopup(
            'success',
            language === 'bn' ? 'অটো রিসেট সম্পন্ন' : 'Reset Complete',
            language === 'bn'
                ? `${getBengaliOrdinal(selectedDay)} রমজানের সময় জেলা অনুযায়ী অটো সময়ে রিসেট হয়েছে।`
                : `${getEnglishOrdinal(selectedDay)} Ramadan has been reset to auto district times.`
        );
    };

    const handleResetAllDays = () => {
        if (!isRamadanActive) {
            showPreRamadanBlockedPopup();
            return;
        }
        const defaults = getDefaultRamadanSettings();
        setDraft(defaults);
        onResetAll(defaults);
        openGlobalPopup(
            'success',
            language === 'bn' ? 'সব দিন রিসেট সম্পন্ন' : 'All Days Reset',
            language === 'bn'
                ? 'রমজানের সব দিনের কাস্টম সময় ও রিমাইন্ডার অটো অবস্থায় রিসেট করা হয়েছে।'
                : 'All Ramadan custom times and reminders have been reset to auto.'
        );
    };

    const customDaysCount = Object.values(draft.ramadanDailyTimes || {}).filter(
        (d) => d && (d.isCustomSehri || d.isCustomIftar)
    ).length;

    if (typeof document === 'undefined') return null;

    return createPortal(
        <>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 24 }}
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        style={{
                            fontFamily: GLOBAL_BN_FONT,
                            paddingTop: 'max(env(safe-area-inset-top, 0px), 0px)',
                        }}
                        className="ramadan-custom-page-font fixed inset-0 w-screen h-screen h-[100dvh] z-[9999] bg-emerald-50 dark:bg-gray-950 flex flex-col select-none"
                    >
                        {/* Vibrant Top Header Bar */}
                        <div className="w-full px-4 py-3.5 bg-gradient-to-r from-[#0C2D48] via-[#0B3B3C] to-[#162447] text-white shadow-lg border-b border-amber-200/20 shrink-0">
                            <div className="max-w-lg mx-auto grid grid-cols-[40px_1fr_40px] items-center gap-2">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    style={{ fontFamily: 'inherit', touchAction: 'manipulation' }}
                                    className="w-10 h-10 rounded-2xl bg-white/15 hover:bg-white/25 active:scale-90 text-white flex items-center justify-center transition-transform cursor-pointer border border-white/20"
                                    aria-label={language === 'bn' ? 'ফিরে যান' : 'Go Back'}
                                >
                                    <ArrowLeft size={20} />
                                </button>

                                <div className="text-center min-w-0">
                                    <h2 className="text-lg sm:text-xl font-black text-white tracking-wide leading-relaxed truncate">
                                        {language === 'bn' ? 'কাস্টম রমজান সময় ও রিমাইন্ডার' : 'Custom Ramadan Timers'}
                                    </h2>
                                    <p className="text-[11px] font-semibold text-[#FDE68A]/95 leading-normal truncate">
                                        {language === 'bn' ? '১ম থেকে ৩০তম রমজান — প্রতিদিনের আলাদা সময় সেট করুন' : 'Customize Sehri & Iftar for each Ramadan day'}
                                    </p>
                                </div>

                                <div className="w-10 h-10" aria-hidden="true" />
                            </div>
                        </div>

                        {/* Smooth Horizontal Day 1–30 Selector Bar */}
                        <div className="w-full bg-white/95 dark:bg-gray-900/95 border-b border-gray-200/80 dark:border-gray-800 px-2.5 py-2.5 shrink-0">
                            <div className="max-w-lg mx-auto flex items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => handleSelectDay(Math.max(1, selectedDay - 1))}
                                    disabled={selectedDay <= 1}
                                    style={{ fontFamily: 'inherit', touchAction: 'manipulation' }}
                                    className="w-8 h-12 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 disabled:opacity-35 flex items-center justify-center shrink-0 active:scale-90 cursor-pointer"
                                    aria-label="Previous day"
                                >
                                    <ChevronLeft size={18} />
                                </button>

                                <div
                                    style={{ WebkitOverflowScrolling: 'touch', touchAction: 'pan-x' }}
                                    className="flex-1 flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 px-0.5"
                                >
                                    {allRamadanDaysMeta.map(({ dayNum, shortLabel }) => {
                                        const entry = draft.ramadanDailyTimes?.[dayNum];
                                        const hasCustom = Boolean(entry && (entry.isCustomSehri || entry.isCustomIftar));
                                        return (
                                            <RamadanDayChip
                                                key={dayNum}
                                                dayNum={dayNum}
                                                dateLabel={shortLabel}
                                                isSelected={selectedDay === dayNum}
                                                hasCustom={hasCustom}
                                                language={language}
                                                onSelect={handleSelectDay}
                                                chipRef={(el) => {
                                                    if (el) chipRefs.current[dayNum] = el;
                                                }}
                                            />
                                        );
                                    })}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => handleSelectDay(Math.min(30, selectedDay + 1))}
                                    disabled={selectedDay >= 30}
                                    style={{ fontFamily: 'inherit', touchAction: 'manipulation' }}
                                    className="w-8 h-12 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 disabled:opacity-35 flex items-center justify-center shrink-0 active:scale-90 cursor-pointer"
                                    aria-label="Next day"
                                >
                                    <ChevronRight size={18} />
                                </button>
                            </div>
                        </div>

                        {/* Scrollable Per-Day Editor Content */}
                        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-3.5 no-scrollbar">
                            <div className="max-w-lg mx-auto space-y-3.5">
                                {/* Selected Day Summary Card (Clean English AM/PM isolated in font-sans) */}
                                <div className="flex items-center justify-between gap-2 px-4 py-3 rounded-2xl bg-gradient-to-r from-emerald-600/12 via-teal-600/10 to-indigo-600/12 dark:from-emerald-950/40 dark:to-indigo-950/40 border border-emerald-500/20">
                                    <div className="min-w-0 space-y-0.5">
                                        <span className="text-base font-black text-emerald-950 dark:text-emerald-100 block leading-relaxed">
                                            {language === 'bn'
                                                ? `${getBengaliOrdinal(selectedDay)} রমজান • ${currentDayMeta.shortLabel}`
                                                : `${getEnglishOrdinal(selectedDay)} Ramadan • ${currentDayMeta.shortLabel}`}
                                        </span>
                                        <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 leading-relaxed">
                                            {language === 'bn' ? 'অটো সময় — সেহরি: ' : 'Auto — Sehri: '}
                                            <span className="ramadan-en-time font-semibold text-indigo-800 dark:text-indigo-300" dir="ltr">
                                                {autoSehriStr}
                                            </span>
                                            {' | '}
                                            {language === 'bn' ? 'ইফতার: ' : 'Iftar: '}
                                            <span className="ramadan-en-time font-semibold text-orange-700 dark:text-amber-300" dir="ltr">
                                                {autoIftarStr}
                                            </span>
                                        </p>
                                    </div>
                                    {customDaysCount > 0 && (
                                        <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-600 text-white shrink-0 leading-normal">
                                            {language === 'bn' ? `${toBengaliNumber(customDaysCount)} দিন কাস্টম` : `${customDaysCount} custom`}
                                        </span>
                                    )}
                                </div>

                                {/* ================================================= */}
                                {/* CARD 1: SEHRI CUSTOM TIMER FOR SELECTED DAY       */}
                                {/* ================================================= */}
                                <div className="p-4 rounded-3xl bg-white dark:bg-gray-900 border border-indigo-200/80 dark:border-indigo-800/50 border-t-4 border-t-indigo-600 shadow-md space-y-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center space-x-3 min-w-0">
                                            <div className="w-11 h-11 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center border border-indigo-200/60 dark:border-indigo-800/60 shrink-0">
                                                <SehriLanternColorIcon size={28} />
                                            </div>
                                            <div className="min-w-0">
                                                <h3 className="text-base sm:text-lg font-black text-indigo-950 dark:text-indigo-100 leading-relaxed">
                                                    {language === 'bn' ? 'সেহরির শেষ সময় ও রিমাইন্ডার' : 'Sehri Time & Reminder'}
                                                </h3>
                                                <p className="text-xs font-bold text-indigo-600 dark:text-indigo-300 leading-normal">
                                                    <span className="ramadan-en-time" dir="ltr">{previewSehriTimeEn}</span>
                                                    {' • '}
                                                    <span>{isCustomSehri ? (language === 'bn' ? 'কাস্টম' : 'Custom') : (language === 'bn' ? 'অটো' : 'Auto')}</span>
                                                </p>
                                            </div>
                                        </div>

                                        {/* Sehri Reminder Toggle */}
                                        <button
                                            type="button"
                                            onClick={() => handleAttemptToggleReminder('sehriReminderEnabled')}
                                            style={{ fontFamily: 'inherit', touchAction: 'manipulation' }}
                                            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                                                isRamadanActive && draft.sehriReminderEnabled ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-gray-700'
                                            }`}
                                            aria-label="Toggle Sehri Reminder"
                                        >
                                            <span
                                                className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition duration-200 ${
                                                    isRamadanActive && draft.sehriReminderEnabled ? 'translate-x-5' : 'translate-x-0'
                                                }`}
                                            />
                                        </button>
                                    </div>

                                    {/* Auto vs Custom for Selected Day */}
                                    <div className="grid grid-cols-2 gap-2">
                                        <button
                                            type="button"
                                            onClick={() => updateSelectedDayField({ isCustomSehri: false, sehriTime: autoSehriHHMM })}
                                            style={{ fontFamily: 'inherit', touchAction: 'manipulation' }}
                                            className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer leading-normal ${
                                                !isCustomSehri
                                                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                                                    : 'bg-indigo-50/60 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-indigo-100 dark:border-gray-700'
                                            }`}
                                        >
                                            {language === 'bn' ? 'অটো (জেলা অনুযায়ী)' : 'Auto (District)'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => updateSelectedDayField({ isCustomSehri: true, sehriTime: currentSehriValue })}
                                            style={{ fontFamily: 'inherit', touchAction: 'manipulation' }}
                                            className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer leading-normal ${
                                                isCustomSehri
                                                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                                                    : 'bg-indigo-50/60 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-indigo-100 dark:border-gray-700'
                                            }`}
                                        >
                                            {language === 'bn' ? 'কাস্টম সময় দিন' : 'Set Custom Time'}
                                        </button>
                                    </div>

                                    {isCustomSehri && (
                                        <div className="flex items-center justify-between p-3 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/30 border border-indigo-200/70 dark:border-indigo-800/50">
                                            <span className="text-xs font-bold text-indigo-950 dark:text-indigo-200 leading-relaxed">
                                                {language === 'bn' ? `${getBengaliOrdinal(selectedDay)} রমজানের সেহরি:` : `Day ${selectedDay} Sehri:`}
                                            </span>
                                            <input
                                                type="time"
                                                value={currentSehriValue}
                                                onChange={(e) => updateSelectedDayField({ isCustomSehri: true, sehriTime: e.target.value })}
                                                className="bg-white dark:bg-gray-900 border border-indigo-300 dark:border-indigo-700 rounded-lg px-2.5 py-1.5 text-sm font-sans font-black tabular-nums text-gray-900 dark:text-white outline-none"
                                            />
                                        </div>
                                    )}

                                    {/* Sehri Reminder Timing Options */}
                                    <div className="space-y-2 pt-1.5 border-t border-gray-100 dark:border-gray-800">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-xs font-bold text-gray-700 dark:text-gray-300 leading-relaxed">
                                                {language === 'bn' ? 'রিমাইন্ডার সময় (মিনিট আগে):' : 'Notify Before (Min):'}
                                            </span>
                                            {!isRamadanActive && (
                                                <span className="text-[10.5px] font-bold text-amber-800 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/50 px-2.5 py-0.5 rounded-full leading-normal shrink-0">
                                                    {language === 'bn' ? 'রমজানে চালু হবে' : 'Unlocks in Ramadan'}
                                                </span>
                                            )}
                                        </div>
                                        <div className="grid grid-cols-6 gap-1.5">
                                            {SEHRI_PRESET_MINS.map((m) => (
                                                <button
                                                    key={m}
                                                    type="button"
                                                    onClick={() => {
                                                        if (!isRamadanActive) { showPreRamadanBlockedPopup(); return; }
                                                        setDraft((p) => ({ ...p, sehriReminderType: 'before', sehriMinutesBefore: m }));
                                                    }}
                                                    style={{
                                                        fontFamily: GLOBAL_BN_FONT,
                                                        letterSpacing: '0',
                                                        fontFeatureSettings: 'normal',
                                                        fontVariantNumeric: 'normal',
                                                        touchAction: 'manipulation',
                                                    }}
                                                    className={`min-h-[36px] px-2 py-1.5 rounded-xl text-[13.5px] font-medium leading-[1.5] overflow-visible border cursor-pointer transition-all inline-flex items-center justify-center ${
                                                        draft.sehriMinutesBefore === m
                                                            ? 'bg-indigo-600 text-white border-indigo-600'
                                                            : 'bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700'
                                                    }`}
                                                >
                                                    {language === 'bn' ? toBengaliNumber(m) : m}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Sehri Alarm Preview Box — Exact Live Timer Card Unicode Font + Isolated English Time */}
                                    <div
                                        style={{ fontFamily: GLOBAL_BN_FONT }}
                                        className="p-3.5 rounded-2xl bg-indigo-50/75 dark:bg-indigo-950/35 border border-indigo-200/70 dark:border-indigo-800/50 space-y-1.5 overflow-visible"
                                    >
                                        <div className="flex items-start space-x-1.5 text-[13px] font-medium text-indigo-700 dark:text-indigo-300 leading-[1.6]">
                                            <Bell size={14} className="shrink-0 mt-1" />
                                            <span>সেহরির রিমাইন্ডার • হিসাবনামা</span>
                                        </div>
                                        <p
                                            style={{ fontFamily: GLOBAL_BN_FONT, letterSpacing: '0', fontVariantNumeric: 'normal' }}
                                            className="text-[13px] font-normal text-gray-700 dark:text-gray-300 leading-[1.7] overflow-visible"
                                        >
                                            সেহরির শেষ হতে আর {toBengaliNumber(draft.sehriMinutesBefore)} মিনিট বাকি (শেষ সময়:{' '}
                                            <span className="ramadan-en-time font-semibold text-indigo-800 dark:text-indigo-200" dir="ltr">
                                                {previewSehriTimeEn}
                                            </span>
                                            )। দ্রুত সেহরি সম্পন্ন করুন।
                                        </p>
                                    </div>
                                </div>

                                {/* ================================================= */}
                                {/* CARD 2: IFTAR CUSTOM TIMER FOR SELECTED DAY       */}
                                {/* ================================================= */}
                                <div className="p-4 rounded-3xl bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-amber-800/50 border-t-4 border-t-orange-500 shadow-md space-y-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center space-x-3 min-w-0">
                                            <div className="w-11 h-11 rounded-2xl bg-amber-50 dark:bg-amber-950/60 flex items-center justify-center border border-amber-200/60 dark:border-amber-800/60 shrink-0">
                                                <IftarSunsetColorIcon size={28} />
                                            </div>
                                            <div className="min-w-0">
                                                <h3 className="text-base sm:text-lg font-black text-amber-950 dark:text-amber-100 leading-relaxed">
                                                    {language === 'bn' ? 'ইফতারের সময় ও রিমাইন্ডার' : 'Iftar Time & Reminder'}
                                                </h3>
                                                <p className="text-xs font-bold text-orange-600 dark:text-amber-300 leading-normal">
                                                    <span className="ramadan-en-time" dir="ltr">{previewIftarTimeEn}</span>
                                                    {' • '}
                                                    <span>{isCustomIftar ? (language === 'bn' ? 'কাস্টম' : 'Custom') : (language === 'bn' ? 'অটো' : 'Auto')}</span>
                                                </p>
                                            </div>
                                        </div>

                                        {/* Iftar Reminder Toggle */}
                                        <button
                                            type="button"
                                            onClick={() => handleAttemptToggleReminder('iftarReminderEnabled')}
                                            style={{ fontFamily: 'inherit', touchAction: 'manipulation' }}
                                            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                                                isRamadanActive && draft.iftarReminderEnabled ? 'bg-orange-500' : 'bg-gray-300 dark:bg-gray-700'
                                            }`}
                                            aria-label="Toggle Iftar Reminder"
                                        >
                                            <span
                                                className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition duration-200 ${
                                                    isRamadanActive && draft.iftarReminderEnabled ? 'translate-x-5' : 'translate-x-0'
                                                }`}
                                            />
                                        </button>
                                    </div>

                                    {/* Auto vs Custom for Selected Day */}
                                    <div className="grid grid-cols-2 gap-2">
                                        <button
                                            type="button"
                                            onClick={() => updateSelectedDayField({ isCustomIftar: false, iftarTime: autoIftarHHMM })}
                                            style={{ fontFamily: 'inherit', touchAction: 'manipulation' }}
                                            className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer leading-normal ${
                                                !isCustomIftar
                                                    ? 'bg-orange-500 text-white border-orange-500 shadow-xs'
                                                    : 'bg-amber-50/60 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-amber-100 dark:border-gray-700'
                                            }`}
                                        >
                                            {language === 'bn' ? 'অটো (জেলা অনুযায়ী)' : 'Auto (District)'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => updateSelectedDayField({ isCustomIftar: true, iftarTime: currentIftarValue })}
                                            style={{ fontFamily: 'inherit', touchAction: 'manipulation' }}
                                            className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer leading-normal ${
                                                isCustomIftar
                                                    ? 'bg-orange-500 text-white border-orange-500 shadow-xs'
                                                    : 'bg-amber-50/60 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-amber-100 dark:border-gray-700'
                                            }`}
                                        >
                                            {language === 'bn' ? 'কাস্টম সময় দিন' : 'Set Custom Time'}
                                        </button>
                                    </div>

                                    {isCustomIftar && (
                                        <div className="flex items-center justify-between p-3 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-800/50">
                                            <span className="text-xs font-bold text-amber-950 dark:text-amber-200 leading-relaxed">
                                                {language === 'bn' ? `${getBengaliOrdinal(selectedDay)} রমজানের ইফতার:` : `Day ${selectedDay} Iftar:`}
                                            </span>
                                            <input
                                                type="time"
                                                value={currentIftarValue}
                                                onChange={(e) => updateSelectedDayField({ isCustomIftar: true, iftarTime: e.target.value })}
                                                className="bg-white dark:bg-gray-900 border border-amber-300 dark:border-amber-700 rounded-lg px-2.5 py-1.5 text-sm font-sans font-black tabular-nums text-gray-900 dark:text-white outline-none"
                                            />
                                        </div>
                                    )}

                                    {/* Iftar Reminder Timing Options */}
                                    <div className="space-y-2 pt-1.5 border-t border-gray-100 dark:border-gray-800">
                                        <span className="text-xs font-bold text-gray-700 dark:text-gray-300 block leading-relaxed">
                                            {language === 'bn' ? 'রিমাইন্ডার সময় (মিনিট আগে):' : 'Notify Before (Min):'}
                                        </span>
                                        <div className="grid grid-cols-4 gap-2">
                                            {IFTAR_PRESET_MINS.map((m) => (
                                                <button
                                                    key={m}
                                                    type="button"
                                                    onClick={() => {
                                                        if (!isRamadanActive) { showPreRamadanBlockedPopup(); return; }
                                                        setDraft((p) => ({ ...p, iftarReminderType: 'before', iftarMinutesBefore: m }));
                                                    }}
                                                    style={{
                                                        fontFamily: GLOBAL_BN_FONT,
                                                        letterSpacing: '0',
                                                        fontFeatureSettings: 'normal',
                                                        fontVariantNumeric: 'normal',
                                                        touchAction: 'manipulation',
                                                    }}
                                                    className={`min-h-[36px] px-2.5 py-1.5 rounded-xl text-[13.5px] font-medium leading-[1.5] overflow-visible border cursor-pointer transition-all inline-flex items-center justify-center whitespace-nowrap ${
                                                        draft.iftarMinutesBefore === m
                                                            ? 'bg-orange-500 text-white border-orange-500'
                                                            : 'bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700'
                                                    }`}
                                                >
                                                    {language === 'bn' ? `${toBengaliNumber(m)} মি.` : `${m}m`}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Iftar Alarm Preview Box — Exact Live Timer Card Unicode Font + Isolated English Time */}
                                    <div
                                        style={{ fontFamily: GLOBAL_BN_FONT }}
                                        className="p-3.5 rounded-2xl bg-amber-50/75 dark:bg-amber-950/35 border border-amber-200/70 dark:border-amber-800/50 space-y-1.5 overflow-visible"
                                    >
                                        <div className="flex items-start space-x-1.5 text-[13px] font-medium text-orange-700 dark:text-amber-300 leading-[1.6]">
                                            <Bell size={14} className="shrink-0 mt-1" />
                                            <span>ইফতারের রিমাইন্ডার • হিসাবনামা</span>
                                        </div>
                                        <p
                                            style={{ fontFamily: GLOBAL_BN_FONT, letterSpacing: '0', fontVariantNumeric: 'normal' }}
                                            className="text-[13px] font-normal text-gray-700 dark:text-gray-300 leading-[1.7] overflow-visible"
                                        >
                                            ইফতারের আর {toBengaliNumber(draft.iftarMinutesBefore)} মিনিট বাকি (ইফতার:{' '}
                                            <span className="ramadan-en-time font-semibold text-orange-800 dark:text-amber-200" dir="ltr">
                                                {previewIftarTimeEn}
                                            </span>
                                            )। ইফতার ও দোয়ার প্রস্তুতি নিন।
                                        </p>
                                    </div>
                                </div>

                                {/* Secondary Reset All Option */}
                                {customDaysCount > 0 && (
                                    <div className="text-center pt-1 pb-2">
                                        <button
                                            type="button"
                                            onClick={handleResetAllDays}
                                            style={{ fontFamily: 'inherit', touchAction: 'manipulation' }}
                                            className="text-xs font-bold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer leading-relaxed"
                                        >
                                            {language === 'bn' ? 'সব দিন অটো রিসেট করুন' : 'Reset all days to auto'}
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Sticky Bottom Action Bar */}
                        <div
                            style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 14px)' }}
                            className="w-full px-4 pt-3 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-t border-gray-200/80 dark:border-gray-800 shrink-0"
                        >
                            <div className="max-w-lg mx-auto grid grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    onClick={handleResetCurrentDay}
                                    style={{ fontFamily: 'inherit', touchAction: 'manipulation' }}
                                    className="py-3.5 px-3 rounded-2xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 font-bold text-sm flex items-center justify-center space-x-1.5 transition-transform active:scale-95 cursor-pointer border border-gray-200 dark:border-gray-700 leading-normal"
                                >
                                    <RotateCcw size={15} />
                                    <span>{language === 'bn' ? 'এই দিন অটো রিসেট' : 'Reset This Day'}</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={handleSaveCurrentDay}
                                    style={{ fontFamily: 'inherit', touchAction: 'manipulation' }}
                                    className="py-3.5 px-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm flex items-center justify-center space-x-1.5 shadow-lg shadow-emerald-600/30 active:scale-95 transition-transform cursor-pointer leading-normal"
                                >
                                    <Save size={15} />
                                    <span>{language === 'bn' ? 'এই দিনের সময় সংরক্ষণ করুন' : 'Save Day Times'}</span>
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Unified Global Popup for ALL Warnings, Save Confirmations & Reset Confirmations */}
            <RamadanGlobalPopup
                isOpen={popupState.isOpen}
                variant={popupState.variant}
                title={popupState.title}
                message={popupState.message}
                language={language}
                onClose={closeGlobalPopup}
            />
        </>,
        document.body
    );
};

export default CustomRamadanTimerPage;
