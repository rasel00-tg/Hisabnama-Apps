import React, { useState, useEffect, useContext, useMemo, useCallback, memo } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, Clock, Calendar, Eye, Trash2, Check, Download, AlertTriangle, Banknote, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { AppContext } from '../context/AppContext';
import { toBengaliNumber, formatBengaliFullDateTime } from '../utils/bengaliUtils';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';

const HISTORY_STORAGE_KEY = 'amar_hisab_cash_calculator_history';
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
const NOTES_LIST = [1000, 500, 200, 100, 50, 20, 10, 5, 2, 1];
const HEADLINE_FONT_FAMILY = "'Anek Bangla', sans-serif";

// Memoized History Record Card for 60fps smooth list scrolling
const HistoryRecordCard = memo(({ item, displayDate, language, onOpenDetail, onRequestDelete }) => {
    return (
        <div
            onClick={() => onOpenDetail(item)}
            style={{
                contentVisibility: 'auto',
                containIntrinsicSize: 'auto 82px',
                touchAction: 'manipulation',
                WebkitTapHighlightColor: 'transparent',
            }}
            className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/80 rounded-2xl p-4 shadow-xs hover:border-emerald-500 transition-[border-color,transform] duration-150 flex items-center justify-between cursor-pointer active:scale-[0.985]"
        >
            <div className="flex items-center space-x-3.5 min-w-0">
                <div className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 p-1.5 flex items-center justify-center border border-emerald-500/15 shadow-xs shrink-0 overflow-hidden">
                    <img
                        src="/appicon.png"
                        alt="App Icon"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-contain shrink-0 rounded-lg drop-shadow-xs"
                        onError={(e) => { e.currentTarget.src = '/icon.png'; }}
                    />
                </div>
                <div className="min-w-0">
                    <div className="flex items-center space-x-1.5 text-xs text-gray-500 dark:text-gray-400 font-bold mb-0.5">
                        <Calendar size={13} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span className="truncate">{displayDate}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <span className="text-lg font-black text-emerald-700 dark:text-emerald-400 tabular-nums">
                            ৳{language === 'bn' ? toBengaliNumber(item.totalAmount.toLocaleString()) : item.totalAmount.toLocaleString()}
                        </span>
                        <span className="text-xs font-bold text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700/50 px-2 py-0.5 rounded-lg whitespace-nowrap">
                            {language === 'bn' ? toBengaliNumber(item.totalNotes) : item.totalNotes} টি নোট
                        </span>
                    </div>
                </div>
            </div>

            <div className="flex items-center space-x-1.5 shrink-0">
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        onOpenDetail(item);
                    }}
                    style={{ touchAction: 'manipulation' }}
                    className="p-2.5 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-xl transition-transform active:scale-90"
                    title="বিস্তারিত"
                >
                    <Eye size={18} />
                </button>
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        onRequestDelete(item);
                    }}
                    style={{ touchAction: 'manipulation' }}
                    className="p-2.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-transform active:scale-90"
                    title="ডিলিট"
                >
                    <Trash2 size={18} />
                </button>
            </div>
        </div>
    );
});

// Colorful note row style presets for UI Modal
const NOTE_ROW_STYLES = {
    1000: {
        bg: 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/60 text-rose-800 dark:text-rose-200',
        badge: 'bg-rose-100 dark:bg-rose-900/60 text-rose-900 dark:text-rose-100 border-rose-300 dark:border-rose-700',
        subtotal: 'text-rose-700 dark:text-rose-300'
    },
    500: {
        bg: 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800/60 text-blue-800 dark:text-blue-200',
        badge: 'bg-blue-100 dark:bg-blue-900/60 text-blue-900 dark:text-blue-100 border-blue-300 dark:border-blue-700',
        subtotal: 'text-blue-700 dark:text-blue-300'
    },
    200: {
        bg: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-200',
        badge: 'bg-amber-100 dark:bg-amber-900/60 text-amber-900 dark:text-amber-100 border-amber-300 dark:border-amber-700',
        subtotal: 'text-amber-700 dark:text-amber-300'
    },
    100: {
        bg: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-200',
        badge: 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-900 dark:text-emerald-100 border-emerald-300 dark:border-emerald-700',
        subtotal: 'text-emerald-700 dark:text-emerald-300'
    },
    50: {
        bg: 'bg-purple-50 dark:bg-purple-950/40 border-purple-200 dark:border-purple-800/60 text-purple-800 dark:text-purple-200',
        badge: 'bg-purple-100 dark:bg-purple-900/60 text-purple-900 dark:text-purple-100 border-purple-300 dark:border-purple-700',
        subtotal: 'text-purple-700 dark:text-purple-300'
    },
    20: {
        bg: 'bg-teal-50 dark:bg-teal-950/40 border-teal-200 dark:border-teal-800/60 text-teal-800 dark:text-teal-200',
        badge: 'bg-teal-100 dark:bg-teal-900/60 text-teal-900 dark:text-teal-100 border-teal-300 dark:border-teal-700',
        subtotal: 'text-teal-700 dark:text-teal-300'
    },
    10: {
        bg: 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800/60 text-indigo-800 dark:text-indigo-200',
        badge: 'bg-indigo-100 dark:bg-indigo-900/60 text-indigo-900 dark:text-indigo-100 border-indigo-300 dark:border-indigo-700',
        subtotal: 'text-indigo-700 dark:text-indigo-300'
    },
    5: {
        bg: 'bg-orange-50 dark:bg-orange-950/40 border-orange-200 dark:border-orange-800/60 text-orange-800 dark:text-orange-200',
        badge: 'bg-orange-100 dark:bg-orange-900/60 text-orange-900 dark:text-orange-100 border-orange-300 dark:border-orange-700',
        subtotal: 'text-orange-700 dark:text-orange-300'
    },
    2: {
        bg: 'bg-pink-50 dark:bg-pink-950/40 border-pink-200 dark:border-pink-800/60 text-pink-800 dark:text-pink-200',
        badge: 'bg-pink-100 dark:bg-pink-900/60 text-pink-900 dark:text-pink-100 border-pink-300 dark:border-pink-700',
        subtotal: 'text-pink-700 dark:text-pink-300'
    },
    1: {
        bg: 'bg-slate-100 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200',
        badge: 'bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-slate-100 border-slate-300 dark:border-slate-600',
        subtotal: 'text-slate-700 dark:text-slate-300'
    }
};

// Canvas Helper: Draw Rounded Rectangle
const drawRoundedRect = (ctx, x, y, width, height, radius) => {
    if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(x, y, width, height, radius);
        return;
    }
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
};

// Canvas Helper: Load Image
const loadImage = (src) => {
    return new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = 'Anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
    });
};

// Pure Native HTML5 Canvas 2D Engine (Full 10-note capability / Dynamic Auto-Height)
const generateReceiptCanvas = async (item) => {
    if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
    }

    const activeNotes = NOTES_LIST.filter((noteVal) => (item.counts?.[noteVal] || 0) > 0);
    const canvasWidth = 1100;
    const paddingX = 70;
    const contentWidth = canvasWidth - (paddingX * 2);
    
    // Dynamic height calculation for large calculations
    const headerHeight = 160;
    const totalBoxHeight = 220;
    const breakdownTitleHeight = 50;
    const rowHeight = 78;
    const rowGap = 14;
    const rowsTotalHeight = activeNotes.length * (rowHeight + rowGap);
    const footerHeight = 110;
    const canvasHeight = 60 + headerHeight + 25 + totalBoxHeight + 35 + breakdownTitleHeight + rowsTotalHeight + 35 + footerHeight + 40;

    const canvas = document.createElement('canvas');
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    const ctx = canvas.getContext('2d', { alpha: false });

    // 1. Background (Premium Off-white to subtle emerald gradient)
    const bgGrad = ctx.createLinearGradient(0, 0, 0, canvasHeight);
    bgGrad.addColorStop(0, '#f8fafc');
    bgGrad.addColorStop(1, '#f0fdf4');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Card border
    ctx.strokeStyle = '#a7f3d0';
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, 20, 20, canvasWidth - 40, canvasHeight - 40, 32);
    ctx.stroke();

    // 2. Load App Logo
    const logoImg = await loadImage('/icon.png');

    // 3. Subtle Background Watermark
    if (logoImg) {
        ctx.save();
        ctx.globalAlpha = 0.07;
        const wmSize = 360;
        ctx.drawImage(logoImg, (canvasWidth - wmSize) / 2, (canvasHeight - wmSize) / 2, wmSize, wmSize);
        ctx.restore();
    }

    let currentY = 70;

    // 4. Header & Logo
    if (logoImg) {
        const logoSize = 88;
        ctx.save();
        drawRoundedRect(ctx, paddingX, currentY, logoSize, logoSize, 20);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = '#a7f3d0';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.clip();
        ctx.drawImage(logoImg, paddingX + 6, currentY + 6, logoSize - 12, logoSize - 12);
        ctx.restore();
    }

    const headerTextX = logoImg ? paddingX + 110 : paddingX;

    // Title
    ctx.fillStyle = '#0f172a';
    ctx.font = "bold 34px 'Anek Bangla', 'Inter', sans-serif";
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('হিসাবনামা - স্মার্ট ইউটিলিটি অ্যাপ', headerTextX, currentY + 8);

    // Pure Bengali Subtitle (No Parentheses)
    ctx.fillStyle = '#047857';
    ctx.font = "bold 20px 'Anek Bangla', 'Inter', sans-serif";
    ctx.fillText('ক্যাশ কাউন্টার রসিদ', headerTextX, currentY + 54);

    // Verified Badge (Top Right)
    const badgeW = 175;
    const badgeH = 44;
    const badgeX = canvasWidth - paddingX - badgeW;
    const badgeY = currentY + 22;
    drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, 22);
    ctx.fillStyle = '#d1fae5';
    ctx.fill();
    ctx.strokeStyle = '#6ee7b7';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#065f46';
    ctx.font = "bold 18px 'Anek Bangla', 'Inter', sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('যাচাইকৃত রসিদ', badgeX + (badgeW / 2), badgeY + (badgeH / 2));

    currentY += headerHeight;

    // Header Divider
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(paddingX, currentY - 35);
    ctx.lineTo(canvasWidth - paddingX, currentY - 35);
    ctx.stroke();

    // 5. Date & Total Amount (Highlight Box)
    const totalBoxY = currentY - 15;
    drawRoundedRect(ctx, paddingX, totalBoxY, contentWidth, totalBoxHeight, 26);
    const boxGrad = ctx.createLinearGradient(paddingX, totalBoxY, paddingX + contentWidth, totalBoxY + totalBoxHeight);
    boxGrad.addColorStop(0, '#059669');
    boxGrad.addColorStop(1, '#0f766e');
    ctx.fillStyle = boxGrad;
    ctx.fill();

    // Full Bengali Date & Time (মাসের পুরো নাম ও সকাল/দুপুর/বিকাল/রাত)
    const dateFormatted = item.timestamp ? formatBengaliFullDateTime(item.timestamp) : (item.formattedDate || formatBengaliFullDateTime(Date.now()));
    ctx.fillStyle = '#ecfdf5';
    ctx.font = "bold 21px 'Anek Bangla', 'Inter', sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(`তারিখ: ${dateFormatted}`, canvasWidth / 2, totalBoxY + 22);

    // Grand Total Amount
    ctx.fillStyle = '#fde047';
    ctx.font = "bold 58px 'Anek Bangla', 'Inter', sans-serif";
    ctx.fillText(`৳${item.totalAmount.toLocaleString()}`, canvasWidth / 2, totalBoxY + 68);

    // Total Notes Pill
    const notePillW = 230;
    const notePillH = 38;
    const notePillX = (canvasWidth - notePillW) / 2;
    const notePillY = totalBoxY + 152;
    drawRoundedRect(ctx, notePillX, notePillY, notePillW, notePillH, 19);
    ctx.fillStyle = '#fde047';
    ctx.fill();

    ctx.fillStyle = '#022c22';
    ctx.font = "bold 19px 'Anek Bangla', 'Inter', sans-serif";
    ctx.textBaseline = 'middle';
    ctx.fillText(`মোট নোট: ${item.totalNotes} টি`, canvasWidth / 2, notePillY + (notePillH / 2));

    currentY = totalBoxY + totalBoxHeight + 35;

    // 6. Detailed Breakdown Header (Pure Bengali, No Parentheses)
    ctx.fillStyle = '#334155';
    ctx.font = "bold 23px 'Anek Bangla', 'Inter', sans-serif";
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('নোটের বিস্তারিত হিসাব:', paddingX, currentY);

    currentY += breakdownTitleHeight;

    // 7. Colorful Note Rows
    const noteColorPresets = {
        1000: { bg: '#fff1f2', border: '#fecdd3', text: '#9f1239', badgeBg: '#ffe4e6', badgeBorder: '#fda4af', badgeText: '#881337', subtotal: '#be123c' },
        500:  { bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af', badgeBg: '#dbeafe', badgeBorder: '#93c5fd', badgeText: '#1e3a8a', subtotal: '#1d4ed8' },
        200:  { bg: '#fffbeb', border: '#fde68a', text: '#92400e', badgeBg: '#fef3c7', badgeBorder: '#fcd34d', badgeText: '#78350f', subtotal: '#b45309' },
        100:  { bg: '#ecfdf5', border: '#a7f3d0', text: '#065f46', badgeBg: '#d1fae5', badgeBorder: '#6ee7b7', badgeText: '#064e3b', subtotal: '#047857' },
        50:   { bg: '#faf5ff', border: '#e9d5ff', text: '#6b21a8', badgeBg: '#f3e8ff', badgeBorder: '#d8b4fe', badgeText: '#581c87', subtotal: '#7e22ce' },
        20:   { bg: '#f0fdfa', border: '#99f6e4', text: '#115e59', badgeBg: '#ccfbf1', badgeBorder: '#5eead4', badgeText: '#134e4a', subtotal: '#0f766e' },
        10:   { bg: '#eef2ff', border: '#c7d2fe', text: '#3730a3', badgeBg: '#e0e7ff', badgeBorder: '#a5b4fc', badgeText: '#312e81', subtotal: '#4338ca' },
        5:    { bg: '#fff7ed', border: '#fed7aa', text: '#9a3412', badgeBg: '#ffedd5', badgeBorder: '#fdba74', badgeText: '#7c2d12', subtotal: '#c2410c' },
        2:    { bg: '#fdf2f8', border: '#fbcfe8', text: '#9d174d', badgeBg: '#fce7f3', badgeBorder: '#f9a8d4', badgeText: '#831843', subtotal: '#be185d' },
        1:    { bg: '#f8fafc', border: '#e2e8f0', text: '#334155', badgeBg: '#f1f5f9', badgeBorder: '#cbd5e1', badgeText: '#1e293b', subtotal: '#475569' }
    };

    activeNotes.forEach((noteVal) => {
        const count = item.counts?.[noteVal] || 0;
        const colors = noteColorPresets[noteVal] || noteColorPresets[1];

        // Row background card
        drawRoundedRect(ctx, paddingX, currentY, contentWidth, rowHeight, 16);
        ctx.fillStyle = colors.bg;
        ctx.fill();
        ctx.strokeStyle = colors.border;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        const midY = currentY + (rowHeight / 2);

        // Col 1: Note Size (Left)
        ctx.fillStyle = colors.text;
        ctx.font = "bold 27px 'Anek Bangla', 'Inter', sans-serif";
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(`৳${noteVal}`, paddingX + 28, midY);

        // Col 2: Count Badge (Middle)
        const rowBadgeW = 120;
        const rowBadgeH = 38;
        const rowBadgeX = (canvasWidth - rowBadgeW) / 2;
        const rowBadgeY = currentY + ((rowHeight - rowBadgeH) / 2);

        drawRoundedRect(ctx, rowBadgeX, rowBadgeY, rowBadgeW, rowBadgeH, 10);
        ctx.fillStyle = colors.badgeBg;
        ctx.fill();
        ctx.strokeStyle = colors.badgeBorder;
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = colors.badgeText;
        ctx.font = "bold 20px 'Anek Bangla', 'Inter', sans-serif";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${count} টি`, canvasWidth / 2, midY);

        // Col 3: Subtotal (Right)
        ctx.fillStyle = colors.subtotal;
        ctx.font = "bold 27px 'Anek Bangla', 'Inter', sans-serif";
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(`৳${(noteVal * count).toLocaleString()}`, canvasWidth - paddingX - 28, midY);

        currentY += rowHeight + rowGap;
    });

    currentY += 20;

    // 8. Footer Divider
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(paddingX, currentY);
    ctx.lineTo(canvasWidth - paddingX, currentY);
    ctx.stroke();

    // Disclaimer Text (Centered)
    ctx.fillStyle = '#64748b';
    ctx.font = "bold 18px 'Anek Bangla', 'Inter', sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('এটা অটোমেটিক সিস্টেম জেনারেট রসিদ', canvasWidth / 2, currentY + 30);

    const footerTextY = currentY + 68;

    // Left Author Brand
    ctx.fillStyle = '#64748b';
    ctx.font = "bold 19px sans-serif";
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('Developed By RASHED', paddingX, footerTextY);

    // Right App Brand
    ctx.fillStyle = '#047857';
    ctx.font = "bold 21px 'Anek Bangla', 'Inter', sans-serif";
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('স্মার্ট হিসাবনামা অ্যাপ', canvasWidth - paddingX, footerTextY);

    return canvas;
};

const HistoryPage = ({ onBack }) => {
    const { language } = useContext(AppContext);
    const [historyList, setHistoryList] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedDetail, setSelectedDetail] = useState(null);
    const [isExpanded, setIsExpanded] = useState(false);
    const [itemToDelete, setItemToDelete] = useState(null);
    const [showClearAllModal, setShowClearAllModal] = useState(false);
    const [downloadSuccessPopup, setDownloadSuccessPopup] = useState(false);
    const [deleteSuccessPopup, setDeleteSuccessPopup] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);

    // 1. Real-time Firestore / StreamBuilder onSnapshot Listener with Local Storage Sync
    useEffect(() => {
        let isSubscribed = true;
        let idleCallbackId = null;

        const loadAndCleanHistory = () => {
            const executeTask = () => {
                try {
                    const rawData = localStorage.getItem(HISTORY_STORAGE_KEY);
                    if (rawData) {
                        const parsed = JSON.parse(rawData);
                        const now = Date.now();
                        // 30-Day Auto Delete Logic
                        const validEntries = parsed.filter((item) => (now - item.timestamp) < THIRTY_DAYS_MS);
                        
                        if (isSubscribed) {
                            setHistoryList(validEntries);
                            setIsLoading(false);
                        }

                        if (validEntries.length !== parsed.length) {
                            localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(validEntries));
                        }
                    } else if (isSubscribed) {
                        setHistoryList([]);
                        setIsLoading(false);
                    }
                } catch (err) {
                    console.warn('History snapshot error caught:', err);
                    if (isSubscribed) setIsLoading(false);
                }
            };

            if ('requestIdleCallback' in window) {
                idleCallbackId = window.requestIdleCallback(executeTask, { timeout: 1000 });
            } else {
                idleCallbackId = setTimeout(executeTask, 0);
            }
        };

        loadAndCleanHistory();

        // Listen for storage & real-time custom snapshot updates
        const handleStorageChange = (e) => {
            if (!e || e.key === HISTORY_STORAGE_KEY || !e.key) {
                loadAndCleanHistory();
            }
        };

        window.addEventListener('storage', handleStorageChange);
        window.addEventListener('history_updated', handleStorageChange);

        return () => {
            isSubscribed = false;
            if (idleCallbackId) {
                if ('cancelIdleCallback' in window && typeof idleCallbackId === 'number') {
                    window.cancelIdleCallback(idleCallbackId);
                } else {
                    clearTimeout(idleCallbackId);
                }
            }
            window.removeEventListener('storage', handleStorageChange);
            window.removeEventListener('history_updated', handleStorageChange);
        };
    }, []);

    // Active notes list for selected history detail
    const activeNotesList = useMemo(() => {
        if (!selectedDetail || !selectedDetail.counts) return [];
        return NOTES_LIST.filter((noteVal) => (selectedDetail.counts[noteVal] || 0) > 0);
    }, [selectedDetail]);

    // Displayed notes based on expand/collapse state
    const displayedNotes = useMemo(() => {
        if (activeNotesList.length <= 4 || isExpanded) {
            return activeNotesList;
        }
        return activeNotesList.slice(0, 4);
    }, [activeNotesList, isExpanded]);

    // Delete single history item
    const handleDeleteItem = useCallback((id) => {
        try {
            const updated = historyList.filter(item => item.id !== id);
            localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
            setHistoryList(updated);
            window.dispatchEvent(new Event('history_updated'));
            setDeleteSuccessPopup(true);
            setTimeout(() => setDeleteSuccessPopup(false), 1500);
        } catch (e) {
            console.error('Error deleting item:', e);
        }
        setItemToDelete(null);
    }, [historyList]);

    // Clear all history
    const handleClearAll = useCallback(() => {
        try {
            localStorage.removeItem(HISTORY_STORAGE_KEY);
            setHistoryList([]);
            window.dispatchEvent(new Event('history_updated'));
            setDeleteSuccessPopup(true);
            setTimeout(() => setDeleteSuccessPopup(false), 1500);
        } catch (e) {
            console.error('Error clearing history:', e);
        }
        setShowClearAllModal(false);
    }, []);

    // Pure Native Canvas Receipt Image Generator & Downloader (Always exports full calculation)
    const handleDownloadImage = useCallback(async () => {
        if (!selectedDetail) return;
        setIsDownloading(true);
        setDownloadSuccessPopup(true);

        try {
            const canvas = await generateReceiptCanvas(selectedDetail);
            const dataUrl = canvas.toDataURL('image/png', 1.0);
            const fileName = `hisabnama_receipt_${Date.now()}.png`;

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

            setTimeout(() => {
                setDownloadSuccessPopup(false);
            }, 1500);
        } catch (err) {
            console.error('Error generating receipt with native canvas:', err);
            setDownloadSuccessPopup(false);
        } finally {
            setIsDownloading(false);
        }
    }, [selectedDetail]);

    // Memoized Total stats calculation
    const totalHistoryAmount = useMemo(() => {
        return historyList.reduce((acc, curr) => acc + (curr.totalAmount || 0), 0);
    }, [historyList]);

    // Memoized prepared list with pre-formatted dates for smooth 60fps scrolling
    const preparedHistoryList = useMemo(() => {
        return historyList.map((item) => ({
            item,
            displayDate: item.timestamp
                ? formatBengaliFullDateTime(item.timestamp)
                : (item.formattedDate || ''),
        }));
    }, [historyList]);

    const handleOpenDetail = useCallback((item) => {
        setSelectedDetail(item);
        setIsExpanded(false);
    }, []);

    const handleRequestDelete = useCallback((item) => {
        setItemToDelete(item);
    }, []);

    // Lock background page scroll while any full-screen modal/details view is open
    const isAnyModalOpen = Boolean(selectedDetail || itemToDelete || showClearAllModal);
    useEffect(() => {
        if (!isAnyModalOpen) return;
        const prevBodyOverflow = document.body.style.overflow;
        const prevHtmlOverflow = document.documentElement.style.overflow;
        document.body.style.overflow = 'hidden';
        document.documentElement.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = prevBodyOverflow;
            document.documentElement.style.overflow = prevHtmlOverflow;
        };
    }, [isAnyModalOpen]);

    return (
        <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0, transitionEnd: { transform: 'none' } }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            style={{
                overscrollBehavior: 'contain',
            }}
            className="min-h-screen min-h-[100dvh] pb-24 px-0 pt-0 font-siliguri max-w-2xl mx-auto"
        >
            {/* Full-Bleed Colored Top Header (Exact match to Custom Ramadan, Age Calculator, Calculator & Calendar + Android Safe Area) */}
            <header
                style={{
                    paddingTop: 'calc(max(env(safe-area-inset-top, 0px), 14px) + 12px)',
                }}
                className="calendar-page-font -mx-3 sm:-mx-4 w-[calc(100%+1.5rem)] sm:w-[calc(100%+2rem)] px-4 pb-3.5 bg-gradient-to-r from-[#0C2D48] via-[#0B3B3C] to-[#162447] text-white shadow-lg border-b border-amber-200/20 shrink-0"
            >
                <div className="max-w-2xl mx-auto grid grid-cols-[40px_1fr_40px] items-center gap-2">
                    <button
                        type="button"
                        onClick={onBack}
                        style={{
                            fontFamily: 'inherit',
                            touchAction: 'manipulation',
                            WebkitTapHighlightColor: 'transparent',
                            transition: 'transform 80ms ease-out',
                        }}
                        className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 active:scale-95 text-white border border-white/20 flex items-center justify-center cursor-pointer shrink-0"
                        aria-label={language === 'bn' ? 'ফিরে যান' : 'Go Back'}
                    >
                        <ArrowLeft size={20} />
                    </button>

                    {/* True-Centered Headline & Subtitle */}
                    <div className="flex flex-col items-center justify-center text-center min-w-0">
                        <h2 className="text-lg sm:text-xl font-black text-white tracking-wide leading-[1.45] truncate overflow-visible max-w-full">
                            {language === 'bn' ? 'ক্যাশ হিস্ট্রি রেকর্ড' : 'Cash History Records'}
                        </h2>
                        <p className="text-[11px] font-semibold text-[#FDE68A]/95 leading-[1.45] truncate overflow-visible max-w-full">
                            {language === 'bn' ? 'সর্বশেষ ১ মাসের সংরক্ষিত হিসাব' : 'Last 1 month saved calculations'}
                        </p>
                    </div>

                    {/* Balanced Right Column (40px) for Mathematical True Center */}
                    {historyList.length > 0 ? (
                        <button
                            type="button"
                            onClick={() => setShowClearAllModal(true)}
                            style={{
                                fontFamily: 'inherit',
                                touchAction: 'manipulation',
                                WebkitTapHighlightColor: 'transparent',
                                transition: 'transform 80ms ease-out',
                            }}
                            className="w-10 h-10 rounded-full bg-rose-500/25 hover:bg-rose-500/40 text-rose-100 border border-rose-300/35 active:scale-95 flex items-center justify-center shadow-xs cursor-pointer shrink-0"
                            title={language === 'bn' ? 'সব মুছুন' : 'Clear All'}
                            aria-label={language === 'bn' ? 'সব মুছুন' : 'Clear All'}
                        >
                            <Trash2 size={18} />
                        </button>
                    ) : (
                        <div className="w-10 h-10 shrink-0" aria-hidden="true" />
                    )}
                </div>
            </header>

            {/* Body Content with Balanced Vertical Gap below Header */}
            <div className="space-y-4 pt-3.5">

            {/* Summary Statistics Card */}
            <div className="p-5 rounded-3xl bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 text-white shadow-xl relative overflow-hidden">
                <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
                <div className="flex justify-between items-center relative z-10">
                    <div>
                        <p className="text-xs text-emerald-100 font-bold uppercase tracking-wider">
                            {language === 'bn' ? 'মোট সংরক্ষিত হিসাব' : 'Total Saved Calculations'}
                        </p>
                        <h3 className="text-2xl font-black mt-1">
                            {language === 'bn' ? toBengaliNumber(historyList.length) : historyList.length} টি
                        </h3>
                    </div>
                    <div className="text-right">
                        <p className="text-xs text-emerald-100 font-bold uppercase tracking-wider">
                            {language === 'bn' ? 'মোট হিসাবের পরিমাণ' : 'Total History Amount'}
                        </p>
                        <h3 className="text-2xl font-black mt-1">
                            ৳{language === 'bn' ? toBengaliNumber(totalHistoryAmount.toLocaleString()) : totalHistoryAmount.toLocaleString()}
                        </h3>
                    </div>
                </div>
            </div>

            {/* Loading Shimmer / Empty State / GPU-Optimized Memoized List */}
            {isLoading ? (
                <div className="space-y-3" aria-busy="true">
                    {[0, 1, 2].map((idx) => (
                        <div
                            key={idx}
                            className="bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/70 rounded-2xl p-4 flex items-center justify-between shadow-xs animate-pulse"
                        >
                            <div className="flex items-center space-x-3.5">
                                <div className="w-11 h-11 rounded-2xl bg-emerald-100/80 dark:bg-gray-700 shrink-0" />
                                <div className="space-y-2">
                                    <div className="h-3 w-32 bg-gray-200 dark:bg-gray-700 rounded-md" />
                                    <div className="h-4 w-24 bg-emerald-100 dark:bg-gray-700 rounded-md" />
                                </div>
                            </div>
                            <div className="flex items-center space-x-2">
                                <div className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-gray-700" />
                                <div className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-gray-700" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : historyList.length === 0 ? (
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/80 rounded-3xl p-12 text-center space-y-4 shadow-sm">
                    <div className="w-16 h-16 mx-auto rounded-3xl bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                        <Clock size={32} />
                    </div>
                    <div className="space-y-1">
                        <h3 className="text-lg font-bold text-gray-800 dark:text-white">
                            {language === 'bn' ? 'কোনো হিস্ট্রি সংরক্ষিত নেই' : 'No History Found'}
                        </h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                            {language === 'bn' ? 'হোম পেইজে হিসাব করে "সংরক্ষণ করুন" বাটনে চাপ দিন' : 'Calculate cash on home page and tap "Save"'}
                        </p>
                    </div>
                    <button
                        onClick={onBack}
                        className="px-6 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-lg shadow-emerald-600/20 active:scale-95 transition-all"
                    >
                        {language === 'bn' ? 'হোম পেইজে যান' : 'Go to Home'}
                    </button>
                </div>
            ) : (
                <div
                    style={{
                        overscrollBehavior: 'contain',
                        transform: 'translateZ(0)',
                    }}
                    className="space-y-3"
                >
                    {preparedHistoryList.map(({ item, displayDate }) => (
                        <HistoryRecordCard
                            key={item.id}
                            item={item}
                            displayDate={displayDate}
                            language={language}
                            onOpenDetail={handleOpenDetail}
                            onRequestDelete={handleRequestDelete}
                        />
                    ))}
                </div>
            )}
            </div>

            {/* Modal: Full-Screen Item Detail View (React Portal -> document.body) */}
            {typeof document !== 'undefined' && createPortal(
                <AnimatePresence>
                    {selectedDetail && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            onClick={() => {
                                setSelectedDetail(null);
                                setIsExpanded(false);
                            }}
                            style={{
                                paddingTop: 'calc(max(env(safe-area-inset-top, 0px), 14px) + 8px)',
                                paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 12px)',
                            }}
                            className="fixed inset-0 w-screen h-screen h-[100dvh] z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-xs font-siliguri"
                        >
                            <motion.div
                                initial={{ scale: 0.95, y: 18, opacity: 0 }}
                                animate={{ scale: 1, y: 0, opacity: 1 }}
                                exit={{ scale: 0.95, y: 14, opacity: 0 }}
                                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                                onClick={(e) => e.stopPropagation()}
                                className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-5 max-w-md w-full h-full max-h-[92dvh] shadow-2xl relative overflow-hidden flex flex-col justify-between"
                            >
                                {/* Modal Header & Date */}
                                <div className="flex flex-col items-center justify-center text-center border-b border-gray-100 dark:border-gray-800 pb-2.5 relative w-full shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSelectedDetail(null);
                                            setIsExpanded(false);
                                        }}
                                        className="absolute right-0 top-0 p-1.5 text-gray-400 hover:text-gray-600 rounded-full font-bold cursor-pointer"
                                        aria-label="বন্ধ করুন"
                                    >
                                        ✕
                                    </button>
                                    <h3 className="text-lg font-black text-gray-900 dark:text-white">
                                        হিসাবের রসিদ ও বিবরণী
                                    </h3>
                                    <div className="mt-1">
                                        <span className="inline-block whitespace-nowrap text-xs font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-3.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                                            তারিখ: {selectedDetail.timestamp ? formatBengaliFullDateTime(selectedDetail.timestamp) : (selectedDetail.formattedDate || formatBengaliFullDateTime(Date.now()))}
                                        </span>
                                    </div>
                                </div>

                                {/* Centrally Balanced Grand Total Card */}
                                <div className="w-full bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-md rounded-2xl p-3.5 text-center space-y-0.5 relative overflow-hidden shrink-0 my-2">
                                    <p className="text-[11px] uppercase tracking-widest text-emerald-100 font-bold">
                                        মোট ক্যাশ পরিমাণ
                                    </p>
                                    <h1 className="text-3xl font-extrabold text-amber-300 drop-shadow-sm tracking-tight">
                                        ৳{selectedDetail.totalAmount.toLocaleString()}
                                    </h1>
                                    <div className="pt-0.5 flex justify-center">
                                        <span className="inline-block text-[11px] font-black text-emerald-950 bg-amber-300 px-3.5 py-0.5 rounded-full shadow-xs">
                                            মোট নোট: {selectedDetail.totalNotes} টি
                                        </span>
                                    </div>
                                </div>

                                {/* Scrollable Notes Breakdown Area */}
                                <div className="flex-1 overflow-y-auto overscroll-contain pr-1 space-y-1.5 no-scrollbar border-t border-b border-gray-100 dark:border-gray-800 py-2 min-h-0">
                                    <p className="text-[11px] font-black text-gray-500 uppercase tracking-wider mb-1">
                                        নোটের বিস্তারিত হিসাব:
                                    </p>
                                    {displayedNotes.map((noteValue) => {
                                        const count = selectedDetail.counts?.[noteValue] || 0;
                                        const style = NOTE_ROW_STYLES[noteValue] || NOTE_ROW_STYLES[1];

                                        return (
                                            <div
                                                key={noteValue}
                                                className={`flex items-center justify-between py-1.5 px-3 rounded-xl border text-xs font-bold transition-all ${style.bg}`}
                                            >
                                                <span className="font-extrabold text-xs sm:text-sm">
                                                    ৳{noteValue}
                                                </span>
                                                <span className={`px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-black border ${style.badge}`}>
                                                    {count} টি
                                                </span>
                                                <span className={`font-extrabold text-xs sm:text-sm ${style.subtotal}`}>
                                                    ৳{(noteValue * count).toLocaleString()}
                                                </span>
                                            </div>
                                        );
                                    })}

                                    {/* Expand / Collapse Button if active notes > 4 */}
                                    {activeNotesList.length > 4 && (
                                        <button
                                            type="button"
                                            onClick={() => setIsExpanded(!isExpanded)}
                                            className="w-full py-1.5 px-3 mt-1 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 rounded-xl font-black text-xs flex items-center justify-center space-x-1 transition-all border border-emerald-200 dark:border-emerald-800/60 active:scale-98 shadow-xs"
                                        >
                                            <span>{isExpanded ? 'সংক্ষিপ্ত করুন (▲)' : `পুরো হিসাব দেখুন (${toBengaliNumber(activeNotesList.length)}টি নোট) (▼)`}</span>
                                        </button>
                                    )}
                                </div>

                                {/* Sticky / Fixed Bottom Action Section */}
                                <div className="sticky bottom-0 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md pt-2 pb-1 border-t border-gray-100 dark:border-gray-800 shrink-0 space-y-2">
                                    <p className="text-[10px] text-gray-400 dark:text-gray-500 font-semibold text-center">
                                        এটা অটোমেটিক সিস্টেম জেনারেট রসিদ
                                    </p>

                                    <div className="flex items-center justify-between gap-2.5 w-full">
                                        <button
                                            type="button"
                                            onClick={handleDownloadImage}
                                            disabled={isDownloading}
                                            className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-black text-xs rounded-xl shadow-md flex items-center justify-center space-x-1.5 transition-all cursor-pointer"
                                        >
                                            <Download size={15} />
                                            <span>{isDownloading ? 'রসিদ তৈরি হচ্ছে...' : 'সম্পূর্ণ রসিদ ডাউনলোড'}</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedDetail(null);
                                                setIsExpanded(false);
                                            }}
                                            className="py-2.5 px-4 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-bold text-xs rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-all active:scale-98 cursor-pointer"
                                        >
                                            বন্ধ করুন
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>,
                document.body
            )}

            {/* Confirmation Modal: Delete Single Item (React Portal -> document.body) */}
            {typeof document !== 'undefined' && createPortal(
                <AnimatePresence>
                    {itemToDelete && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            onClick={() => setItemToDelete(null)}
                            className="fixed inset-0 w-screen h-screen h-[100dvh] z-[9999] flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs font-siliguri"
                        >
                            <motion.div
                                initial={{ scale: 0.93, y: 12, opacity: 0 }}
                                animate={{ scale: 1, y: 0, opacity: 1 }}
                                exit={{ scale: 0.94, y: 8, opacity: 0 }}
                                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                                onClick={(e) => e.stopPropagation()}
                                className="bg-white dark:bg-gray-900 rounded-3xl p-6 max-w-sm w-full shadow-2xl text-center space-y-4 border border-rose-500/20"
                            >
                                <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-100 dark:bg-rose-950/50 flex items-center justify-center text-rose-600">
                                    <AlertTriangle size={24} />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-base font-black text-gray-800 dark:text-white">হিস্ট্রি আইটেম মুছে ফেলবেন?</h3>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{itemToDelete.timestamp ? formatBengaliFullDateTime(itemToDelete.timestamp) : itemToDelete.formattedDate} তারিখের ৳{itemToDelete.totalAmount.toLocaleString()} টাকার রেকর্ডটি স্থায়ীভাবে ডিলিট হয়ে যাবে।</p>
                                </div>
                                <div className="flex space-x-3 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => handleDeleteItem(itemToDelete.id)}
                                        className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-bold text-xs rounded-xl shadow-md transition-transform cursor-pointer"
                                    >
                                        ডিলিট করুন
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setItemToDelete(null)}
                                        className="flex-1 py-2.5 bg-gray-100 dark:bg-gray-800 active:scale-95 text-gray-700 dark:text-gray-300 font-bold text-xs rounded-xl transition-transform cursor-pointer"
                                    >
                                        বাতিল
                                    </button>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>,
                document.body
            )}

            {/* Confirmation Modal: Clear All (React Portal -> document.body) */}
            {typeof document !== 'undefined' && createPortal(
                <AnimatePresence>
                    {showClearAllModal && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            onClick={() => setShowClearAllModal(false)}
                            className="fixed inset-0 w-screen h-screen h-[100dvh] z-[9999] flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs font-siliguri"
                        >
                            <motion.div
                                initial={{ scale: 0.93, y: 12, opacity: 0 }}
                                animate={{ scale: 1, y: 0, opacity: 1 }}
                                exit={{ scale: 0.94, y: 8, opacity: 0 }}
                                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                                onClick={(e) => e.stopPropagation()}
                                className="bg-white dark:bg-gray-900 rounded-3xl p-6 max-w-sm w-full shadow-2xl text-center space-y-4 border border-rose-500/20"
                            >
                                <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-100 dark:bg-rose-950/50 flex items-center justify-center text-rose-600">
                                    <Trash2 size={24} />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-base font-black text-gray-800 dark:text-white">সমস্ত হিস্ট্রি মুছে ফেলবেন?</h3>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">আপনার সংরক্ষিত সকল ক্যাশ হিসাব স্থায়ীভাবে মুছে যাবে। এটি আর ফিরিয়ে আনা যাবে না।</p>
                                </div>
                                <div className="flex space-x-3 pt-2">
                                    <button
                                        type="button"
                                        onClick={handleClearAll}
                                        className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-bold text-xs rounded-xl shadow-md transition-transform cursor-pointer"
                                    >
                                        হ্যাঁ, মুছে ফেলুন
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setShowClearAllModal(false)}
                                        className="flex-1 py-2.5 bg-gray-100 dark:bg-gray-800 active:scale-95 text-gray-700 dark:text-gray-300 font-bold text-xs rounded-xl transition-transform cursor-pointer"
                                    >
                                        বাতিল
                                    </button>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>,
                document.body
            )}

            {/* TOP-LEVEL ANIMATED SUCCESS POPUP: DOWNLOAD COMPLETE (React Portal) */}
            {typeof document !== 'undefined' && createPortal(
                <AnimatePresence>
                    {downloadSuccessPopup && (
                        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
                            <motion.div
                                initial={{ scale: 0.6, opacity: 0, y: 20 }}
                                animate={{ scale: 1, opacity: 1, y: 0 }}
                                exit={{ scale: 0.8, opacity: 0, y: -20 }}
                                transition={{ type: "spring", stiffness: 450, damping: 25 }}
                                className="bg-white dark:bg-gray-900 border-2 border-emerald-500/30 rounded-3xl p-6 max-w-xs w-full shadow-2xl text-center space-y-3 mx-4"
                            >
                                <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-inner">
                                    <Check size={36} className="stroke-[3]" />
                                </div>
                                <h3 className="text-lg font-black text-gray-900 dark:text-white leading-tight">
                                    রসিদ সফলভাবে ডাউনলোড হয়েছে!
                                </h3>
                                <p className="text-xs text-gray-500 dark:text-gray-400 font-bold leading-normal">
                                    আপনার ডিভাইসের গ্যালারি অথবা ফাইলে সংরক্ষিত হয়েছে।
                                </p>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>,
                document.body
            )}

            {/* TOP-LEVEL ANIMATED SUCCESS POPUP: DELETE COMPLETE (React Portal) */}
            {typeof document !== 'undefined' && createPortal(
                <AnimatePresence>
                    {deleteSuccessPopup && (
                        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
                            <motion.div
                                initial={{ scale: 0.6, opacity: 0, y: 20 }}
                                animate={{ scale: 1, opacity: 1, y: 0 }}
                                exit={{ scale: 0.8, opacity: 0, y: -20 }}
                                transition={{ type: "spring", stiffness: 450, damping: 25 }}
                                className="bg-white dark:bg-gray-900 border-2 border-rose-500/30 rounded-3xl p-6 max-w-xs w-full shadow-2xl text-center space-y-3 mx-4"
                            >
                                <div className="w-16 h-16 mx-auto rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shadow-inner">
                                    <Trash2 size={34} className="stroke-[2.5]" />
                                </div>
                                <h3 className="text-lg font-black text-gray-900 dark:text-white leading-tight">
                                    হিসাবটি সফলভাবে মুছে ফেলা হয়েছে!
                                </h3>
                                <p className="text-xs text-gray-500 dark:text-gray-400 font-bold leading-normal">
                                    হিস্ট্রি তালিকা থেকে রেকর্ডটি স্থায়ীভাবে সরানো হয়েছে।
                                </p>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>,
                document.body
            )}
        </motion.div>
    );
};

export default HistoryPage;
