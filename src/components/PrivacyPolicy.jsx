import React, { useEffect, useContext, useCallback, memo } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { AppContext } from '../context/AppContext';
import { CURRENT_APP_VERSION } from '../utils/versionService';
import { toBengaliNumber } from '../utils/bengaliUtils';

const PRIVACY_POLICY_URL = 'https://hisabnamaapp-privacy.netlify.app/';
const POLICY_BN_FONT = "'Anek Bangla', sans-serif";
const POLICY_EN_FONT = "'Anek Bangla', sans-serif";

// 1. Data Storage & Privacy: Multi-Tone Shield-Lock SVG
const ShieldLockColorIcon = memo(({ size = 28 }) => (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <path d="M24 5L8 11.5V22.5C8 33.2 14.9 41.6 24 44C33.1 41.6 40 33.2 40 22.5V11.5L24 5Z" fill="#10B981" />
        <path d="M24 9L12 13.8V22.5C12 30.8 17.2 37.5 24 39.8C30.8 37.5 36 30.8 36 22.5V13.8L24 9Z" fill="#059669" />
        <rect x="18" y="22" width="12" height="10" rx="2.8" fill="#FFFFFF" />
        <path d="M20.5 22V19.2C20.5 17.2 22.1 15.6 24 15.6C25.9 15.6 27.5 17.2 27.5 19.2V22" stroke="#FDE047" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="24" cy="27" r="1.7" fill="#059669" />
    </svg>
));

// 2. App Features & Functions: Multi-Tone Feature Modules SVG
const AppFeaturesColorIcon = memo(({ size = 28 }) => (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <rect x="6" y="6" width="16" height="16" rx="5" fill="#3B82F6" />
        <rect x="26" y="6" width="16" height="16" rx="5" fill="#F59E0B" />
        <rect x="6" y="26" width="16" height="16" rx="5" fill="#10B981" />
        <rect x="26" y="26" width="16" height="16" rx="5" fill="#8B5CF6" />
        <path d="M11 14H17M14 11V17" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="34" cy="14" r="3.5" fill="#FEF3C7" />
        <path d="M11 34L13.5 36.5L18 31.5" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="30.5" y="31.5" width="7" height="5" rx="1.5" fill="#EDE9FE" />
    </svg>
));

// 3. Permissions & Device Access: Multi-Tone Bell + Location Pin SVG
const PermissionsColorIcon = memo(({ size = 28 }) => (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <rect x="5" y="6" width="38" height="36" rx="10" fill="#FEF3C7" stroke="#FCD34D" strokeWidth="1.8" />
        <path d="M24 12C19.6 12 16 15.6 16 20V25.5L13.5 29H34.5L32 25.5V20C32 15.6 28.4 12 24 12Z" fill="#F59E0B" />
        <path d="M21 31C21.5 32.8 22.6 34 24 34C25.4 34 26.5 32.8 27 31H21Z" fill="#B45309" />
        <circle cx="33" cy="15" r="5" fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="2" />
    </svg>
));

// 4. Updates & Third-Party Services: Multi-Tone Play Update SVG
const UpdatesColorIcon = memo(({ size = 28 }) => (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <circle cx="24" cy="24" r="19" fill="#E0F2FE" stroke="#7DD3FC" strokeWidth="1.8" />
        <path d="M35 24C35 30.1 30.1 35 24 35C17.9 35 13 30.1 13 24C13 17.9 17.9 13 24 13" stroke="#0284C7" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M24 29.5V17.5M24 17.5L19 22.5M24 17.5L29 22.5" stroke="#059669" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="34" cy="14" r="4.2" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.8" />
    </svg>
));

// 5. User Control & Data Deletion: Multi-Tone User-Control SVG
const UserControlColorIcon = memo(({ size = 28 }) => (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <rect x="6" y="7" width="36" height="34" rx="10" fill="#FFE4E6" stroke="#FDA4AF" strokeWidth="1.8" />
        <path d="M16 18H32M21 15H27" stroke="#E11D48" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M18 18L19.4 33C19.5 34.4 20.6 35.5 22 35.5H26C27.4 35.5 28.5 34.4 28.6 33L30 18H18Z" fill="#F43F5E" />
        <path d="M22 23V30.5M26 23V30.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
));

// 6. Realistic Multi-Tone Colorful Website Globe SVG Icon (Bottom Scroll-Down Link)
const ColorfulWebsiteGlobeIcon = memo(({ size = 44 }) => (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
            <linearGradient id="globeOceanGrad" x1="8" y1="6" x2="48" y2="50" gradientUnits="userSpaceOnUse">
                <stop stopColor="#38BDF8" />
                <stop offset="0.55" stopColor="#0284C7" />
                <stop offset="1" stopColor="#1D4ED8" />
            </linearGradient>
        </defs>
        <circle cx="28" cy="28" r="22" fill="url(#globeOceanGrad)" stroke="#E0F2FE" strokeWidth="2.2" />
        {/* Emerald Continents */}
        <path d="M16 17C19 14 24 14.5 25.5 18C27 21.5 22.5 24 20 25.5C17.5 27 14 25 13.5 21.5C13.2 19.5 14.5 18 16 17Z" fill="#10B981" />
        <path d="M31 24C34.5 22.5 40 24 41.5 28.5C42.8 32.5 39 38 35 38.5C31.5 39 29 35 28.5 31.5C28 28 29 25 31 24Z" fill="#34D399" />
        <path d="M18 35C20.5 34 24 36.5 23.5 39.5C23 42 19.5 43.5 17 41.5C15 40 16 36 18 35Z" fill="#10B981" />
        {/* Crisp Latitude / Longitude Rings */}
        <ellipse cx="28" cy="28" rx="10.5" ry="21.5" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.6" />
        <path d="M7 28H49" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.6" />
        <path d="M11 18.5C16.5 21 39.5 21 45 18.5" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1.4" />
        <path d="M11 37.5C16.5 35 39.5 35 45 37.5" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1.4" />
        {/* Golden External Link Badge */}
        <circle cx="43.5" cy="43.5" r="8.5" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2.2" />
        <path d="M40.8 46.2L46.2 40.8M46.2 40.8H42.2M46.2 40.8V44.8" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
));

const PrivacyPolicy = ({ onBack }) => {
    const { language } = useContext(AppContext);
    const isEn = language === 'en';

    const openExternalWebsite = useCallback(async () => {
        try {
            if (Capacitor.isNativePlatform()) {
                await Browser.open({ url: PRIVACY_POLICY_URL });
            } else {
                window.open(PRIVACY_POLICY_URL, '_blank', 'noopener,noreferrer');
            }
        } catch (_) {
            window.open(PRIVACY_POLICY_URL, '_blank', 'noopener,noreferrer');
        }
    }, []);

    // Lock background scroll & handle Android Hardware Back Button cleanly
    useEffect(() => {
        const prevBody = document.body.style.overflow;
        const prevHtml = document.documentElement.style.overflow;
        document.body.style.overflow = 'hidden';
        document.documentElement.style.overflow = 'hidden';

        let backHandle = null;
        if (Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android') {
            CapacitorApp.addListener('backButton', () => {
                if (typeof onBack === 'function') onBack();
            })
                .then((h) => {
                    backHandle = h;
                })
                .catch(() => {});
        }

        const handleEsc = (e) => {
            if (e.key === 'Escape' && typeof onBack === 'function') {
                onBack();
            }
        };
        window.addEventListener('keydown', handleEsc);

        return () => {
            document.body.style.overflow = prevBody;
            document.documentElement.style.overflow = prevHtml;
            window.removeEventListener('keydown', handleEsc);
            if (backHandle && typeof backHandle.remove === 'function') {
                backHandle.remove().catch(() => {});
            }
        };
    }, [onBack]);

    const sections = isEn
        ? [
              {
                  id: 'storage',
                  title: 'Data Storage & Privacy',
                  accent: 'border-t-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/25 border-emerald-200/80 dark:border-emerald-800/50',
                  iconBg: 'bg-emerald-100 dark:bg-emerald-900/50',
                  Icon: ShieldLockColorIcon,
                  points: [
                      'All your cash note counts, 30-day cash history, financial calculator receipts, custom prayer/Ramadan times, theme, and language settings are stored strictly offline on your own device (localStorage).',
                      'Hisabnama requires no account login or registration and never collects, uploads, or sells your personal or financial data to any external server or third party.',
                  ],
              },
              {
                  id: 'features',
                  title: 'App Features & Functions',
                  accent: 'border-t-indigo-500 bg-indigo-50/60 dark:bg-indigo-950/25 border-indigo-200/80 dark:border-indigo-800/50',
                  iconBg: 'bg-indigo-100 dark:bg-indigo-900/50',
                  Icon: AppFeaturesColorIcon,
                  points: [
                      'Cash & Banknote Counter: Fast offline counting for 1–1000 Taka notes with Custom Numeric Keypad, 30-day Cash History, and receipt sharing.',
                      'Age Calculator PRO: Precise years, months, days, next birthday countdown, and full lifetime breakdown.',
                      'Calculator Hub: Standard calculator plus 9 financial calculators (EMI, GST/VAT, RD, FD, Loan Compare, Interest Rate, SIP, Currency, Discount) with saved receipts.',
                      'Prayer Times & Ramadan Tracker: Accurate 5-waqt countdown, Rakaat details, custom prayer times, and 30-day Ramadan Sehri/Iftar reminders.',
                      'Smart Half-Wheel Calendar: Interactive arc date dial, full-month 1950–2099 explorer, and monthly/yearly progress stats.',
                  ],
              },
              {
                  id: 'permissions',
                  title: 'Device Data & Permissions',
                  accent: 'border-t-amber-500 bg-amber-50/60 dark:bg-amber-950/25 border-amber-200/80 dark:border-amber-800/50',
                  iconBg: 'bg-amber-100 dark:bg-amber-900/50',
                  Icon: PermissionsColorIcon,
                  points: [
                      'Notifications (POST_NOTIFICATIONS, VIBRATE, WAKE_LOCK, RECEIVE_BOOT_COMPLETED): Used solely to deliver your local offline prayer & Ramadan Sehri/Iftar reminders.',
                      'Location (Optional GPS): Used only when you enable automatic district detection to calculate accurate local prayer times—never tracked or uploaded.',
                      'Internet & Network State: Used for loading district prayer schedules when online, official Play Store update checks, and optional support messages.',
                      'Zero Broad Storage Access: Gallery/media storage permissions are explicitly removed; receipt sharing uses Android’s secure native Share Sheet.',
                  ],
              },
              {
                  id: 'updates',
                  title: 'App Updates & Third-Party Services',
                  accent: 'border-t-sky-500 bg-sky-50/60 dark:bg-sky-950/25 border-sky-200/80 dark:border-sky-800/50',
                  iconBg: 'bg-sky-100 dark:bg-sky-900/50',
                  Icon: UpdatesColorIcon,
                  points: [
                      'Official Google Play In-App Updates (@capawesome/capacitor-app-update) are used to notify you securely when a newer verified version is released on Google Play Store.',
                      'External links (such as Play Store or our official privacy website) open safely via Android’s native browser only when you tap them.',
                  ],
              },
              {
                  id: 'control',
                  title: 'User Control & Data Deletion',
                  accent: 'border-t-rose-500 bg-rose-50/60 dark:bg-rose-950/25 border-rose-200/80 dark:border-rose-800/50',
                  iconBg: 'bg-rose-100 dark:bg-rose-900/50',
                  Icon: UserControlColorIcon,
                  points: [
                      'You have 100% control over your data: clear active counts anytime using "Clear", delete single or all saved Cash History & Calculator Receipts, or reset custom prayer/Ramadan times in one tap.',
                      'Clearing app storage in Android Settings or uninstalling Hisabnama permanently deletes all locally stored data from your device.',
                  ],
              },
          ]
        : [
              {
                  id: 'storage',
                  title: 'তথ্য সংরক্ষণ ও গোপনীয়তা',
                  accent: 'border-t-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/25 border-emerald-200/80 dark:border-emerald-800/50',
                  iconBg: 'bg-emerald-100 dark:bg-emerald-900/50',
                  Icon: ShieldLockColorIcon,
                  points: [
                      'আপনার টাকার নোটের হিসাব, ৩০ দিনের ক্যাশ হিস্ট্রি, ক্যালকুলেটরের সংরক্ষিত রশিদ, কাস্টম নামাজ/রমজান সময়, থিম ও ভাষা সেটিংস সম্পূর্ণ অফলাইনে আপনার নিজস্ব ডিভাইসে (localStorage) সংরক্ষিত থাকে।',
                      'হিসাবনামা ব্যবহারে কোনো অ্যাকাউন্ট বা লগইন প্রয়োজন হয় না এবং আপনার কোনো ব্যক্তিগত বা আর্থিক তথ্য কোনো সার্ভারে পাঠানো বা তৃতীয় পক্ষের কাছে বিক্রি করা হয় না।',
                  ],
              },
              {
                  id: 'features',
                  title: 'অ্যাপের মূল ফিচার ও কাজ',
                  accent: 'border-t-indigo-500 bg-indigo-50/60 dark:bg-indigo-950/25 border-indigo-200/80 dark:border-indigo-800/50',
                  iconBg: 'bg-indigo-100 dark:bg-indigo-900/50',
                  Icon: AppFeaturesColorIcon,
                  points: [
                      'ক্যাশ ও নোট গণনা: ১ থেকে ১০০০ টাকার নোট দ্রুত গণনা, কাস্টম নিউমেরিক কিবোর্ড, ৩০ দিনের হিস্ট্রি সংরক্ষণ ও রশিদ শেয়ার।',
                      'বয়স ক্যালকুলেটর PRO: বছর, মাস, দিন, পরবর্তী জন্মদিন ও পূর্ণাঙ্গ জীবন পরিসংখ্যান নির্ণয়।',
                      'ক্যালকুলেটর হাব: সাধারণ ক্যালকুলেটর ও ৯টি আর্থিক টুল (EMI, GST/VAT, RD, FD, লোন তুলনা, সুদের হার, SIP, মুদ্রা রূপান্তর, ডিসকাউন্ট) এবং রশিদ সংরক্ষণ।',
                      'নামাজের সময়সূচি ও রমজান ট্র্যাকার: ৫ ওয়াক্তের লাইভ কাউন্টডাউন, রাকাতের বিবরণ, কাস্টম সময় এবং ৩০ দিনের সেহরি-ইফতার রিমাইন্ডার।',
                      'স্মার্ট অর্ধ-চাকা ক্যালেন্ডার: ঘূর্ণায়মান ডেট ডায়াল, ১৯৫০–২০৯৯ পূর্ণাঙ্গ মাস এক্সপ্লোরার এবং মাসিক ও বাৎসরিক অগ্রগতি।',
                  ],
              },
              {
                  id: 'permissions',
                  title: 'ব্যবহৃত ডেটা ও ডিভাইস অনুমতি',
                  accent: 'border-t-amber-500 bg-amber-50/60 dark:bg-amber-950/25 border-amber-200/80 dark:border-amber-800/50',
                  iconBg: 'bg-amber-100 dark:bg-amber-900/50',
                  Icon: PermissionsColorIcon,
                  points: [
                      'নোটিফিকেশন অনুমতি (POST_NOTIFICATIONS, VIBRATE, WAKE_LOCK, RECEIVE_BOOT_COMPLETED): শুধুমাত্র আপনার সেট করা নামাজ ও রমজানের সেহরি-ইফতার রিমাইন্ডার লোকালি দেখানোর কাজে ব্যবহৃত হয়।',
                      'লোকেশন অনুমতি (ঐচ্ছিক GPS): শুধুমাত্র আপনার জেলার সঠিক নামাজের সময় বের করতে ব্যবহৃত হয়—কখনোই ট্র্যাক বা সার্ভারে সংরক্ষণ করা হয় না।',
                      'ইন্টারনেট ও নেটওয়ার্ক: অনলাইনে জেলার নামাজের সময়সূচি আপডেট, প্লে স্টোর আপডেট চেক ও ঐচ্ছিক ফিডব্যাক পাঠানোর কাজে ব্যবহৃত হয়।',
                      'কোনো গ্যালারি/স্টোরেজ পারমিশন নেই: Broad Media/Storage অনুমতি সম্পূর্ণভাবে বাদ দেওয়া হয়েছে; রশিদ শেয়ার করতে Android-এর নিরাপদ নেটিভ Share Sheet ব্যবহৃত হয়।',
                  ],
              },
              {
                  id: 'updates',
                  title: 'অ্যাপ আপডেট ও থার্ড-পার্টি সেবা',
                  accent: 'border-t-sky-500 bg-sky-50/60 dark:bg-sky-950/25 border-sky-200/80 dark:border-sky-800/50',
                  iconBg: 'bg-sky-100 dark:bg-sky-900/50',
                  Icon: UpdatesColorIcon,
                  points: [
                      'গুগল প্লে স্টোরের অফিশিয়াল In-App Update (@capawesome/capacitor-app-update) ব্যবহার করে নতুন ভার্সন এলে নিরাপদে আপডেটের তথ্য দেখানো হয়।',
                      'যেকোনো বাহ্যিক লিংক (যেমন প্লে স্টোর বা গোপনীয়তা নীতি ওয়েবসাইট) কেবল আপনার ক্লিকের পরই নিরাপদ ব্রাউজারে ওপেন হয়।',
                  ],
              },
              {
                  id: 'control',
                  title: 'ইউজারের নিয়ন্ত্রণ ও তথ্য মুছে ফেলা',
                  accent: 'border-t-rose-500 bg-rose-50/60 dark:bg-rose-950/25 border-rose-200/80 dark:border-rose-800/50',
                  iconBg: 'bg-rose-100 dark:bg-rose-900/50',
                  Icon: UserControlColorIcon,
                  points: [
                      'আপনি যেকোনো সময় হোম পেজের "ক্লিয়ার করুন", হিস্ট্রি বা রশিদ পেজের ডিলিট বাটন এবং কাস্টম সময় রিসেট অপশন দিয়ে নিজের সব সংরক্ষিত তথ্য মুছে ফেলতে পারেন।',
                      'এছাড়া ফোনের Settings থেকে অ্যাপের ডেটা ক্লিয়ার করলে বা অ্যাপ আনইনস্টল করলে ডিভাইস থেকে সব তথ্য স্থায়ীভাবে মুছে যাবে।',
                  ],
              },
          ];

    if (typeof document === 'undefined') return null;

    return createPortal(
        <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0, transitionEnd: { transform: 'none' } }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            style={{ fontFamily: isEn ? POLICY_EN_FONT : POLICY_BN_FONT }}
            className={`${isEn ? 'font-sans' : 'calendar-page-font'} fixed inset-0 w-screen h-screen h-[100dvh] z-[9999] bg-slate-50 dark:bg-gray-950 flex flex-col select-none`}
        >
            {/* Full-Bleed Colored Top Header (Exact match to Custom Ramadan, Age, Calculator, Calendar & History) */}
            <header
                style={{
                    paddingTop: 'calc(max(env(safe-area-inset-top, 0px), 14px) + 12px)',
                }}
                className="w-full px-4 pb-3.5 bg-gradient-to-r from-[#0C2D48] via-[#0B3B3C] to-[#162447] text-white shadow-lg border-b border-amber-200/20 shrink-0"
            >
                <div className="max-w-lg mx-auto grid grid-cols-[40px_1fr_40px] items-center gap-2">
                    <button
                        type="button"
                        onClick={onBack}
                        style={{ fontFamily: 'inherit', touchAction: 'manipulation', transition: 'transform 80ms ease-out' }}
                        className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 active:scale-95 text-white border border-white/20 flex items-center justify-center cursor-pointer shrink-0"
                        aria-label={isEn ? 'Go Back' : 'ফিরে যান'}
                    >
                        <ArrowLeft size={20} />
                    </button>

                    <div className="text-center min-w-0">
                        <h1 className="text-lg sm:text-xl font-black text-white tracking-wide leading-[1.45] truncate overflow-visible">
                            {isEn ? 'Privacy Policy' : 'গোপনীয়তা নীতি'}
                        </h1>
                        <p className="text-[11px] font-semibold text-[#FDE68A]/95 leading-[1.45] truncate overflow-visible">
                            {isEn ? 'Your data security & app policy' : 'আপনার তথ্যের নিরাপত্তা ও অ্যাপের নীতিমালা'}
                        </p>
                    </div>

                    <div className="w-10 h-10 shrink-0" aria-hidden="true" />
                </div>
            </header>

            {/* Scrollable Point-by-Point Policy Content */}
            <div
                style={{
                    WebkitOverflowScrolling: 'touch',
                    paddingBottom: 'calc(max(env(safe-area-inset-bottom, 0px), 16px) + 28px)',
                }}
                className="flex-1 overflow-y-auto overscroll-contain px-3.5 pt-4 no-scrollbar"
            >
                <div className="max-w-lg mx-auto space-y-3.5">
                    {/* Intro Trust Banner */}
                    <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700 text-white shadow-md border border-emerald-400/30 flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-white/95 border border-white/40 flex items-center justify-center shrink-0 shadow-sm">
                            <ShieldLockColorIcon size={32} />
                        </div>
                        <div className="min-w-0">
                            <h2 className="text-sm sm:text-base font-black leading-[1.45] overflow-visible">
                                {isEn ? '100% Offline & Privacy-First' : '১০০% অফলাইন ও নিরাপদ ব্যবহার'}
                            </h2>
                            <p className="text-xs font-medium text-emerald-50/95 leading-[1.55] mt-0.5 overflow-visible">
                                {isEn
                                    ? `Hisabnama v${CURRENT_APP_VERSION} keeps all your financial records safely on your own device.`
                                    : `হিসাবনামা v${toBengaliNumber(CURRENT_APP_VERSION)} আপনার সব হিসাব সম্পূর্ণভাবে আপনার নিজস্ব ফোনেই সুরক্ষিত রাখে।`}
                            </p>
                        </div>
                    </div>

                    {/* 5 Structured Codebase-Verified Policy Sections */}
                    {sections.map(({ id, title, accent, iconBg, Icon, points }) => (
                        <section
                            key={id}
                            className={`rounded-2xl p-4 border border-t-4 shadow-xs space-y-2.5 ${accent}`}
                        >
                            <div className="flex items-center gap-2.5">
                                <div className={`w-10 h-10 rounded-xl ${iconBg} flex items-center justify-center shrink-0 shadow-2xs`}>
                                    <Icon size={24} />
                                </div>
                                <h3 className="text-base font-black text-gray-900 dark:text-white leading-[1.45] overflow-visible">
                                    {title}
                                </h3>
                            </div>

                            <ul className="space-y-2 pl-1">
                                {points.map((pt, idx) => (
                                    <li
                                        key={idx}
                                        className="flex items-start gap-2 text-[13px] sm:text-sm font-medium text-gray-700 dark:text-gray-200 leading-[1.65] overflow-visible"
                                    >
                                        <span className="mt-2 w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 shrink-0" />
                                        <span>{pt}</span>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ))}

                    {/* Bottom Scroll-Down Clickable Colorful Website Button (URL Hidden from UI, Opens Official URL on Click) */}
                    <div className="pt-2">
                        <button
                            type="button"
                            onClick={openExternalWebsite}
                            style={{
                                touchAction: 'manipulation',
                                WebkitTapHighlightColor: 'transparent',
                                transition: 'transform 80ms ease-out',
                            }}
                            className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-[#0284C7] via-[#0EA5E9] to-[#0D9488] hover:from-[#0369A1] hover:to-[#0F766E] text-white border border-sky-300/40 shadow-lg shadow-sky-600/30 active:scale-95 cursor-pointer flex items-center justify-between gap-3"
                        >
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="w-10 h-10 rounded-xl bg-white/95 p-1 flex items-center justify-center shrink-0 shadow-xs">
                                    <ColorfulWebsiteGlobeIcon size={32} />
                                </div>
                                <span className="text-sm sm:text-[15px] font-black text-white leading-[1.45] overflow-visible truncate">
                                    {isEn ? 'Click to Visit Website' : 'ওয়েবসাইট দেখতে ক্লিক করুন'}
                                </span>
                            </div>
                            <div className="w-8 h-8 rounded-full bg-white/20 text-white flex items-center justify-center shrink-0">
                                <ExternalLink size={16} />
                            </div>
                        </button>
                    </div>
                </div>
            </div>
        </motion.div>,
        document.body
    );
};

export default PrivacyPolicy;
