import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import { openPlayStore, CURRENT_APP_VERSION } from '../utils/versionService';
import { toBengaliNumber } from '../utils/bengaliUtils';

const UPDATE_BN_FONT = "'CleanBengaliDigits', 'AlinurTatsamaNoDigits', 'Hind Siliguri', 'Noto Sans Bengali', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

// Realistic Multi-Tone Colorful Play Store + App Update Badge SVG Icon (Zero AI Sparkles)
const ColorfulPlayStoreUpdateIcon = ({ size = 60 }) => (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        {/* Soft White-Blue Rounded App Tile Base */}
        <rect x="6" y="8" width="46" height="46" rx="14" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.8" />
        {/* Colorful Play Store Geometric Triangle */}
        <path d="M18 19.2C18 17.6 19.7 16.6 21.1 17.4L34.5 25.2L29.3 30.4L18 19.2Z" fill="#10B981" />
        <path d="M18 19.2L29.3 30.4L18 41.6C17.4 41 17 40.1 17 39.1V21.7C17 20.7 17.4 19.8 18 19.2Z" fill="#2563EB" />
        <path d="M29.3 30.4L34.5 35.6L21.1 43.4C19.7 44.2 18 43.2 18 41.6L29.3 30.4Z" fill="#EF4444" />
        <path d="M34.5 25.2L41.2 29.1C42.5 29.9 42.5 31.7 41.2 32.5L34.5 36.4L29.3 30.4L34.5 25.2Z" fill="#F59E0B" />
        {/* Layered Emerald Upward Update Badge */}
        <circle cx="46" cy="46" r="12" fill="#059669" stroke="#FFFFFF" strokeWidth="2.8" />
        <path
            d="M46 51.2V40.8M46 40.8L41.8 45M46 40.8L50.2 45"
            stroke="#FFFFFF"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
);

export default function ForceUpdateModal({ minSupportedVersion, onUpdateNow }) {
    const [isUpdating, setIsUpdating] = useState(false);

    // Lock background scroll + swallow Escape key & Android Hardware Back Button so user cannot bypass update
    useEffect(() => {
        const prevBody = document.body.style.overflow;
        const prevHtml = document.documentElement.style.overflow;
        document.body.style.overflow = 'hidden';
        document.documentElement.style.overflow = 'hidden';

        const handleKeyDown = (e) => {
            if (e.key === 'Escape' || e.key === 'Backspace') {
                e.preventDefault();
                e.stopPropagation();
            }
        };
        window.addEventListener('keydown', handleKeyDown, { capture: true });

        let backButtonListener = null;
        if (Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android') {
            CapacitorApp.addListener('backButton', () => {
                // Intentionally block Android Hardware Back Button while Force Update is active
            })
                .then((handle) => {
                    backButtonListener = handle;
                })
                .catch(() => {});
        }

        return () => {
            document.body.style.overflow = prevBody;
            document.documentElement.style.overflow = prevHtml;
            window.removeEventListener('keydown', handleKeyDown, { capture: true });
            if (backButtonListener && typeof backButtonListener.remove === 'function') {
                backButtonListener.remove().catch(() => {});
            }
        };
    }, []);

    const handleUpdateClick = async () => {
        if (isUpdating) return;
        setIsUpdating(true);
        try {
            if (typeof onUpdateNow === 'function') {
                await onUpdateNow();
            } else {
                await openPlayStore();
            }
        } finally {
            setIsUpdating(false);
        }
    };

    if (typeof document === 'undefined') return null;

    return createPortal(
        <div
            style={{
                fontFamily: UPDATE_BN_FONT,
                paddingTop: 'max(env(safe-area-inset-top, 0px), 16px)',
                paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 16px)',
            }}
            className="calendar-page-font fixed inset-0 w-screen h-screen h-[100dvh] z-[99999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 select-none overflow-hidden"
            role="dialog"
            aria-modal="true"
            aria-labelledby="force-update-title"
        >
            <motion.div
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="relative w-full max-w-[360px] bg-white dark:bg-gray-900 rounded-[28px] shadow-2xl border border-emerald-500/30 dark:border-emerald-500/25 p-6 text-center overflow-hidden"
            >
                {/* Top Emerald-Blue-Amber Accent Bar */}
                <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#059669] via-[#10B981] to-[#F59E0B]" />

                {/* Colorful Real Play Store + Update Icon */}
                <div className="mx-auto mb-3.5 w-20 h-20 rounded-3xl bg-gradient-to-br from-emerald-50 via-sky-50 to-amber-50 dark:from-emerald-950/60 dark:to-slate-800 border border-emerald-200/80 dark:border-emerald-800/60 flex items-center justify-center shadow-inner">
                    <ColorfulPlayStoreUpdateIcon size={60} />
                </div>

                {/* Small Pill Tag Badge */}
                <div className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/70 border border-emerald-300/70 dark:border-emerald-700/60 text-emerald-800 dark:text-emerald-300 text-xs font-bold leading-[1.4] mb-2.5 overflow-visible">
                    <span>গুরুত্বপূর্ণ আপডেট</span>
                </div>

                {/* Title */}
                <h2
                    id="force-update-title"
                    className="text-xl sm:text-[22px] font-black text-gray-900 dark:text-white leading-[1.5] mb-2 overflow-visible"
                >
                    নতুন ভার্সন রিলিজ হয়েছে!
                </h2>

                {/* Body Message */}
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300 leading-[1.65] px-1 mb-4 overflow-visible">
                    হিসাবনামা অ্যাপের নতুন ভার্সন রিলিজ হয়েছে। আরও উন্নত, দ্রুত ও স্মুথ এক্সপেরিয়েন্স পেতে অনুগ্রহ করে প্লে স্টোর থেকে আপডেট করে নিন।
                </p>

                {/* Version Pill */}
                <div className="inline-flex items-center justify-center gap-2 bg-slate-100 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-full px-3.5 py-1 mb-5 text-xs text-slate-700 dark:text-gray-300 font-semibold leading-[1.5] overflow-visible">
                    <span>বর্তমান ভার্সন: v{toBengaliNumber(CURRENT_APP_VERSION)}</span>
                    {minSupportedVersion && (
                        <>
                            <span className="opacity-45">•</span>
                            <span className="text-emerald-700 dark:text-emerald-300 font-bold">নতুন: v{toBengaliNumber(minSupportedVersion)}</span>
                        </>
                    )}
                </div>

                {/* Single Mandatory Primary CTA Button */}
                <button
                    type="button"
                    onClick={handleUpdateClick}
                    disabled={isUpdating}
                    style={{
                        touchAction: 'manipulation',
                        transition: 'transform 80ms ease-out',
                    }}
                    className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#059669] to-[#10B981] hover:from-[#047857] hover:to-[#059669] active:scale-95 disabled:opacity-75 text-white font-bold text-[15px] shadow-lg shadow-emerald-600/30 inline-flex items-center justify-center gap-2 cursor-pointer leading-[1.5] overflow-visible"
                >
                    <span>{isUpdating ? 'প্লে স্টোর খোলা হচ্ছে...' : 'প্লে স্টোর থেকে আপডেট করুন'}</span>
                </button>
            </motion.div>
        </div>,
        document.body
    );
}
