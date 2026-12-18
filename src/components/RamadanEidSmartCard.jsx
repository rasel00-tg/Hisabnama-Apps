import React, { useState, useEffect, useMemo, memo } from 'react';
import { toBengaliNumber } from '../utils/bengaliUtils';
import {
    getDynamicRamadanEidState,
    getBengaliOrdinal,
    getEnglishOrdinal,
    formatFullEventDateWithHijri,
    formatCompactEventDate,
} from '../utils/hijriCalendarUtils';

const WAQT_NAME_FONT = "'AlinurTotsomo', 'Alinur Totsomo', 'Hind Siliguri', sans-serif";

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

// Isolated 1-second live countdown component (prevents parent / carousel re-renders)
const IsolatedCountdown = memo(({ mode, targetTimestamp, fajrTime, maghribTime, language }) => {
    const [nowMs, setNowMs] = useState(() => Date.now());

    useEffect(() => {
        const id = setInterval(() => setNowMs(Date.now()), 1000);
        return () => clearInterval(id);
    }, []);

    if (mode === 'active_ramadan') {
        const now = new Date(nowMs);
        const sehriEnd = fajrTime ? new Date(fajrTime) : null;
        const iftarTime = maghribTime ? new Date(maghribTime) : null;

        let statusLabel = language === 'bn' ? 'ইফতার হতে বাকি' : 'Time left for Iftar';
        let diffMs = 0;

        if (sehriEnd && now < sehriEnd) {
            statusLabel = language === 'bn' ? 'সেহরির শেষ হতে বাকি' : 'Time left for Sehri';
            diffMs = sehriEnd.getTime() - nowMs;
        } else if (iftarTime && now < iftarTime) {
            statusLabel = language === 'bn' ? 'ইফতার হতে বাকি' : 'Time left for Iftar';
            diffMs = iftarTime.getTime() - nowMs;
        } else if (sehriEnd) {
            statusLabel = language === 'bn' ? 'পরবর্তী সেহরি হতে বাকি' : 'Time left for Next Sehri';
            const nextSehri = new Date(sehriEnd);
            nextSehri.setDate(nextSehri.getDate() + 1);
            diffMs = Math.max(0, nextSehri.getTime() - nowMs);
        }

        const totalSec = Math.max(0, Math.floor(diffMs / 1000));
        const hrs = String(Math.floor(totalSec / 3600)).padStart(2, '0');
        const mins = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
        const secs = String(totalSec % 60).padStart(2, '0');

        return (
            <>
                <span
                    style={{ textShadow: '0 1px 4px rgba(0, 0, 0, 0.45)' }}
                    className="text-xs font-bold text-[#FDE68A]/95 mb-2.5 block"
                >
                    {statusLabel}
                </span>
                <div className="flex items-center justify-center space-x-2 sm:space-x-3 w-full max-w-xs mx-auto">
                    <div className="bg-black/30 backdrop-blur-sm rounded-2xl py-2 px-3 border border-amber-200/20 text-center flex-1 shadow-inner">
                        <span className="text-2xl sm:text-3xl font-black font-mono leading-none block text-white tabular-nums">
                            {language === 'bn' ? toBengaliNumber(hrs) : hrs}
                        </span>
                        <span className="text-[10px] font-bold text-[#FDE68A]/85 block uppercase mt-1">
                            {language === 'bn' ? 'ঘন্টা' : 'Hr'}
                        </span>
                    </div>
                    <span className="font-black text-[#FDE68A]/75 text-lg">:</span>
                    <div className="bg-black/30 backdrop-blur-sm rounded-2xl py-2 px-3 border border-amber-200/20 text-center flex-1 shadow-inner">
                        <span className="text-2xl sm:text-3xl font-black font-mono leading-none block text-white tabular-nums">
                            {language === 'bn' ? toBengaliNumber(mins) : mins}
                        </span>
                        <span className="text-[10px] font-bold text-[#FDE68A]/85 block uppercase mt-1">
                            {language === 'bn' ? 'মিনিট' : 'Min'}
                        </span>
                    </div>
                    <span className="font-black text-[#FDE68A]/75 text-lg">:</span>
                    <div className="bg-black/30 backdrop-blur-sm rounded-2xl py-2 px-3 border border-amber-200/20 text-center flex-1 shadow-inner">
                        <span className="text-2xl sm:text-3xl font-black font-mono leading-none block text-[#FDE68A] tabular-nums">
                            {language === 'bn' ? toBengaliNumber(secs) : secs}
                        </span>
                        <span className="text-[10px] font-bold text-[#FDE68A]/85 block uppercase mt-1">
                            {language === 'bn' ? 'সেকেন্ড' : 'Sec'}
                        </span>
                    </div>
                </div>
            </>
        );
    }

    // Mode A: Upcoming Ramadan live countdown (Days | Hours | Minutes | Seconds)
    const diffMs = Math.max(0, targetTimestamp - nowMs);
    const totalSec = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSec / 86400);
    const hrs = String(Math.floor((totalSec % 86400) / 3600)).padStart(2, '0');
    const mins = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
    const secs = String(totalSec % 60).padStart(2, '0');

    return (
        <div className="grid grid-cols-4 gap-1.5 sm:gap-2 w-full max-w-xs mx-auto">
            <div className="bg-black/30 backdrop-blur-sm rounded-2xl py-2 px-1.5 border border-amber-200/20 text-center shadow-inner">
                <span className="text-xl sm:text-2xl font-black font-mono leading-none block text-[#FDE68A] tabular-nums">
                    {language === 'bn' ? toBengaliNumber(days) : days}
                </span>
                <span className="text-[9.5px] font-bold text-white/80 block mt-1">
                    {language === 'bn' ? 'দিন' : 'Days'}
                </span>
            </div>
            <div className="bg-black/30 backdrop-blur-sm rounded-2xl py-2 px-1.5 border border-amber-200/20 text-center shadow-inner">
                <span className="text-xl sm:text-2xl font-black font-mono leading-none block text-white tabular-nums">
                    {language === 'bn' ? toBengaliNumber(hrs) : hrs}
                </span>
                <span className="text-[9.5px] font-bold text-white/80 block mt-1">
                    {language === 'bn' ? 'ঘন্টা' : 'Hr'}
                </span>
            </div>
            <div className="bg-black/30 backdrop-blur-sm rounded-2xl py-2 px-1.5 border border-amber-200/20 text-center shadow-inner">
                <span className="text-xl sm:text-2xl font-black font-mono leading-none block text-white tabular-nums">
                    {language === 'bn' ? toBengaliNumber(mins) : mins}
                </span>
                <span className="text-[9.5px] font-bold text-white/80 block mt-1">
                    {language === 'bn' ? 'মিনিট' : 'Min'}
                </span>
            </div>
            <div className="bg-black/30 backdrop-blur-sm rounded-2xl py-2 px-1.5 border border-amber-200/20 text-center shadow-inner">
                <span className="text-xl sm:text-2xl font-black font-mono leading-none block text-[#FDE68A] tabular-nums">
                    {language === 'bn' ? toBengaliNumber(secs) : secs}
                </span>
                <span className="text-[9.5px] font-bold text-white/80 block mt-1">
                    {language === 'bn' ? 'সেকেন্ড' : 'Sec'}
                </span>
            </div>
        </div>
    );
});

const RamadanEidSmartCard = memo(({ fajrTime, maghribTime, language = 'bn', dateKey }) => {
    const state = useMemo(() => getDynamicRamadanEidState(new Date()), [dateKey]);

    const todayLabel = useMemo(
        () => formatFullEventDateWithHijri(new Date(), state.todayHijri.year, language),
        [state.todayHijri.year, language, dateKey]
    );

    const nextRamadanLabel = useMemo(
        () => formatFullEventDateWithHijri(state.nextRamadan.date, state.nextRamadan.hijriYear, language),
        [state.nextRamadan.date, state.nextRamadan.hijriYear, language]
    );

    const eidFitrShortDate = useMemo(
        () => formatCompactEventDate(state.nextEidFitr.date, language),
        [state.nextEidFitr.date, language]
    );

    const eidAdhaShortDate = useMemo(
        () => formatCompactEventDate(state.nextEidAdha.date, language),
        [state.nextEidAdha.date, language]
    );

    const isEidToday = state.isEidFitrToday || state.isEidAdhaToday;

    return (
        <div
            style={{ border: '1px solid rgba(245, 197, 99, 0.28)' }}
            className="prayer-hero-animated p-4 sm:p-5 rounded-[2rem] text-white shadow-xl shadow-slate-950/50 relative overflow-hidden h-full flex flex-col justify-between"
        >
            {/* Matching Islamic Animated Background Layer (z-0, pointer-events-none) */}
            <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden="true">
                <div
                    style={{ background: 'radial-gradient(ellipse at 50% -10%, rgba(245, 197, 99, 0.22) 0%, rgba(212, 175, 55, 0.06) 45%, transparent 72%)' }}
                    className="absolute inset-0"
                />
                <svg className="absolute inset-0 w-full h-full opacity-[0.075]" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                        <pattern id="ramadanStarPattern" width="44" height="44" patternUnits="userSpaceOnUse">
                            <path d="M22 4L26 16L38 16L28 23L32 35L22 28L12 35L16 23L6 16L18 16Z" fill="none" stroke="#F5C563" strokeWidth="0.7" />
                            <rect x="15" y="15" width="14" height="14" transform="rotate(45 22 22)" fill="none" stroke="#F5C563" strokeWidth="0.55" />
                        </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#ramadanStarPattern)" />
                </svg>

                {/* Twinkling Subtle Stars */}
                <span className="islamic-star-twinkle absolute top-14 left-[22%] w-1 h-1 rounded-full bg-[#FDE68A]" style={{ animationDelay: '0.2s', animationDuration: '3.7s' }} />
                <span className="islamic-star-twinkle absolute top-12 right-[28%] w-[3px] h-[3px] rounded-full bg-white" style={{ animationDelay: '1.2s', animationDuration: '4.3s' }} />
                <span className="islamic-star-twinkle absolute top-24 left-[12%] w-[2.5px] h-[2.5px] rounded-full bg-amber-100" style={{ animationDelay: '2.1s', animationDuration: '3.5s' }} />
                <span className="islamic-star-twinkle absolute top-20 right-[14%] w-1 h-1 rounded-full bg-[#FDE68A]" style={{ animationDelay: '0.8s', animationDuration: '4.1s' }} />
                <span className="islamic-star-twinkle absolute top-10 left-[44%] w-[2.5px] h-[2.5px] rounded-full bg-white/90" style={{ animationDelay: '1.7s', animationDuration: '4.6s' }} />

                {/* Swaying Golden Lantern */}
                <div className="islamic-lantern-sway absolute top-10 left-3.5 opacity-80">
                    <svg width="24" height="52" viewBox="0 0 24 52" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <line x1="12" y1="0" x2="12" y2="12" stroke="#F5C563" strokeWidth="1.2" strokeOpacity="0.85" />
                        <path d="M8.5 14.5C8.5 12.6 10.1 11.2 12 11.2C13.9 11.2 15.5 12.6 15.5 14.5H8.5Z" fill="#D4AF37" />
                        <path d="M6.5 15.5H17.5L15.5 34.5H8.5L6.5 15.5Z" fill="#F5C563" fillOpacity="0.22" stroke="#F5C563" strokeWidth="1.2" />
                        <ellipse cx="12" cy="25" rx="2.6" ry="5.5" fill="#FDE68A" fillOpacity="0.85" />
                        <path d="M8 35H16L13.5 39H10.5L8 35Z" fill="#D4AF37" />
                        <circle cx="12" cy="41.5" r="1.4" fill="#FDE68A" />
                    </svg>
                </div>

                {/* Glowing Golden Crescent */}
                <div className="islamic-crescent-glow absolute top-11 right-4">
                    <svg width="26" height="26" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M16.8 4.2C12 4.2 8.2 8.2 8.5 13.1C8.8 17.5 12.5 21 16.9 21.2C19.1 21.3 21.1 20.5 22.6 19.2C20.5 19.6 18.2 18.8 16.6 17.2C14.3 14.9 14.2 11.1 16.1 8.6C17 7.4 18.3 6.5 19.7 6C18.9 4.8 17.9 4.2 16.8 4.2Z" fill="#F5C563" />
                    </svg>
                </div>

                {/* Subtle Mosque Silhouette */}
                <svg className="absolute bottom-0 inset-x-0 w-full h-20 opacity-[0.11]" viewBox="0 0 400 80" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M0 80V64H34V34L39 20L44 34V64H74C78 46 95 34 114 34C133 34 150 46 154 64H168C174 36 192 22 200 16C208 22 226 36 232 64H246C250 46 267 34 286 34C305 34 322 46 326 64H356V34L361 20L366 34V64H400V80H0Z" fill="#F5C563" />
                </svg>

                <div className="absolute inset-0 bg-black/15" />
            </div>

            {/* Foreground Content (z-10) */}
            <div className="relative z-10 flex flex-col justify-between h-full space-y-2.5">
                {/* Top Strip: Today's Date/Hijri Pill + Moon Sighting Tag */}
                <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center px-2.5 py-1 bg-black/30 backdrop-blur-sm rounded-full border border-amber-200/20 text-[10px] sm:text-[11px] font-bold text-white/95 truncate max-w-[66%]">
                        {todayLabel}
                    </span>

                    <span className={`inline-flex items-center px-2 py-1 rounded-full border text-[9.5px] sm:text-[10px] font-black shrink-0 ${
                        isEidToday
                            ? 'bg-amber-400/25 border-amber-300/60 text-[#FDE68A]'
                            : 'bg-black/30 border-amber-200/20 text-[#FDE68A]/90'
                    }`}>
                        {isEidToday
                            ? (language === 'bn' ? 'ঈদ মোবারক' : 'Eid Mubarak')
                            : (language === 'bn' ? 'চাঁদ দেখার সাপেক্ষে' : 'Subject to moon')}
                    </span>
                </div>

                {state.isRamadan ? (
                    /* ==================================================== */
                    /* MODE B: ACTIVE RAMADAN (Hijri Month 9)               */
                    /* ==================================================== */
                    <>
                        <div className="flex flex-col items-center text-center py-0.5">
                            <span className="text-[11px] font-bold text-[#FDE68A]/90 tracking-wide">
                                {language === 'bn' ? 'পবিত্র মাহে রমজান' : 'Holy Month of Ramadan'}
                            </span>
                            <h2
                                style={{ fontFamily: WAQT_NAME_FONT, textShadow: '0 2px 10px rgba(0,0,0,0.45)' }}
                                className="text-3xl sm:text-4xl font-bold text-white leading-tight mt-0.5 mb-1"
                            >
                                {language === 'bn'
                                    ? `${getBengaliOrdinal(state.ramadanDay)} রমজান`
                                    : `${getEnglishOrdinal(state.ramadanDay)} Ramadan`}
                            </h2>

                            <IsolatedCountdown
                                mode="active_ramadan"
                                fajrTime={fajrTime}
                                maghribTime={maghribTime}
                                language={language}
                            />
                        </div>

                        {/* Bottom Sehri & Iftar Single-Line Boxes (English Digits) */}
                        <div className="space-y-1.5 pt-2 border-t border-amber-200/20">
                            <div className="grid grid-cols-2 gap-2">
                                <div className="bg-black/30 backdrop-blur-sm rounded-2xl px-2.5 py-2 border border-amber-200/20 flex items-center justify-between gap-1 whitespace-nowrap overflow-hidden min-h-[38px]">
                                    <span className="text-[10.5px] sm:text-xs font-bold text-white/90 whitespace-nowrap shrink-0">
                                        {language === 'bn' ? 'সেহরির শেষ:' : 'Sehri Ends:'}
                                    </span>
                                    <span className="text-[11.5px] sm:text-sm font-black font-sans text-white whitespace-nowrap tabular-nums">
                                        {formatEnglishTime(fajrTime)}
                                    </span>
                                </div>
                                <div className="bg-black/30 backdrop-blur-sm rounded-2xl px-2.5 py-2 border border-amber-200/20 flex items-center justify-between gap-1 whitespace-nowrap overflow-hidden min-h-[38px]">
                                    <span className="text-[10.5px] sm:text-xs font-bold text-white/90 whitespace-nowrap shrink-0">
                                        {language === 'bn' ? 'ইফতার:' : 'Iftar:'}
                                    </span>
                                    <span className="text-[11.5px] sm:text-sm font-black font-sans text-[#FDE68A] whitespace-nowrap tabular-nums">
                                        {formatEnglishTime(maghribTime)}
                                    </span>
                                </div>
                            </div>

                            {/* Upcoming Eid-ul-Fitr subtle strip */}
                            <p className="text-[10.5px] text-center font-bold text-[#FDE68A]/90 truncate px-1">
                                {language === 'bn'
                                    ? `আসন্ন পবিত্র ঈদুল ফিতর: ${eidFitrShortDate} (${toBengaliNumber(state.nextEidFitr.daysLeft)} দিন বাকি)`
                                    : `Upcoming Eid ul-Fitr: ${eidFitrShortDate} (${state.nextEidFitr.daysLeft} days left)`}
                            </p>
                        </div>
                    </>
                ) : (
                    /* ==================================================== */
                    /* MODE A: UPCOMING RAMADAN & EID                       */
                    /* ==================================================== */
                    <>
                        <div className="flex flex-col items-center text-center py-0.5">
                            <h2
                                style={{ fontFamily: WAQT_NAME_FONT, textShadow: '0 2px 10px rgba(0,0,0,0.45)' }}
                                className="text-2xl sm:text-[26px] font-bold text-white leading-tight tracking-wide"
                            >
                                {language === 'bn' ? 'আসন্ন পবিত্র মাহে রমজান' : 'Upcoming Holy Ramadan'}
                            </h2>
                            <span
                                style={{ textShadow: '0 1px 4px rgba(0,0,0,0.45)' }}
                                className="text-[10.5px] sm:text-xs font-bold text-[#FDE68A]/95 mt-0.5 mb-2.5 block px-1 truncate max-w-full"
                            >
                                {language === 'bn' ? `সম্ভাব্য শুরু: ${nextRamadanLabel}` : `Est. Start: ${nextRamadanLabel}`}
                            </span>

                            <IsolatedCountdown
                                mode="upcoming_ramadan"
                                targetTimestamp={state.nextRamadan.date.getTime()}
                                language={language}
                            />
                        </div>

                        {/* Bottom 2-Column Upcoming Eid ul-Fitr & Eid ul-Adha Boxes */}
                        <div className="grid grid-cols-2 gap-2 w-full pt-2 border-t border-amber-200/20">
                            <div className="bg-black/30 backdrop-blur-sm rounded-2xl px-2.5 py-2 border border-amber-200/20 flex flex-col justify-center min-w-0">
                                <div className="flex items-center justify-between gap-1">
                                    <span className="text-[10px] sm:text-[11px] font-black text-[#FDE68A] truncate">
                                        {language === 'bn' ? 'পবিত্র ঈদুল ফিতর' : 'Eid ul-Fitr'}
                                    </span>
                                    <span className="text-[9.5px] font-black text-emerald-300 whitespace-nowrap shrink-0">
                                        {state.isEidFitrToday
                                            ? (language === 'bn' ? 'আজ ঈদ!' : 'Today!')
                                            : (language === 'bn' ? `${toBengaliNumber(state.nextEidFitr.daysLeft)} দিন` : `${state.nextEidFitr.daysLeft}d`)}
                                    </span>
                                </div>
                                <span className="text-[10px] font-bold text-white/90 truncate mt-0.5">
                                    {eidFitrShortDate}
                                </span>
                            </div>

                            <div className="bg-black/30 backdrop-blur-sm rounded-2xl px-2.5 py-2 border border-amber-200/20 flex flex-col justify-center min-w-0">
                                <div className="flex items-center justify-between gap-1">
                                    <span className="text-[10px] sm:text-[11px] font-black text-[#FDE68A] truncate">
                                        {language === 'bn' ? 'পবিত্র ঈদুল আযহা' : 'Eid ul-Adha'}
                                    </span>
                                    <span className="text-[9.5px] font-black text-sky-300 whitespace-nowrap shrink-0">
                                        {state.isEidAdhaToday
                                            ? (language === 'bn' ? 'আজ ঈদ!' : 'Today!')
                                            : (language === 'bn' ? `${toBengaliNumber(state.nextEidAdha.daysLeft)} দিন` : `${state.nextEidAdha.daysLeft}d`)}
                                    </span>
                                </div>
                                <span className="text-[10px] font-bold text-white/90 truncate mt-0.5">
                                    {eidAdhaShortDate}
                                </span>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
});

export default RamadanEidSmartCard;
