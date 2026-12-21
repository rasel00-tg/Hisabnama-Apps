import React, { useMemo, memo } from 'react';
import { Bell, BellOff, Sliders } from 'lucide-react';
import { toBengaliNumber } from '../utils/bengaliUtils';
import { getDynamicRamadanEidState, getBengaliOrdinal, getEnglishOrdinal } from '../utils/hijriCalendarUtils';
import { resolveEffectiveRamadanDayTimes } from '../utils/notificationService';

// Global offline Hind Siliguri font stack
const WAQT_NAME_FONT = "'Anek Bangla', sans-serif";

// Realistic Colorful Sehri Crescent & Lantern SVG
export const SehriLanternColorIcon = ({ size = 28 }) => (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="2.5" y="3" width="27" height="26" rx="7" fill="#1E1B4B" />
        <path d="M12.5 7.5C9.4 7.5 7 10 7.2 13.1C7.4 15.8 9.7 17.9 12.4 18C13.7 18.1 14.9 17.6 15.8 16.8C14.5 17 13.1 16.5 12.1 15.6C10.7 14.2 10.6 11.9 11.8 10.3C12.3 9.5 13.1 9 14 8.7C13.6 7.9 13.1 7.5 12.5 7.5Z" fill="#FDE047" />
        <line x1="21.5" y1="5" x2="21.5" y2="10.5" stroke="#F5C563" strokeWidth="1.4" />
        <path d="M18.2 11.5H24.8L23.5 23.5H19.5L18.2 11.5Z" fill="#F59E0B" fillOpacity="0.3" stroke="#FDE047" strokeWidth="1.4" />
        <ellipse cx="21.5" cy="17.5" rx="1.8" ry="3.6" fill="#FDE68A" />
        <rect x="19" y="23.5" width="5" height="2" rx="1" fill="#D4AF37" />
    </svg>
);

// Realistic Colorful Iftar Sunset & Dates Bowl SVG
export const IftarSunsetColorIcon = ({ size = 28 }) => (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="2.5" y="3" width="27" height="26" rx="7" fill="#FFF1F2" />
        <path d="M8.5 16.5C8.5 12.6 11.9 9.5 16 9.5C20.1 9.5 23.5 12.6 23.5 16.5H8.5Z" fill="#F97316" />
        <path d="M11.5 16.5C11.5 14.1 13.5 12.2 16 12.2C18.5 12.2 20.5 14.1 20.5 16.5H11.5Z" fill="#FDE047" />
        <ellipse cx="13" cy="19.8" rx="3" ry="1.8" fill="#7C2D12" />
        <ellipse cx="19" cy="19.8" rx="3" ry="1.8" fill="#9A3412" />
        <ellipse cx="16" cy="18.2" rx="2.8" ry="1.7" fill="#B45309" />
        <path d="M8 20.5H24C23.5 24.2 20.2 26.5 16 26.5C11.8 26.5 8.5 24.2 8 20.5Z" fill="#E11D48" />
        <rect x="12.5" y="22.4" width="7" height="1.4" rx="0.7" fill="#FDE68A" />
    </svg>
);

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

const parseHHMM = (hhmm) => {
    if (!hhmm) return null;
    const [h, m] = hhmm.split(':').map((n) => parseInt(n, 10));
    if (isNaN(h) || isNaN(m)) return null;
    const d = new Date();
    d.setHours(h, m, 0, 0);
    return d;
};

const RamadanSchedulePanel = memo(({
    ramadanSettings,
    autoFajr,
    autoMaghrib,
    districtName,
    language = 'bn',
    dateKey,
    onToggleSehriReminder,
    onToggleIftarReminder,
    onOpenCustomTimerPage,
}) => {
    const state = useMemo(() => getDynamicRamadanEidState(new Date()), [dateKey]);
    const activeDayNum = state.isRamadan ? state.ramadanDay : 1;

    const {
        sehriDate: effectiveSehriDate,
        iftarDate: effectiveIftarDate,
        isCustomSehri,
        isCustomIftar,
    } = useMemo(
        () => resolveEffectiveRamadanDayTimes(ramadanSettings, activeDayNum, new Date(), autoFajr, autoMaghrib),
        [ramadanSettings, activeDayNum, autoFajr, autoMaghrib, dateKey]
    );

    const sehriTimeStr = formatEnglishTime(effectiveSehriDate);
    const iftarTimeStr = formatEnglishTime(effectiveIftarDate);

    const isSehriRemActive = state.isRamadan && ramadanSettings.sehriReminderEnabled;
    const isIftarRemActive = state.isRamadan && ramadanSettings.iftarReminderEnabled;

    const sehriReminderLabel = isSehriRemActive
        ? (ramadanSettings.sehriReminderType === 'custom_time'
            ? (language === 'bn' ? `রিমাইন্ডার: ${formatEnglishTime(parseHHMM(ramadanSettings.sehriCustomReminderTime))}` : `Alert: ${formatEnglishTime(parseHHMM(ramadanSettings.sehriCustomReminderTime))}`)
            : (language === 'bn' ? `${toBengaliNumber(ramadanSettings.sehriMinutesBefore)} মিনিট আগে অ্যালার্ট চালু` : `${ramadanSettings.sehriMinutesBefore} min before alert ON`))
        : (!state.isRamadan
            ? (language === 'bn' ? 'রমজান শুরু হলে রিমাইন্ডার চালু হবে' : 'Unlocks when Ramadan starts')
            : (language === 'bn' ? 'সেহরি রিমাইন্ডার বন্ধ আছে' : 'Sehri reminder OFF'));

    const iftarReminderLabel = isIftarRemActive
        ? (ramadanSettings.iftarReminderType === 'custom_time'
            ? (language === 'bn' ? `রিমাইন্ডার: ${formatEnglishTime(parseHHMM(ramadanSettings.iftarCustomReminderTime))}` : `Alert: ${formatEnglishTime(parseHHMM(ramadanSettings.iftarCustomReminderTime))}`)
            : (language === 'bn' ? `${toBengaliNumber(ramadanSettings.iftarMinutesBefore)} মিনিট আগে অ্যালার্ট চালু` : `${ramadanSettings.iftarMinutesBefore} min before alert ON`))
        : (!state.isRamadan
            ? (language === 'bn' ? 'রমজান শুরু হলে রিমাইন্ডার চালু হবে' : 'Unlocks when Ramadan starts')
            : (language === 'bn' ? 'ইফতার রিমাইন্ডার বন্ধ আছে' : 'Iftar reminder OFF'));

    return (
        <div className="space-y-3 pb-4">
            {/* Section Title Row */}
            <div className="flex items-center justify-between px-1">
                <h3 className="text-xs font-black text-emerald-800 dark:text-emerald-400 uppercase tracking-wider">
                    {language === 'bn' ? 'রমজান সময়সূচি ও রিমাইন্ডার' : 'Ramadan Schedule & Reminders'}
                </h3>
                <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400">
                    {districtName}
                </span>
            </div>

            {/* Auto Status Banner: "রমজান শুরু হয়নি" vs Active Ramadan */}
            {state.isRamadan ? (
                <div className="p-3 rounded-2xl bg-gradient-to-r from-emerald-600/15 via-teal-600/15 to-cyan-600/15 dark:from-emerald-950/50 dark:to-teal-950/50 border border-emerald-400/40 dark:border-emerald-700/50 flex items-center justify-between gap-2">
                    <div className="flex items-center space-x-2 min-w-0">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                        <span
                            style={{ fontFamily: WAQT_NAME_FONT }}
                            className="text-sm sm:text-base font-bold text-emerald-900 dark:text-emerald-200 truncate"
                        >
                            {language === 'bn'
                                ? `আজকের সেহরি ও ইফতার — ${getBengaliOrdinal(state.ramadanDay)} রমজান`
                                : `Today's Sehri & Iftar — ${getEnglishOrdinal(state.ramadanDay)} Ramadan`}
                        </span>
                    </div>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-600 text-white shrink-0">
                        {language === 'bn' ? 'চলমান' : 'Active'}
                    </span>
                </div>
            ) : (
                <div className="p-3 rounded-2xl bg-gradient-to-r from-amber-500/15 via-amber-400/10 to-teal-500/15 dark:from-amber-950/40 dark:to-teal-950/40 border border-amber-400/45 dark:border-amber-700/50 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                        <div className="flex items-center space-x-1.5">
                            <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                            <span
                                style={{ fontFamily: WAQT_NAME_FONT }}
                                className="text-sm sm:text-base font-bold text-amber-900 dark:text-amber-200"
                            >
                                {language === 'bn' ? 'রমজান শুরু হয়নি' : 'Ramadan has not started yet'}
                            </span>
                        </div>
                        <p className="text-[11px] font-semibold text-teal-800/85 dark:text-teal-200/80 mt-0.5">
                            {language === 'bn'
                                ? 'আগে থেকেই সেহরি-ইফতারের সময় ও রিমাইন্ডার সেট করে রাখতে পারেন'
                                : 'You can preview district times and pre-set reminders now'}
                        </p>
                    </div>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-900 dark:text-amber-200 border border-amber-400/40 whitespace-nowrap shrink-0">
                        {language === 'bn' ? `${toBengaliNumber(state.nextRamadan.daysLeft)} দিন বাকি` : `${state.nextRamadan.daysLeft}d left`}
                    </span>
                </div>
            )}

            {/* 1. Sehri Time Card */}
            <div className="p-3.5 sm:p-4 rounded-2xl bg-indigo-50/85 dark:bg-indigo-950/30 border border-indigo-200/80 dark:border-indigo-800/50 border-l-4 border-l-indigo-500 shadow-xs space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center space-x-3 min-w-0">
                        <div className="w-11 h-11 rounded-2xl bg-white/95 dark:bg-gray-900/90 border border-white/80 dark:border-gray-700/70 flex items-center justify-center shadow-xs shrink-0">
                            <SehriLanternColorIcon size={28} />
                        </div>
                        <div className="min-w-0">
                            <div className="flex items-center space-x-1.5">
                                <span
                                    style={{ fontFamily: WAQT_NAME_FONT }}
                                    className="font-bold text-lg text-indigo-950 dark:text-indigo-100 leading-tight truncate"
                                >
                                    {language === 'bn' ? 'সেহরির শেষ সময়' : 'Sehri Ends'}
                                </span>
                                {isCustomSehri && (
                                    <span className="text-[9.5px] font-black px-1.5 py-0.5 rounded-md bg-indigo-600 text-white shrink-0">
                                        {language === 'bn' ? 'কাস্টম' : 'Custom'}
                                    </span>
                                )}
                            </div>
                            <span className="text-[11px] font-semibold text-indigo-700/80 dark:text-indigo-300/80 block truncate">
                                {sehriReminderLabel}
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0">
                        <span className="font-black text-base sm:text-lg font-sans text-indigo-900 dark:text-indigo-200 tabular-nums whitespace-nowrap">
                            {sehriTimeStr}
                        </span>
                        <button
                            type="button"
                            onClick={onToggleSehriReminder}
                            style={{ touchAction: 'manipulation' }}
                            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-transform active:scale-90 cursor-pointer border ${
                                isSehriRemActive
                                    ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm shadow-indigo-600/30'
                                    : 'bg-white/90 dark:bg-gray-900 text-gray-400 border-gray-200 dark:border-gray-700'
                            }`}
                            aria-label={language === 'bn' ? 'সেহরি রিমাইন্ডার চালু/বন্ধ' : 'Toggle Sehri reminder'}
                        >
                            {isSehriRemActive ? <Bell size={16} /> : <BellOff size={16} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* 2. Iftar Time Card */}
            <div className="p-3.5 sm:p-4 rounded-2xl bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 border-l-4 border-l-orange-500 shadow-xs space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center space-x-3 min-w-0">
                        <div className="w-11 h-11 rounded-2xl bg-white/95 dark:bg-gray-900/90 border border-white/80 dark:border-gray-700/70 flex items-center justify-center shadow-xs shrink-0">
                            <IftarSunsetColorIcon size={28} />
                        </div>
                        <div className="min-w-0">
                            <div className="flex items-center space-x-1.5">
                                <span
                                    style={{ fontFamily: WAQT_NAME_FONT }}
                                    className="font-bold text-lg text-amber-950 dark:text-amber-100 leading-tight truncate"
                                >
                                    {language === 'bn' ? 'ইফতারের সময়' : 'Iftar Time'}
                                </span>
                                {isCustomIftar && (
                                    <span className="text-[9.5px] font-black px-1.5 py-0.5 rounded-md bg-orange-600 text-white shrink-0">
                                        {language === 'bn' ? 'কাস্টম' : 'Custom'}
                                    </span>
                                )}
                            </div>
                            <span className="text-[11px] font-semibold text-amber-800/80 dark:text-amber-300/80 block truncate">
                                {iftarReminderLabel}
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0">
                        <span className="font-black text-base sm:text-lg font-sans text-orange-800 dark:text-amber-200 tabular-nums whitespace-nowrap">
                            {iftarTimeStr}
                        </span>
                        <button
                            type="button"
                            onClick={onToggleIftarReminder}
                            style={{ touchAction: 'manipulation' }}
                            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-transform active:scale-90 cursor-pointer border ${
                                isIftarRemActive
                                    ? 'bg-orange-600 text-white border-orange-500 shadow-sm shadow-orange-600/30'
                                    : 'bg-white/90 dark:bg-gray-900 text-gray-400 border-gray-200 dark:border-gray-700'
                            }`}
                            aria-label={language === 'bn' ? 'ইফতার রিমাইন্ডার চালু/বন্ধ' : 'Toggle Iftar reminder'}
                        >
                            {isIftarRemActive ? <Bell size={16} /> : <BellOff size={16} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* 3. Open Full-Page Custom Ramadan Timer & Reminder Setup Button */}
            <button
                type="button"
                onClick={onOpenCustomTimerPage}
                style={{ touchAction: 'manipulation' }}
                className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-teal-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 active:scale-[0.98] text-white font-black text-sm shadow-lg shadow-teal-600/25 flex items-center justify-center space-x-2 transition-transform duration-75 cursor-pointer"
            >
                <Sliders size={17} />
                <span>{language === 'bn' ? 'কাস্টম সময় ও রিমাইন্ডার সেট করুন' : 'Set Custom Times & Reminders'}</span>
            </button>
        </div>
    );
});

export default RamadanSchedulePanel;
