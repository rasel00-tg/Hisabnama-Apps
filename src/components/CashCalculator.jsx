import React, { useState, useContext, useCallback, useMemo, useEffect, useRef, memo } from 'react';
import { RotateCcw, Share2, Delete, ChevronDown, ChevronLeft, ChevronRight, Check, Lock, Copy, Send, X, Grid, Banknote, AlertTriangle, Clock, Trash2, Eye, Save, BookmarkCheck, Calendar, Download, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Share } from '@capacitor/share';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import * as htmlToImage from 'html-to-image';
import html2canvas from 'html2canvas';
import { toBengaliNumber, formatBengaliFullDateTime, amountInWords, getBanglaDate } from '../utils/bengaliUtils';
import { notes } from '../data/notes';
import { AppContext } from '../context/AppContext';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

// Consistent live timer font stack ensuring 100% flawless Unicode Bengali numbers and Latin text
const TIMER_FONT_FAMILY = "'Hind Siliguri', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

// Color-coded palettes for each note
const NOTE_ROW_PALETTES = {
    1000: {
        card: 'bg-rose-50/85 dark:bg-rose-950/30 border-rose-200/90 dark:border-rose-800/50 hover:border-rose-300',
        text: 'text-rose-950 dark:text-rose-100',
        input: 'bg-rose-100/70 dark:bg-rose-900/40 text-rose-900 dark:text-rose-100',
        subtotal: 'text-rose-600 dark:text-rose-400'
    },
    200: {
        card: 'bg-amber-50/85 dark:bg-amber-950/30 border-amber-200/90 dark:border-amber-800/50 hover:border-amber-300',
        text: 'text-amber-950 dark:text-amber-100',
        input: 'bg-amber-100/70 dark:bg-amber-900/40 text-amber-900 dark:text-amber-100',
        subtotal: 'text-amber-600 dark:text-amber-400'
    },
    500: {
        card: 'bg-emerald-50/85 dark:bg-emerald-950/30 border-emerald-200/90 dark:border-emerald-800/50 hover:border-emerald-300',
        text: 'text-emerald-950 dark:text-emerald-100',
        input: 'bg-emerald-100/70 dark:bg-emerald-900/40 text-emerald-900 dark:text-emerald-100',
        subtotal: 'text-emerald-600 dark:text-emerald-400'
    },
    100: {
        card: 'bg-sky-50/85 dark:bg-sky-950/30 border-sky-200/90 dark:border-sky-800/50 hover:border-sky-300',
        text: 'text-sky-950 dark:text-sky-100',
        input: 'bg-sky-100/70 dark:bg-sky-900/40 text-sky-900 dark:text-sky-100',
        subtotal: 'text-sky-600 dark:text-sky-400'
    },
    50: {
        card: 'bg-purple-50/85 dark:bg-purple-950/30 border-purple-200/90 dark:border-purple-800/50 hover:border-purple-300',
        text: 'text-purple-950 dark:text-purple-100',
        input: 'bg-purple-100/70 dark:bg-purple-900/40 text-purple-900 dark:text-purple-100',
        subtotal: 'text-purple-600 dark:text-purple-400'
    },
    20: {
        card: 'bg-teal-50/85 dark:bg-teal-950/30 border-teal-200/90 dark:border-teal-800/50 hover:border-teal-300',
        text: 'text-teal-950 dark:text-teal-100',
        input: 'bg-teal-100/70 dark:bg-teal-900/40 text-teal-900 dark:text-teal-100',
        subtotal: 'text-teal-600 dark:text-teal-400'
    },
    10: {
        card: 'bg-pink-50/85 dark:bg-pink-950/30 border-pink-200/90 dark:border-pink-800/50 hover:border-pink-300',
        text: 'text-pink-950 dark:text-pink-100',
        input: 'bg-pink-100/70 dark:bg-pink-900/40 text-pink-900 dark:text-pink-100',
        subtotal: 'text-pink-600 dark:text-pink-400'
    },
    5: {
        card: 'bg-orange-50/85 dark:bg-orange-950/30 border-orange-200/90 dark:border-orange-800/50 hover:border-orange-300',
        text: 'text-orange-950 dark:text-orange-100',
        input: 'bg-orange-100/70 dark:bg-orange-900/40 text-orange-900 dark:text-orange-100',
        subtotal: 'text-orange-600 dark:text-orange-400'
    },
    2: {
        card: 'bg-lime-50/85 dark:bg-lime-950/30 border-lime-200/90 dark:border-lime-800/50 hover:border-lime-300',
        text: 'text-lime-950 dark:text-lime-100',
        input: 'bg-lime-100/70 dark:bg-lime-900/40 text-lime-900 dark:text-lime-100',
        subtotal: 'text-lime-700 dark:text-lime-400'
    },
    1: {
        card: 'bg-indigo-50/85 dark:bg-indigo-950/30 border-indigo-200/90 dark:border-indigo-800/50 hover:border-indigo-300',
        text: 'text-indigo-950 dark:text-indigo-100',
        input: 'bg-indigo-100/70 dark:bg-indigo-900/40 text-indigo-900 dark:text-indigo-100',
        subtotal: 'text-indigo-600 dark:text-indigo-400'
    }
};

// Memoized Color-Coded Single-Column NoteCard Component
const NoteCardItem = memo(({ note, isFocused, noteCount, subtotal, language, onSelect }) => {
    const palette = NOTE_ROW_PALETTES[note.value] || {
        card: 'bg-white dark:bg-gray-900 border-slate-200/70 dark:border-gray-800 hover:border-slate-300',
        text: 'text-slate-900 dark:text-white',
        input: 'bg-[#EEF2F6] dark:bg-gray-800 text-slate-700 dark:text-gray-200',
        subtotal: 'text-slate-500 dark:text-slate-400'
    };

    // All mathematical numbers strictly in English Digits (0, 1, 2, 3...)
    const displayNoteValue = note.value;
    const displayCount = noteCount === '' ? '' : String(noteCount);
    const displaySubtotal = `৳ ${subtotal.toLocaleString('en-US')}`;

    return (
        <div
            onClick={() => onSelect(note.value)}
            style={{ fontFamily: TIMER_FONT_FAMILY }}
            className={`cursor-pointer transition-all duration-200 rounded-2xl py-2 px-3 sm:px-3.5 border flex items-center justify-between shadow-2xs hover:shadow-xs font-siliguri ${palette.card} ${
                isFocused
                    ? 'border-2 border-emerald-500 dark:border-emerald-400 ring-4 ring-emerald-500/25 shadow-lg shadow-emerald-500/10 scale-[1.015]'
                    : 'border-slate-200/80 dark:border-gray-800'
            }`}
        >
            {/* (a) Note Image (w-16 h-9, High Resolution) + (b) Note Value (Always English) */}
            <div className="flex items-center space-x-2.5 sm:space-x-3 shrink-0 min-w-0">
                <div className="w-16 h-9 min-w-[64px] max-w-[64px] h-[36px] min-h-[36px] max-h-[36px] bg-white/90 dark:bg-gray-800/90 rounded-md overflow-hidden flex items-center justify-center shrink-0 border border-slate-200/70 dark:border-gray-700/70 shadow-2xs">
                    <img
                        src={note.image}
                        alt={note.label}
                        style={{
                            imageRendering: '-webkit-optimize-contrast',
                            transform: 'translateZ(0)',
                            backfaceVisibility: 'hidden'
                        }}
                        className="w-full h-full object-contain p-0.5 shrink-0"
                        onError={(e) => {
                            if (!e.target.dataset.triedFallback) {
                                e.target.dataset.triedFallback = 'true';
                                e.target.src = note.image.startsWith('/') ? note.image.substring(1) : `/${note.image}`;
                            }
                        }}
                    />
                </div>
                <span
                    style={{ fontFamily: TIMER_FONT_FAMILY }}
                    className={`text-lg sm:text-xl font-bold whitespace-nowrap tracking-wide leading-tight ${palette.text}`}
                >
                    {displayNoteValue}
                </span>
            </div>

            {/* (c) Capsule Input Box + (d) Sub-Total Amount */}
            <div className="flex items-center space-x-2.5 sm:space-x-3 shrink-0">
                {/* Soft-Grey / Themed Input Capsule */}
                <input
                    readOnly
                    inputMode="none"
                    type="text"
                    placeholder="0"
                    value={displayCount}
                    style={{ fontFamily: TIMER_FONT_FAMILY }}
                    className={`rounded-xl px-3 sm:px-4 py-1.5 sm:py-2 text-center font-bold w-20 sm:w-24 text-sm sm:text-base border transition-all cursor-pointer focus:outline-none tabular-nums leading-tight ${
                        isFocused
                            ? 'border-emerald-500 ring-2 ring-emerald-500/40 text-emerald-700 dark:text-emerald-300 bg-white dark:bg-gray-900 shadow-sm'
                            : `border-transparent ${palette.input}`
                    }`}
                />

                {/* Sub-Total Amount Display on far right */}
                <div className="min-w-[64px] sm:min-w-[78px] text-right">
                    <span 
                        style={{ fontFamily: TIMER_FONT_FAMILY }}
                        className={`font-semibold text-sm sm:text-base whitespace-nowrap block truncate tabular-nums leading-tight ${palette.subtotal}`}
                    >
                        {displaySubtotal}
                    </span>
                </div>
            </div>
        </div>
    );
});

const HISTORY_STORAGE_KEY = 'amar_hisab_cash_calculator_history';

const CashCalculator = ({ onOpenHistory }) => {
    const { language } = useContext(AppContext);
    const [counts, setCounts] = useState({});
    const [focusedNote, setFocusedNote] = useState(null);
    const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
    const [isResetting, setIsResetting] = useState(false);
    const [showShareModal, setShowShareModal] = useState(false);
    const [showEmptyAlertModal, setShowEmptyAlertModal] = useState(false);
    const [showNoteSelectorModal, setShowNoteSelectorModal] = useState(false);
    const [copied, setCopied] = useState(false);
    const [historyList, setHistoryList] = useState([]);
    const [selectedHistoryDetail, setSelectedHistoryDetail] = useState(null);
    const [historyToDelete, setHistoryToDelete] = useState(null);
    const [historySavedToast, setHistorySavedToast] = useState(false);
    const [downloadToast, setDownloadToast] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);
    const [isCurrentCalculationSaved, setIsCurrentCalculationSaved] = useState(false);
    const [showDuplicateSaveAlertModal, setShowDuplicateSaveAlertModal] = useState(false);
    const [time, setTime] = useState(new Date());
    const exportRef = useRef(null);

    // Digital Clock Timer
    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const formattedTime = useMemo(() => {
        return time.toLocaleTimeString(language === 'en' ? 'en-US' : 'bn-BD', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true
        });
    }, [time, language]);

    // Auto-Delete Logic: 30 days retention on component load (deferred to avoid mount lag)
    useEffect(() => {
        const timer = setTimeout(() => {
            try {
                const rawData = localStorage.getItem(HISTORY_STORAGE_KEY);
                if (rawData) {
                    const parsed = JSON.parse(rawData);
                    const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
                    const now = Date.now();
                    const validEntries = parsed.filter((item) => (now - item.timestamp) < THIRTY_DAYS_MS);
                    setHistoryList(validEntries);
                    if (validEntries.length !== parsed.length) {
                        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(validEntries));
                    }
                }
            } catch (err) {
                console.error('History load error:', err);
            }
        }, 0);
        return () => clearTimeout(timer);
    }, []);

    const triggerHaptic = useCallback(async () => {
        try {
            await Haptics.impact({ style: ImpactStyle.Light });
        } catch (e) {
            if (window.navigator.vibrate) {
                window.navigator.vibrate(10);
            }
        }
    }, []);

    const handleSelectNote = useCallback((val) => {
        triggerHaptic();
        setFocusedNote(val);
        setIsKeyboardVisible(true);
    }, [triggerHaptic]);

    const handleCloseKeyboard = useCallback(() => {
        triggerHaptic();
        setIsKeyboardVisible(false);
        setFocusedNote(null);
    }, [triggerHaptic]);

    const handleReset = useCallback(() => {
        triggerHaptic();
        setIsResetting(true);
        setTimeout(() => {
            setCounts({});
            setFocusedNote(null);
            setIsResetting(false);
            setIsCurrentCalculationSaved(false);
        }, 300);
    }, [triggerHaptic]);

    const { totalAmount, totalNotes } = useMemo(() => {
        let totalAmount = 0;
        let totalNotes = 0;
        notes.forEach((note) => {
            const count = counts[note.value] === '' ? 0 : (counts[note.value] || 0);
            totalAmount += count * note.value;
            totalNotes += count;
        });
        return { totalAmount, totalNotes };
    }, [counts]);

    const handleSaveHistory = useCallback(() => {
        triggerHaptic();
        if (totalAmount === 0 || totalNotes === 0) {
            setShowEmptyAlertModal(true);
            return;
        }

        if (isCurrentCalculationSaved) {
            setShowDuplicateSaveAlertModal(true);
            return;
        }

        const now = new Date();
        const formattedDate = formatBengaliFullDateTime(now);

        const newItem = {
            id: Date.now().toString(),
            timestamp: Date.now(),
            formattedDate,
            totalAmount,
            totalNotes,
            counts: { ...counts }
        };

        setHistoryList((prev) => {
            const updated = [newItem, ...prev];
            try {
                localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
                window.dispatchEvent(new Event('history_updated'));
            } catch (e) {
                console.error('Error saving history:', e);
            }
            return updated;
        });

        setIsCurrentCalculationSaved(true);
        setHistorySavedToast(true);
        setTimeout(() => setHistorySavedToast(false), 2500);
    }, [totalAmount, totalNotes, counts, isCurrentCalculationSaved, triggerHaptic]);

    const handleDeleteHistoryItem = useCallback((id) => {
        triggerHaptic();
        setHistoryList((prev) => {
            const updated = prev.filter((item) => item.id !== id);
            try {
                localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
            } catch (e) {
                console.error('Error deleting history:', e);
            }
            return updated;
        });
        setHistoryToDelete(null);
    }, [triggerHaptic]);

    const handleRestoreHistory = useCallback((item) => {
        triggerHaptic();
        setCounts(item.counts || {});
        setFocusedNote(null);
        setIsKeyboardVisible(false);
        setSelectedHistoryDetail(null);
    }, [triggerHaptic]);

    const handleDownloadHistoryImage = useCallback(async () => {
        if (!exportRef.current) return;
        triggerHaptic();
        setIsDownloading(true);

        try {
            // 1. Ensure all fonts ('Hind Siliguri' and Bengali typography) are fully loaded
            if (document.fonts && document.fonts.ready) {
                await document.fonts.ready;
            }
            await new Promise((resolve) => setTimeout(resolve, 150));

            const canvas = await html2canvas(exportRef.current, {
                scale: 3,
                useCORS: true,
                allowTaint: true,
                logging: false,
                backgroundColor: '#022c22', // Rich deep emerald container
                onclone: (clonedDoc) => {
                    const el = clonedDoc.querySelector('[data-receipt-card]');
                    if (el) {
                        el.style.fontFamily = TIMER_FONT_FAMILY;
                        el.style.webkitFontSmoothing = 'antialiased';
                        el.style.textRendering = 'optimizeLegibility';
                    }
                }
            });

            const dataUrl = canvas.toDataURL('image/png', 1.0);
            const fileName = `hisabnama_${Date.now()}.png`;

            if (Capacitor.isNativePlatform()) {
                const base64Data = dataUrl.split(',')[1];
                
                try {
                    await Filesystem.writeFile({
                        path: fileName,
                        data: base64Data,
                        directory: Directory.Documents,
                        recursive: true,
                    });
                } catch (fsErr) {
                    await Filesystem.writeFile({
                        path: fileName,
                        data: base64Data,
                        directory: Directory.Cache,
                        recursive: true,
                    });
                }
            } else {
                const link = document.createElement('a');
                link.download = fileName;
                link.href = dataUrl;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            }

            setDownloadToast(true);
            setTimeout(() => setDownloadToast(false), 3000);
        } catch (err) {
            console.error('Error generating/saving Full HD image:', err);
        } finally {
            setIsDownloading(false);
        }
    }, [triggerHaptic]);

    const formattedSummaryText = useMemo(() => {
        const dateTimeStr = language === 'bn' 
            ? formatBengaliFullDateTime(new Date()) 
            : new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });

        let text = `---------------------------------\n`;
        text += `📊 হিসাবনামা - ক্যাশ ক্যালকুলেটর বিবরণ\n`;
        text += `---------------------------------\n`;

        let hasNotes = false;
        notes.forEach((note) => {
            const count = counts[note.value] === '' ? 0 : (counts[note.value] || 0);
            if (count > 0) {
                hasNotes = true;
                if (language === 'bn') {
                    text += `৳${toBengaliNumber(note.value)} x ${toBengaliNumber(count)} = ৳${toBengaliNumber(note.value * count)}\n`;
                } else {
                    text += `৳${note.value} x ${count} = ৳${(note.value * count).toLocaleString()}\n`;
                }
            }
        });

        if (!hasNotes) {
            text += language === 'bn' ? `কোনো নোট যোগ করা হয়নি\n` : `No notes added\n`;
        }

        text += `---------------------------------\n`;
        text += `মোট টাকা: ৳ ${language === 'bn' ? toBengaliNumber(totalAmount) : totalAmount.toLocaleString()} (${amountInWords(totalAmount, language)})\n`;
        text += `মোট নোট: ${language === 'bn' ? toBengaliNumber(totalNotes) : totalNotes.toLocaleString()} টি\n`;
        text += `তারিখ ও সময়: ${dateTimeStr}\n`;
        text += `---------------------------------\n`;
        text += `✨ যেকোনো আর্থিক হিসাব ও ক্যাশ গণনার জন্য হিসাবনামা অ্যাপটি ডাউনলোড করুন:\n`;
        text += `👉 https://play.google.com/store/apps/details?id=com.hisabnama.app\n`;
        text += `---------------------------------`;

        return text;
    }, [counts, totalAmount, totalNotes, language]);

    // Native Share Action
    // Native Capacitor / Web Share API Action (Immediate non-blocking response)
    const handleNativeShare = useCallback(async (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        triggerHaptic();
        setShowShareModal(false);
        setTimeout(async () => {
            try {
                const canShareResult = await Share.canShare();
                if (canShareResult.value) {
                    await Share.share({
                        title: 'হিসাবনামা',
                        text: formattedSummaryText,
                        dialogTitle: 'হিসাবনামা শেয়ার করুন',
                    });
                } else if (navigator.share) {
                    await navigator.share({
                        title: 'হিসাবনামা',
                        text: formattedSummaryText,
                    });
                } else {
                    await navigator.clipboard.writeText(formattedSummaryText);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2500);
                }
            } catch (error) {
                console.error('Error sharing:', error);
            }
        }, 50);
    }, [formattedSummaryText, triggerHaptic]);

    // Copy to Clipboard Action (Immediate non-blocking response)
    const handleCopyText = useCallback(async (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        triggerHaptic();
        setShowShareModal(false);
        setTimeout(async () => {
            try {
                await navigator.clipboard.writeText(formattedSummaryText);
                setCopied(true);
                setTimeout(() => setCopied(false), 2500);
            } catch (err) {
                console.error('Copy error:', err);
            }
        }, 50);
    }, [formattedSummaryText, triggerHaptic]);

    // Custom Keypad Action Handlers (Unlimited digit input length)
    const handleKeypress = useCallback((val) => {
        triggerHaptic();
        if (focusedNote === null) return;

        if (val === 'BACKSPACE') {
            setIsCurrentCalculationSaved(false);
            setCounts((prev) => {
                const cur = String(prev[focusedNote] ?? '');
                const next = cur.slice(0, -1);
                return { ...prev, [focusedNote]: next === '' ? '' : parseInt(next, 10) };
            });
            return;
        }

        if (val === 'CLEAR') {
            setIsCurrentCalculationSaved(false);
            setCounts((prev) => ({ ...prev, [focusedNote]: '' }));
            return;
        }

        if (val === 'NEXT') {
            const currentIndex = notes.findIndex((n) => n.value === focusedNote);
            if (currentIndex < notes.length - 1) {
                setFocusedNote(notes[currentIndex + 1].value);
            } else {
                setFocusedNote(null);
            }
            return;
        }

        if (val === 'PREV') {
            const currentIndex = notes.findIndex((n) => n.value === focusedNote);
            if (currentIndex > 0) {
                setFocusedNote(notes[currentIndex - 1].value);
            }
            return;
        }

        // Numeric Digits (Unlimited digits)
        setIsCurrentCalculationSaved(false);
        setCounts((prev) => {
            const cur = prev[focusedNote] === undefined || prev[focusedNote] === '' ? '' : String(prev[focusedNote]);
            let nextStr = cur;
            if (cur === '') {
                if (val === '0' || val === '00' || val === '000') return prev;
                nextStr = val;
            } else {
                nextStr = cur + val;
            }
            return { ...prev, [focusedNote]: parseInt(nextStr, 10) };
        });
    }, [focusedNote, triggerHaptic]);

    const t = useMemo(() => ({
        totalMoney: language === 'bn' ? 'মোট টাকা' : 'Total Amount',
        totalNotes: language === 'bn' ? 'মোট নোট' : 'Total Notes',
        share: language === 'bn' ? 'শেয়ার' : 'Share',
        clear: language === 'bn' ? 'মুছে ফেলুন' : 'Clear',
    }), [language]);

    return (
        <div
            onClick={() => {
                if (isKeyboardVisible) {
                    handleCloseKeyboard();
                }
            }}
            className="w-full h-[100dvh] max-h-[100dvh] bg-[#F8F9FA] dark:bg-gray-950 select-none transition-colors duration-300 flex flex-col overflow-hidden"
        >
            {/* Reset Animation Overlay */}
            {isResetting && (
                <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in">
                    <img src="/icon.png" alt="Logo" className="w-24 h-24 mb-4 animate-bounce object-contain" />
                    <h2 className="text-2xl font-bold text-white mb-2 font-siliguri">
                        হিসাবনামা
                    </h2>
                    <p className="text-emerald-400 font-medium font-siliguri">
                        {language === 'bn' ? 'হিসাব মুছে ফেলা হয়েছে' : 'Calculation Cleared'}
                    </p>
                </div>
            )}

            {/* Animated Success Modal for History Saved */}
            <AnimatePresence>
                {historySavedToast && (
                    <div 
                        onClick={() => setHistorySavedToast(false)} 
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-siliguri"
                    >
                        <motion.div
                            initial={{ scale: 0.6, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.8, opacity: 0, y: 10 }}
                            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-3xl p-6 w-full max-w-xs shadow-2xl border border-emerald-500/30 text-center space-y-4 relative overflow-hidden"
                        >
                            {/* Decorative soft glow background */}
                            <div className="absolute -top-12 -left-12 w-32 h-32 bg-emerald-500/10 rounded-full blur-xl pointer-events-none" />
                            <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-teal-500/10 rounded-full blur-xl pointer-events-none" />

                            {/* Animated App Logo with Spring Zoom / Bounce */}
                            <motion.div
                                initial={{ scale: 0.5, rotate: -10 }}
                                animate={{ scale: [0.5, 1.15, 1], rotate: [0, 5, 0] }}
                                transition={{ duration: 0.5, ease: "easeOut" }}
                                className="flex justify-center items-center"
                            >
                                <div className="relative">
                                    <div className="w-20 h-20 bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-2xl p-0.5 shadow-lg shadow-emerald-500/30 flex items-center justify-center">
                                        <div className="w-full h-full bg-white dark:bg-gray-800 rounded-[14px] p-2.5 flex items-center justify-center">
                                            <img
                                                src="/icon.png"
                                                alt="Hisabnama"
                                                className="w-full h-full object-contain drop-shadow-sm"
                                            />
                                        </div>
                                    </div>
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        transition={{ delay: 0.3, type: "spring" }}
                                        className="absolute -bottom-1.5 -right-1.5 bg-emerald-600 text-white rounded-full p-1 shadow-md border-2 border-white dark:border-gray-900"
                                    >
                                        <Check size={14} className="stroke-[3]" />
                                    </motion.div>
                                </div>
                            </motion.div>

                            {/* Success Text */}
                            <div className="space-y-1">
                                <h3 className="font-black text-lg text-gray-900 dark:text-white">
                                    {language === 'bn' ? 'সংরক্ষণ সফল!' : 'Saved Successfully!'}
                                </h3>
                                <p className="text-xs sm:text-[13px] font-bold text-gray-600 dark:text-gray-300 leading-relaxed px-1">
                                    {language === 'bn' ? 'আপনার হিসাব সফলভাবে সংরক্ষণ করা হয়েছে' : 'Your calculation has been saved successfully'}
                                </p>
                            </div>

                            {/* OK / Confirm Button */}
                            <div className="pt-1">
                                <button
                                    onClick={() => setHistorySavedToast(false)}
                                    className="w-full py-2.5 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md shadow-emerald-600/25 active:scale-95 transition-all font-siliguri cursor-pointer"
                                >
                                    {language === 'bn' ? 'ঠিক আছে' : 'OK'}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Toast message for Image Download Success */}
            {downloadToast && (
                <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-emerald-600 text-white font-bold text-xs px-4 py-2 rounded-full shadow-2xl animate-bounce flex items-center space-x-1.5 border border-emerald-400 font-siliguri">
                    <Check size={16} />
                    <span>ছবিটি সফলভাবে আপনার গ্যালারি/স্টোরেজে সেভ হয়েছে</span>
                </div>
            )}

            {/* Hidden Full HD Printable Image Card Layout for Exporting */}
            {selectedHistoryDetail && (
                <div className="fixed -left-[9999px] top-0 pointer-events-none">
                    <div
                        ref={exportRef}
                        data-receipt-card="true"
                        style={{
                            fontFamily: TIMER_FONT_FAMILY,
                            WebkitFontSmoothing: 'antialiased',
                            textRendering: 'optimizeLegibility'
                        }}
                        className="w-[450px] bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-950 text-white p-7 rounded-[2.5rem] shadow-2xl border border-white/20 space-y-4 font-siliguri"
                    >
                        {/* 1. Header: App Logo & Title */}
                        <div className="flex items-center justify-between border-b border-white/20 pb-4">
                            <div className="flex items-center space-x-3.5">
                                <div className="w-13 h-13 min-w-[52px] min-h-[52px] max-w-[52px] max-h-[52px] rounded-2xl bg-white/10 p-1 flex items-center justify-center border border-white/25 shadow-sm shrink-0 overflow-hidden">
                                    <img 
                                        src="/icon.png" 
                                        alt="Logo" 
                                        className="w-full h-full object-contain shrink-0" 
                                    />
                                </div>
                                <div>
                                    <h2 className="text-xl font-black tracking-wide leading-tight text-white whitespace-nowrap">
                                        হিসাবনামা - স্মার্ট ইউটিলিটি অ্যাপ
                                    </h2>
                                    <p className="text-[11px] text-emerald-200 font-bold uppercase tracking-wider mt-0.5 leading-normal">
                                        ক্যাশ কাউন্টার রসিদ (Cash Receipt)
                                    </p>
                                </div>
                            </div>
                            <div className="text-right shrink-0">
                                <span className="text-[10px] bg-emerald-500/30 text-emerald-200 border border-emerald-400/30 px-2.5 py-1 rounded-full font-bold whitespace-nowrap">
                                    যাচাইকৃত রসিদ
                                </span>
                            </div>
                        </div>

                        {/* 2. Middle: Total Amount & Date Summary */}
                        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4.5 border border-white/15 text-center space-y-2 shadow-inner">
                            <p className="text-xs uppercase tracking-widest text-emerald-200 font-bold leading-normal">
                                তারিখ: {selectedHistoryDetail.formattedDate}
                            </p>
                            <div className="flex items-baseline justify-center">
                                <span className="text-4xl font-black text-amber-300 drop-shadow-md leading-tight">
                                    ৳{selectedHistoryDetail.totalAmount.toLocaleString()}
                                </span>
                            </div>
                            <div className="pt-1 flex justify-center">
                                <span className="text-xs font-bold text-emerald-100 bg-emerald-800/60 px-3.5 py-0.5 rounded-lg border border-emerald-500/30 leading-normal">
                                    মোট নোট সংখ্যা: <strong className="text-white font-black">{selectedHistoryDetail.totalNotes} টি</strong>
                                </span>
                            </div>
                        </div>

                        {/* 3. Body/Details: Full Detailed Note Breakdown Grid */}
                        <div className="space-y-1.5 pt-1">
                            <p className="text-xs font-black uppercase text-emerald-200 tracking-wider mb-2 border-b border-white/10 pb-1 leading-normal">
                                নোটের বিস্তারিত হিসাব (Detailed Breakdown):
                            </p>
                            <div className="grid grid-cols-1 gap-1.5">
                                {notes.map((n) => {
                                    const count = selectedHistoryDetail.counts?.[n.value] || 0;
                                    if (count <= 0) return null;
                                    return (
                                        <div key={n.value} className="flex items-center justify-between py-2 px-3.5 bg-white/10 rounded-xl border border-white/10 text-xs font-bold leading-normal">
                                            <span className="text-white whitespace-nowrap">৳{n.value} x {count} টি</span>
                                            <span className="font-black text-amber-300 whitespace-nowrap">৳{(n.value * count).toLocaleString()}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* 4. Footer */}
                        <div className="pt-3.5 border-t border-white/20 flex items-center justify-between text-[11px] text-emerald-200/90 font-bold leading-normal">
                            <span>Developed By RASHED</span>
                            <span>স্মার্ট হিসাবনামা অ্যাপ</span>
                        </div>
                    </div>
                </div>
            )}

            {/* History Details Modal */}
            <AnimatePresence>
                {selectedHistoryDetail && (
                    <div onClick={() => setSelectedHistoryDetail(null)} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-siliguri">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-2xl p-5 w-full max-w-sm shadow-2xl border border-gray-200 dark:border-gray-800 space-y-4"
                        >
                            <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 pb-2">
                                <div className="flex items-center space-x-2">
                                    <Clock size={18} className="text-emerald-600 dark:text-emerald-400" />
                                    <h3 className="font-black text-sm text-gray-900 dark:text-white">
                                        হিসাবের বিস্তারিত
                                    </h3>
                                </div>
                                <button
                                    onClick={() => setSelectedHistoryDetail(null)}
                                    className="p-1 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-white"
                                >
                                    <X size={18} />
                                </button>
                            </div>

                            <div className="bg-gray-50 dark:bg-gray-800/60 p-3 rounded-xl border border-gray-100 dark:border-gray-700 text-xs space-y-1">
                                <p className="font-bold text-gray-500 dark:text-gray-400 flex items-center space-x-1">
                                    <Calendar size={12} className="text-emerald-600" />
                                    <span>তারিখ: {selectedHistoryDetail.formattedDate}</span>
                                </p>
                                <div className="flex justify-between items-center pt-1 border-t border-gray-200 dark:border-gray-700">
                                    <span className="font-bold text-gray-700 dark:text-gray-300">মোট টাকা:</span>
                                    <span className="text-emerald-600 dark:text-emerald-400 font-black text-sm">৳{selectedHistoryDetail.totalAmount.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="font-bold text-gray-700 dark:text-gray-300">মোট নোট:</span>
                                    <span className="text-rose-600 dark:text-rose-400 font-black">{selectedHistoryDetail.totalNotes} টি</span>
                                </div>
                            </div>

                            {/* Detailed Note Breakdown Table */}
                            <div className="space-y-1 max-h-48 overflow-y-auto pr-1 no-scrollbar border-t border-gray-100 dark:border-gray-800 pt-2">
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">নোটের তালিকা:</p>
                                {notes.map((n) => {
                                    const count = selectedHistoryDetail.counts?.[n.value] || 0;
                                    if (count <= 0) return null;
                                    return (
                                        <div key={n.value} className="flex items-center justify-between py-1 px-2 bg-gray-50 dark:bg-gray-800/40 rounded-lg text-xs font-bold">
                                            <span className="text-gray-700 dark:text-gray-300">৳{n.value} x {count}টি</span>
                                            <span className="text-emerald-600 dark:text-emerald-400 font-black">৳{(n.value * count).toLocaleString()}</span>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="grid grid-cols-2 gap-1.5 pt-1">
                                <button
                                    onClick={handleDownloadHistoryImage}
                                    disabled={isDownloading}
                                    className="py-2 px-2 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-bold text-xs rounded-xl shadow-md active:scale-95 transition-all flex items-center justify-center space-x-1.5 font-siliguri disabled:opacity-60 cursor-pointer"
                                >
                                    {isDownloading ? (
                                        <>
                                            <Loader2 size={14} className="animate-spin text-white" />
                                            <span>ডাউনলোড হচ্ছে...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Download size={14} />
                                            <span>ডাউনলোড করুন</span>
                                        </>
                                    )}
                                </button>
                                <button
                                    onClick={() => handleRestoreHistory(selectedHistoryDetail)}
                                    className="py-2 px-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md active:scale-95 transition-all flex items-center justify-center space-x-1 font-siliguri"
                                >
                                    <RotateCcw size={14} />
                                    <span>লোড করুন</span>
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Manual Delete Confirmation Modal */}
            <AnimatePresence>
                {historyToDelete && (
                    <div onClick={() => setHistoryToDelete(null)} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-siliguri">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-2xl p-5 w-full max-w-xs shadow-2xl border border-rose-200 dark:border-rose-900 space-y-3 text-center"
                        >
                            <div className="flex justify-center text-rose-500 mb-1">
                                <Trash2 size={36} className="animate-bounce" />
                            </div>
                            <h3 className="font-black text-base text-gray-900 dark:text-white">
                                হিস্ট্রি ডিলিট করবেন?
                            </h3>
                            <p className="text-xs font-bold text-gray-600 dark:text-gray-300 leading-relaxed">
                                {historyToDelete.formattedDate}-এর ৳{historyToDelete.totalAmount.toLocaleString()}-এর হিসাবটি স্থায়ীভাবে মুছে যাবে।
                            </p>
                            <div className="grid grid-cols-2 gap-2 pt-2">
                                <button
                                    onClick={() => handleDeleteHistoryItem(historyToDelete.id)}
                                    className="py-2 px-3 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-md active:scale-95 transition-all font-siliguri"
                                >
                                    হ্যাঁ, ডিলিট করুন
                                </button>
                                <button
                                    onClick={() => setHistoryToDelete(null)}
                                    className="py-2 px-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-bold text-xs rounded-xl active:scale-95 transition-all font-siliguri"
                                >
                                    বাতিল
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Share & Copy Modal */}
            <AnimatePresence>
                {showShareModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-2xl p-5 w-full max-w-xs shadow-2xl border border-gray-200 dark:border-gray-800 space-y-4 font-siliguri"
                        >
                            <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 pb-2">
                                <h3 className="font-black text-sm text-rose-600 dark:text-rose-400">
                                    হিসাব শেয়ার বা কপি করুন
                                </h3>
                                <button
                                    onClick={() => setShowShareModal(false)}
                                    className="p-1 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-white"
                                >
                                    <X size={18} />
                                </button>
                            </div>

                            <div className="bg-gray-50 dark:bg-gray-800/60 p-3 rounded-xl border border-gray-100 dark:border-gray-700 text-xs space-y-1">
                                <p className="font-bold text-gray-600 dark:text-gray-300">
                                    মোট টাকা: <span className="text-emerald-600 font-black">৳{totalAmount.toLocaleString()}</span>
                                </p>
                                <p className="font-bold text-gray-600 dark:text-gray-300">
                                    মোট নোট: <span className="text-rose-600 font-black">{totalNotes.toLocaleString()} টি</span>
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-2 pt-1">
                                <button
                                    onClick={handleNativeShare}
                                    className="py-2.5 px-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-center space-x-1.5 active:scale-95 transition-all"
                                >
                                    <Send size={15} />
                                    <span>শেয়ার করুন</span>
                                </button>
                                <button
                                    onClick={handleCopyText}
                                    className="py-2.5 px-3 bg-gradient-to-r from-rose-700 to-rose-900 hover:from-rose-600 hover:to-rose-800 text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-center space-x-1.5 active:scale-95 transition-all"
                                >
                                    <Copy size={15} />
                                    <span>কপি করুন</span>
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Empty Input Alert Dialog Modal */}
            <AnimatePresence>
                {showEmptyAlertModal && (
                    <div onClick={() => setShowEmptyAlertModal(false)} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-siliguri">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-2xl p-5 w-full max-w-xs shadow-2xl border border-rose-200 dark:border-rose-900 space-y-3 text-center"
                        >
                            <div className="flex justify-center text-amber-500 mb-1">
                                <AlertTriangle size={36} className="animate-bounce" />
                            </div>
                            <h3 className="font-black text-base text-gray-800 dark:text-gray-100">
                                হিসাব খালি রয়েছে!
                            </h3>
                            <p className="text-xs font-bold text-gray-600 dark:text-gray-300 leading-relaxed">
                                আপনি কোন হিসাব টাইপ করেননি। অনুগ্রহ করে টাকার সংখ্যা টাইপ করে হিসাব শেয়ার করুন।
                            </p>
                            <div className="pt-2">
                                <button
                                    onClick={() => setShowEmptyAlertModal(false)}
                                    className="w-full py-2 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md active:scale-95 transition-all font-siliguri"
                                >
                                    ঠিক আছে
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Duplicate Save Prevention Alert Dialog Modal */}
            <AnimatePresence>
                {showDuplicateSaveAlertModal && (
                    <div onClick={() => setShowDuplicateSaveAlertModal(false)} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-siliguri">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-2xl p-5 w-full max-w-xs shadow-2xl border border-amber-200 dark:border-amber-800 space-y-3 text-center"
                        >
                            <div className="flex justify-center text-amber-500 mb-1">
                                <AlertTriangle size={38} className="animate-bounce" />
                            </div>
                            <h3 className="font-black text-base text-gray-900 dark:text-white">
                                ইতিমধ্যে সংরক্ষিত!
                            </h3>
                            <p className="text-xs font-bold text-gray-600 dark:text-gray-300 leading-relaxed bg-amber-50 dark:bg-amber-950/40 p-3 rounded-xl border border-amber-200/60 dark:border-amber-800/60">
                                আপনার হিসাব ইতিমধ্যে সংরক্ষিত আছে অনুগ্রহ করে নতুন হিসাব সংরক্ষণ করুন
                            </p>
                            <div className="pt-2">
                                <button
                                    onClick={() => setShowDuplicateSaveAlertModal(false)}
                                    className="w-full py-2.5 px-4 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl shadow-md active:scale-95 transition-all font-siliguri"
                                >
                                    ঠিক আছে
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* 1. Combined Fixed Header & Total Money Counter Card (Sticky Top) */}
            <header 
                style={{ fontFamily: TIMER_FONT_FAMILY }}
                className="flex-none w-full z-30 px-3.5 pt-[max(env(safe-area-inset-top,0px),10px)] pb-4 bg-gradient-to-r from-red-800 via-rose-900 to-rose-950 text-white shadow-xl shadow-red-950/25 border-b border-red-500/20 rounded-b-[2rem] font-siliguri"
            >
                <div className="max-w-md sm:max-w-lg mx-auto space-y-2.5">
                    {/* Top Row: App Brand & Actions */}
                    <div className="flex justify-between items-center h-auto">
                        {/* Left: Brand Logo & Title */}
                        <div className="flex items-center gap-2.5 min-w-0">
                            <img 
                                src="/icon.png" 
                                alt="Logo" 
                                className="w-8 h-8 sm:w-9 sm:h-9 object-contain shrink-0 drop-shadow-sm rounded-xl border border-white/20" 
                            />
                            <div className="flex flex-col justify-center min-w-0 pt-1">
                                <h1 
                                    style={{ fontFamily: TIMER_FONT_FAMILY }}
                                    className="text-base sm:text-lg font-black leading-normal tracking-tight text-white drop-shadow-xs truncate"
                                >
                                    {language === 'en' ? 'Hisabnama' : 'হিসাবনামা'}
                                </h1>
                                <p 
                                    style={{ fontFamily: TIMER_FONT_FAMILY }}
                                    className="text-[10px] sm:text-[11px] font-bold text-rose-200/90 leading-tight -mt-0.5 truncate"
                                >
                                    {language === 'en' ? 'Smart Utility App' : 'স্মার্ট ইউটিলিটি অ্যাপ'}
                                </p>
                            </div>
                        </div>

                        {/* Right: Clock/Date + Quick Action Icons (History & Share) */}
                        <div className="flex items-center space-x-2.5 shrink-0">
                            <div className="text-right flex flex-col justify-center shrink-0 pr-0.5">
                                <p 
                                    style={{ fontFamily: TIMER_FONT_FAMILY }}
                                    className="font-black text-xs sm:text-sm tabular-nums text-white leading-tight"
                                >
                                    {formattedTime}
                                </p>
                                <p 
                                    style={{ fontFamily: TIMER_FONT_FAMILY }}
                                    className="text-[9px] sm:text-[10px] font-bold text-rose-200/80 leading-tight"
                                >
                                    {getBanglaDate()}
                                </p>
                            </div>

                            {/* History Icon Button in Combined Header */}
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    triggerHaptic();
                                    if (onOpenHistory) onOpenHistory();
                                }}
                                className="relative p-2.5 bg-white/15 hover:bg-white/25 active:bg-white/35 rounded-full border border-white/25 shadow-sm flex items-center justify-center cursor-pointer transition-all active:scale-90"
                                title="হিস্ট্রি দেখুন"
                                aria-label="হিস্ট্রি দেখুন"
                            >
                                <Clock size={18} className="text-white" />
                                {historyList.length > 0 && (
                                    <span 
                                        style={{ fontFamily: TIMER_FONT_FAMILY }}
                                        className="absolute -top-1 -right-1 bg-amber-400 text-slate-900 text-[10px] font-black min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center shadow-xs"
                                    >
                                        {historyList.length}
                                    </span>
                                )}
                            </button>

                            {/* Share Icon Button in Combined Header */}
                            <button
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    triggerHaptic();
                                    if (totalAmount === 0 || totalNotes === 0) {
                                        setShowEmptyAlertModal(true);
                                    } else {
                                        setShowShareModal(true);
                                    }
                                }}
                                className="p-2.5 bg-white/20 hover:bg-white/35 active:bg-white/45 rounded-full ring-2 ring-white/30 animate-pulse shadow-md flex items-center justify-center cursor-pointer select-none touch-manipulation transition-all active:scale-90"
                                title="শেয়ার করুন"
                                aria-label="শেয়ার করুন"
                            >
                                <Share2 size={18} className="text-white" />
                            </button>
                        </div>
                    </div>

                    {/* Integrated Total Money Counter Section (Always English Digits) */}
                    <div className="pt-2 border-t border-white/15 text-center space-y-1">
                        <p 
                            style={{ fontFamily: TIMER_FONT_FAMILY }}
                            className="text-rose-200/90 text-xs font-bold leading-none"
                        >
                            {t.totalMoney}
                        </p>
                        <h2 
                            style={{ fontFamily: TIMER_FONT_FAMILY }}
                            className="text-[2.6rem] sm:text-5xl font-black tabular-nums drop-shadow-md whitespace-nowrap overflow-hidden text-ellipsis leading-tight tracking-tight"
                        >
                            ৳{totalAmount.toLocaleString('en-US')}
                        </h2>
                        <div className="flex justify-center items-center space-x-2 pt-0.5">
                            <p 
                                style={{ fontFamily: TIMER_FONT_FAMILY }}
                                className="text-rose-200/90 text-xs sm:text-sm font-bold flex items-center leading-normal"
                            >
                                <span>{t.totalNotes}:</span>
                                <span 
                                    style={{ fontFamily: TIMER_FONT_FAMILY }}
                                    className="text-white text-xs sm:text-sm font-black ml-1.5"
                                >
                                    {totalNotes.toLocaleString('en-US')} {language === 'en' ? 'Notes' : 'টি'}
                                </span>
                            </p>
                        </div>
                        {/* In Words Amount */}
                        <div className="pt-0.5 flex justify-center items-center px-2">
                            <p 
                                style={{ fontFamily: TIMER_FONT_FAMILY }}
                                className="text-rose-100/90 font-bold text-xs sm:text-[13px] leading-snug tracking-normal text-center drop-shadow-xs font-siliguri"
                            >
                                {amountInWords(totalAmount, language)}
                            </p>
                        </div>
                    </div>
                </div>
            </header>

            {/* Quick Note Selector Modal */}
            <AnimatePresence>
                {showNoteSelectorModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-siliguri">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-2xl p-4 w-full max-w-sm shadow-2xl border border-gray-200 dark:border-gray-800 space-y-3"
                        >
                            <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 pb-2">
                                <h3 
                                    style={{ fontFamily: TIMER_FONT_FAMILY }}
                                    className="font-black text-sm text-emerald-600 dark:text-emerald-400 flex items-center space-x-1.5"
                                >
                                    <Banknote size={18} />
                                    <span>{language === 'bn' ? 'অন্য টাকা সিলেক্ট করুন' : 'Select Note'}</span>
                                </h3>
                                <button
                                    onClick={() => setShowNoteSelectorModal(false)}
                                    className="p-1 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-white"
                                >
                                    <X size={18} />
                                </button>
                            </div>

                            {/* 5-Column Grid View of 10 Notes (Always English Numbers) */}
                            <div className="grid grid-cols-5 gap-1.5 pt-1">
                                {notes.map((n) => {
                                    const isSel = focusedNote === n.value;
                                    return (
                                        <button
                                            key={n.value}
                                            onClick={() => {
                                                handleSelectNote(n.value);
                                                setShowNoteSelectorModal(false);
                                            }}
                                            style={{ fontFamily: TIMER_FONT_FAMILY }}
                                            className={`p-2 rounded-xl border flex flex-col items-center justify-center transition-all ${
                                                isSel
                                                    ? 'bg-emerald-500 text-white font-black border-emerald-600 scale-105 shadow-md ring-2 ring-emerald-300'
                                                    : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 font-bold hover:bg-emerald-50 hover:border-emerald-400'
                                            }`}
                                        >
                                            <span className="text-xs font-black">৳{n.value}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* 2. Independent Scroll Area: All 10 note cards and action buttons always scroll smoothly */}
            <div className={`flex-1 w-full overflow-y-auto overscroll-contain no-scrollbar ${isKeyboardVisible ? 'pb-80 sm:pb-84' : 'pb-32'}`}>
                <div className="w-full max-w-md sm:max-w-lg mx-auto flex flex-col pt-2">
                    {/* Single-Column List of 10 Notes */}
                    <div className="space-y-2 px-3 w-full">
                        {notes.map((note) => {
                            const isFocused = focusedNote === note.value;
                            const noteCount = counts[note.value] === undefined ? '' : counts[note.value];
                            const subtotal = ((counts[note.value] || 0) * note.value);

                            return (
                                <NoteCardItem
                                    key={note.value}
                                    note={note}
                                    isFocused={isFocused}
                                    noteCount={noteCount}
                                    subtotal={subtotal}
                                    language={language}
                                    onSelect={handleSelectNote}
                                />
                            );
                        })}
                    </div>

                    {/* Action Buttons Row ("সংরক্ষণ করুন" & "মুছে ফেলুন") */}
                    <div className="px-3 pt-3.5 pb-2 grid grid-cols-2 gap-2.5 w-full">
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                handleSaveHistory();
                            }}
                            style={{ fontFamily: TIMER_FONT_FAMILY }}
                            className="flex items-center justify-center space-x-1.5 text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/50 hover:bg-emerald-200 dark:hover:bg-emerald-900/60 border border-emerald-300 dark:border-emerald-700 py-2.5 rounded-xl transition-all text-xs sm:text-sm font-black shadow-xs active:scale-98 font-siliguri cursor-pointer"
                        >
                            <Save size={16} />
                            <span>{language === 'bn' ? 'সংরক্ষণ করুন' : 'Save'}</span>
                        </button>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                handleReset();
                            }}
                            style={{ fontFamily: TIMER_FONT_FAMILY }}
                            className="flex items-center justify-center space-x-1.5 text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-900/40 border border-rose-200 dark:border-rose-800 py-2.5 rounded-xl transition-all text-xs sm:text-sm font-bold shadow-xs active:scale-98 font-siliguri cursor-pointer"
                        >
                            <RotateCcw size={16} />
                            <span>{t.clear}</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Custom Numeric Keypad Container (Rendered ONLY when isKeyboardVisible === true) */}
            {isKeyboardVisible && (
                <div
                    onClick={(e) => e.stopPropagation()}
                    style={{ fontFamily: TIMER_FONT_FAMILY }}
                    className="fixed bottom-[4.75rem] sm:bottom-[5rem] left-2 right-2 z-40 max-w-md mx-auto bg-gradient-to-b from-gray-900 via-gray-900 to-black text-white p-3 sm:p-3.5 rounded-2xl shadow-2xl border border-emerald-500/30 overflow-hidden font-siliguri animate-fade-in"
                >
                    {/* Keypad Header */}
                    <div className="flex items-center justify-between px-1 pb-2 mb-1.5 border-b border-gray-800">
                        <div className="flex items-center space-x-2.5">
                            <span 
                                style={{ fontFamily: TIMER_FONT_FAMILY }}
                                className="bg-emerald-500 text-white font-black text-xs sm:text-sm px-2.5 py-0.5 rounded-lg shadow-xs"
                            >
                                ৳{focusedNote || 0}
                            </span>
                            <div>
                                <p 
                                    style={{ fontFamily: TIMER_FONT_FAMILY }}
                                    className="text-[10px] text-gray-400 font-bold uppercase tracking-wider"
                                >
                                    {language === 'bn' ? 'নোটের মোট' : 'Note Total'}
                                </p>
                                <p 
                                    style={{ fontFamily: TIMER_FONT_FAMILY }}
                                    className="text-xs sm:text-sm font-black text-emerald-400 leading-none tabular-nums"
                                >
                                    ৳{((counts[focusedNote] || 0) * (focusedNote || 0)).toLocaleString('en-US')}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center space-x-1.5">
                            <button
                                onClick={() => handleKeypress('PREV')}
                                className="p-1.5 bg-gray-800 hover:bg-gray-700 active:scale-95 rounded-lg text-gray-300 transition-transform cursor-pointer"
                                title="পূর্ববর্তী"
                            >
                                <ChevronLeft size={18} />
                            </button>
                            <button
                                onClick={() => handleKeypress('NEXT')}
                                className="p-1.5 bg-gray-800 hover:bg-gray-700 active:scale-95 rounded-lg text-gray-300 transition-transform cursor-pointer"
                                title="পরবর্তী"
                            >
                                <ChevronRight size={18} />
                            </button>
                            <button
                                onClick={handleCloseKeyboard}
                                className="p-1.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 active:scale-95 rounded-lg ml-1 transition-transform cursor-pointer"
                                title="বন্ধ করুন"
                            >
                                <ChevronDown size={18} />
                            </button>
                        </div>
                    </div>

                    {/* Pure Numeric 4x4 Keypad Grid with Responsive Touch Target Heights (Always Pure English Digits) */}
                    <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
                        <button onClick={() => handleKeypress('1')} style={{ fontFamily: TIMER_FONT_FAMILY }} className="h-11 sm:h-12 bg-gray-800/95 active:bg-emerald-600 active:scale-95 rounded-xl font-black text-xl text-white shadow-xs border border-gray-700/60 flex items-center justify-center transition-all cursor-pointer">1</button>
                        <button onClick={() => handleKeypress('2')} style={{ fontFamily: TIMER_FONT_FAMILY }} className="h-11 sm:h-12 bg-gray-800/95 active:bg-emerald-600 active:scale-95 rounded-xl font-black text-xl text-white shadow-xs border border-gray-700/60 flex items-center justify-center transition-all cursor-pointer">2</button>
                        <button onClick={() => handleKeypress('3')} style={{ fontFamily: TIMER_FONT_FAMILY }} className="h-11 sm:h-12 bg-gray-800/95 active:bg-emerald-600 active:scale-95 rounded-xl font-black text-xl text-white shadow-xs border border-gray-700/60 flex items-center justify-center transition-all cursor-pointer">3</button>
                        <button onClick={() => handleKeypress('BACKSPACE')} className="h-11 sm:h-12 bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 active:scale-95 rounded-xl font-bold flex items-center justify-center shadow-xs border border-rose-500/30 transition-all cursor-pointer"><Delete size={22} /></button>

                        <button onClick={() => handleKeypress('4')} style={{ fontFamily: TIMER_FONT_FAMILY }} className="h-11 sm:h-12 bg-gray-800/95 active:bg-emerald-600 active:scale-95 rounded-xl font-black text-xl text-white shadow-xs border border-gray-700/60 flex items-center justify-center transition-all cursor-pointer">4</button>
                        <button onClick={() => handleKeypress('5')} style={{ fontFamily: TIMER_FONT_FAMILY }} className="h-11 sm:h-12 bg-gray-800/95 active:bg-emerald-600 active:scale-95 rounded-xl font-black text-xl text-white shadow-xs border border-gray-700/60 flex items-center justify-center transition-all cursor-pointer">5</button>
                        <button onClick={() => handleKeypress('6')} style={{ fontFamily: TIMER_FONT_FAMILY }} className="h-11 sm:h-12 bg-gray-800/95 active:bg-emerald-600 active:scale-95 rounded-xl font-black text-xl text-white shadow-xs border border-gray-700/60 flex items-center justify-center transition-all cursor-pointer">6</button>
                        <button onClick={() => handleKeypress('CLEAR')} style={{ fontFamily: TIMER_FONT_FAMILY }} className="h-11 sm:h-12 bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 active:scale-95 rounded-xl font-black text-base flex items-center justify-center shadow-xs border border-amber-500/30 transition-all cursor-pointer">C</button>

                        <button onClick={() => handleKeypress('7')} style={{ fontFamily: TIMER_FONT_FAMILY }} className="h-11 sm:h-12 bg-gray-800/95 active:bg-emerald-600 active:scale-95 rounded-xl font-black text-xl text-white shadow-xs border border-gray-700/60 flex items-center justify-center transition-all cursor-pointer">7</button>
                        <button onClick={() => handleKeypress('8')} style={{ fontFamily: TIMER_FONT_FAMILY }} className="h-11 sm:h-12 bg-gray-800/95 active:bg-emerald-600 active:scale-95 rounded-xl font-black text-xl text-white shadow-xs border border-gray-700/60 flex items-center justify-center transition-all cursor-pointer">8</button>
                        <button onClick={() => handleKeypress('9')} style={{ fontFamily: TIMER_FONT_FAMILY }} className="h-11 sm:h-12 bg-gray-800/95 active:bg-emerald-600 active:scale-95 rounded-xl font-black text-xl text-white shadow-xs border border-gray-700/60 flex items-center justify-center transition-all cursor-pointer">9</button>
                        <button onClick={() => handleKeypress('00')} style={{ fontFamily: TIMER_FONT_FAMILY }} className="h-11 sm:h-12 bg-gray-800/95 active:bg-emerald-600 active:scale-95 rounded-xl font-black text-lg text-emerald-400 shadow-xs border border-gray-700/60 flex items-center justify-center transition-all cursor-pointer">00</button>

                        <button onClick={() => handleKeypress('0')} style={{ fontFamily: TIMER_FONT_FAMILY }} className="h-11 sm:h-12 bg-gray-800/95 active:bg-emerald-600 active:scale-95 rounded-xl font-black text-xl text-white shadow-xs border border-gray-700/60 flex items-center justify-center transition-all cursor-pointer">0</button>
                        <button onClick={() => handleKeypress('000')} style={{ fontFamily: TIMER_FONT_FAMILY }} className="h-11 sm:h-12 bg-gray-800/95 active:bg-emerald-600 active:scale-95 rounded-xl font-black text-lg text-emerald-400 shadow-xs border border-gray-700/60 flex items-center justify-center transition-all cursor-pointer">000</button>
                        <button onClick={handleCloseKeyboard} style={{ fontFamily: TIMER_FONT_FAMILY }} className="col-span-2 h-11 sm:h-12 bg-emerald-600 hover:bg-emerald-500 active:scale-95 rounded-xl font-black text-sm text-white shadow-md flex items-center justify-center space-x-1.5 font-siliguri transition-all cursor-pointer">
                            <span>{language === 'bn' ? 'সম্পন্ন' : 'Done'}</span>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CashCalculator;
