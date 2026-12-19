import React, { useState, useEffect, useContext, useRef } from 'react';
import { Browser } from '@capacitor/browser';
import { Bell, Globe, User, RefreshCw, ChevronRight, Moon, Sun, ShieldCheck, ExternalLink, ShieldAlert, Headset, Download, Quote, Check } from 'lucide-react';
import { toBengaliNumber } from '../utils/bengaliUtils';
import { AppContext } from '../context/AppContext';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';
import { schedulePrayerNotifications, sendTestNotification } from '../utils/notificationService';
import { toPng } from 'html-to-image';
import { motion, AnimatePresence } from 'framer-motion';

const Settings = ({ setActiveTab }) => {
    const { language, setLanguage, theme, setTheme } = useContext(AppContext);
    const [notificationsEnabled, setNotificationsEnabled] = useState(false);
    const [appVersion] = useState('2.7.6');
    const cardRef = useRef(null);
    const [isDownloading, setIsDownloading] = useState(false);
    const [testNotifToast, setTestNotifToast] = useState(false);

    useEffect(() => {
        const checkPerms = async () => {
            try {
                const saved = localStorage.getItem('notificationsEnabled') === 'true';
                if (saved && Capacitor.isNativePlatform()) {
                    const perm = await LocalNotifications.checkPermissions();
                    if (perm.display === 'granted') {
                        setNotificationsEnabled(true);
                    } else {
                        localStorage.setItem('notificationsEnabled', 'false');
                        setNotificationsEnabled(false);
                    }
                }
            } catch (e) {
                console.warn('Check permissions error in Settings:', e);
            }
        };
        checkPerms();
    }, []);

    const toggleNotifications = async () => {
        try {
            if (!Capacitor.isNativePlatform()) {
                console.log('LocalNotifications toggled on Web platform - saving preference locally.');
                const nextState = !notificationsEnabled;
                setNotificationsEnabled(nextState);
                localStorage.setItem('notificationsEnabled', String(nextState));
                return;
            }

            if (!notificationsEnabled) {
                const permission = await LocalNotifications.requestPermissions();
                if (permission.display === 'granted') {
                    setNotificationsEnabled(true);
                    localStorage.setItem('notificationsEnabled', 'true');
                    await schedulePrayerNotifications();
                }
            } else {
                setNotificationsEnabled(false);
                localStorage.setItem('notificationsEnabled', 'false');
                const pending = await LocalNotifications.getPending();
                if (pending.notifications?.length > 0) {
                    await LocalNotifications.cancel(pending);
                }
            }
        } catch (e) {
            console.warn('Error toggling notifications in Settings:', e);
        }
    };

    // 1-Click Direct Website Redirect using Capacitor Browser & Window.open
    const openPrivacyPolicy = async () => {
        try {
            await Browser.open({ url: 'https://hisabnamaapp-privacy.netlify.app/' });
        } catch (e) {
            window.open('https://hisabnamaapp-privacy.netlify.app/', '_blank');
        }
    };

    const downloadCard = () => {
        if (!cardRef.current) return;
        setIsDownloading(true);
        toPng(cardRef.current, { cacheBust: true, pixelRatio: 3 })
            .then((dataUrl) => {
                const link = document.createElement('a');
                link.download = `Hisabnama_Quote_${new Date().getTime()}.png`;
                link.href = dataUrl;
                link.click();
                setIsDownloading(false);
            })
            .catch((err) => {
                console.error('Card download failed:', err);
                setIsDownloading(false);
            });
    };

    const t = {
        bn: {
            settings: 'সেটিংস',
            appSettings: 'অ্যাপ সেটিংস',
            devInfo: 'ডেভেলপর তথ্য',
            language: 'ভাষা (Language)',
            theme: 'থিম (Dark Mode)',
            support: 'সাপোর্ট ও যোগাযোগ',
            privacyPolicy: 'গোপনীয়তা নীতি',
            notifications: 'নোটিফিকেশন',
            devName: 'রাশেদুল করিম',
            devTitle: 'এ্যাপস ডেভেলপার (হিসাবনামা এ্যাপস)',
            quote: '“কথা বলার আগে চিন্তা করো, কারণ একটি শব্দও কারো হৃদয়ে গভীর ক্ষত তৈরি করতে পারে।”',
            author: '— রাশেদুল করিম',
            downloadCard: 'কার্ড ডাউনলোড করুন'
        },
        en: {
            settings: 'Settings',
            appSettings: 'App Settings',
            devInfo: 'Developer Info',
            language: 'Language (ভাষা)',
            theme: 'Theme (Dark Mode)',
            support: 'Support & Contact',
            privacyPolicy: 'Privacy Policy',
            notifications: 'Notifications',
            devName: 'Rasedul Karim',
            devTitle: 'Software Engineer',
            quote: '“Think before you speak, because a single word can leave a deep wound in someone’s heart.”',
            author: '— Rasedul Karim',
            downloadCard: 'Download Card'
        }
    }[language];

    // Section Headline Tag with subtle fill color
    const Section = ({ title, children, className = "" }) => (
        <div className={`space-y-3 w-full ${className}`}>
            <div className="inline-block px-4 py-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 dark:bg-emerald-950/30 text-xs font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-[0.15em] ml-1 select-none shadow-xs">
                {title}
            </div>
            <div className="space-y-2.5">
                {children}
            </div>
        </div>
    );

    // Dynamic light background and colored border helpers for each option
    const getItemStyle = (colorClass) => {
        if (colorClass.includes('blue')) {
            return {
                bg: 'bg-blue-50/90 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800/60 text-blue-600 dark:text-blue-400',
                iconBg: 'bg-blue-100 dark:bg-blue-900/60 text-blue-600 dark:text-blue-300'
            };
        }
        if (colorClass.includes('purple')) {
            return {
                bg: 'bg-purple-50/90 dark:bg-purple-950/40 border-purple-200 dark:border-purple-800/60 text-purple-600 dark:text-purple-400',
                iconBg: 'bg-purple-100 dark:bg-purple-900/60 text-purple-600 dark:text-purple-300'
            };
        }
        if (colorClass.includes('amber')) {
            return {
                bg: 'bg-amber-50/90 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/60 text-amber-600 dark:text-amber-400',
                iconBg: 'bg-amber-100 dark:bg-amber-900/60 text-amber-600 dark:text-amber-300'
            };
        }
        if (colorClass.includes('rose')) {
            return {
                bg: 'bg-rose-50/90 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/60 text-rose-600 dark:text-rose-400',
                iconBg: 'bg-rose-100 dark:bg-rose-900/60 text-rose-600 dark:text-rose-300'
            };
        }
        return {
            bg: 'bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 text-emerald-600 dark:text-emerald-400',
            iconBg: 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-300'
        };
    };

    // Stylish Individual Card with light background, colored border, rounded-2xl curves & compact spacing
    const Item = ({ icon: Icon, label, action, color = "text-emerald-500", detail, onClick }) => {
        const style = getItemStyle(color);
        return (
            <div 
                onClick={onClick}
                className={`p-3.5 rounded-2xl border ${style.bg} transition-all duration-200 flex items-center justify-between shadow-xs ${onClick ? 'cursor-pointer active:scale-[0.99] hover:shadow-xs' : ''}`}
            >
                <div className="flex items-center space-x-3">
                    <div className={`p-2.5 rounded-xl ${style.iconBg} flex items-center justify-center shadow-xs`}>
                        <Icon size={19} />
                    </div>
                    <div>
                        <p className="font-bold text-gray-800 dark:text-gray-100 text-sm select-none tracking-tight">{label}</p>
                        {detail && <p className="text-[10px] text-gray-400 font-bold mt-0.5 select-none">{detail}</p>}
                    </div>
                </div>
                <div className="flex items-center">
                    {action}
                </div>
            </div>
        );
    };

    return (
        <div className="max-w-md mx-auto space-y-7 pb-32 px-2 scroll-smooth fade-in w-full box-border">
            {/* Header */}
            <div className="text-center pt-6">
                <h1 className="text-4xl font-black text-gray-800 dark:text-white tracking-tight">{t.settings}</h1>
                <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.4em] mt-2 select-none">Personalize your experience</p>
            </div>

            {/* Section 1: App Settings */}
            <Section title={t.appSettings}>
                <Item
                    icon={Globe}
                    label={t.language}
                    color="text-blue-500"
                    action={
                        <button
                            onClick={() => setLanguage(language === 'bn' ? 'en' : 'bn')}
                            className="bg-white dark:bg-gray-900 border border-blue-200 dark:border-blue-800/80 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider text-blue-700 dark:text-blue-300 active:scale-90 transition-all font-siliguri shadow-xs"
                        >
                            {language === 'bn' ? 'English' : 'বাংলা'}
                        </button>
                    }
                />
                <Item
                    icon={theme === 'dark' ? Moon : Sun}
                    label={t.theme}
                    color="text-purple-500"
                    action={
                        <button
                            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                            className={`w-12 h-6 rounded-full relative transition-all duration-300 ${theme === 'dark' ? 'bg-purple-600' : 'bg-purple-200'}`}
                        >
                            <span className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full shadow-sm transition-transform duration-300 ${theme === 'dark' ? 'translate-x-6' : ''}`}></span>
                        </button>
                    }
                />
                <Item
                    icon={Bell}
                    label={t.notifications}
                    color="text-amber-500"
                    action={
                        <button
                            onClick={toggleNotifications}
                            className={`w-12 h-6 rounded-full relative transition-all duration-300 ${notificationsEnabled ? 'bg-amber-500' : 'bg-amber-200'}`}
                        >
                            <span className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full shadow-sm transition-transform duration-300 ${notificationsEnabled ? 'translate-x-6' : ''}`}></span>
                        </button>
                    }
                />
                <Item
                    icon={Headset}
                    label={t.support}
                    color="text-emerald-500"
                    onClick={() => setActiveTab('support')}
                    action={
                        <button
                            onClick={(e) => { e.stopPropagation(); setActiveTab('support'); }}
                            className="p-2.5 bg-emerald-600 text-white rounded-xl shadow-md shadow-emerald-250 dark:shadow-none active:scale-90 transition-all flex items-center justify-center"
                        >
                            <ChevronRight size={18} />
                        </button>
                    }
                />
                <Item
                    icon={ShieldAlert}
                    label={t.privacyPolicy}
                    color="text-rose-500"
                    onClick={openPrivacyPolicy}
                    action={
                        <button
                            onClick={(e) => { e.stopPropagation(); openPrivacyPolicy(); }}
                            className="p-2.5 bg-rose-600 text-white rounded-xl shadow-md shadow-rose-250 dark:shadow-none active:scale-90 transition-all flex items-center justify-center"
                        >
                            <ExternalLink size={18} />
                        </button>
                    }
                />
            </Section>

            {/* Section 2: Developer Info Card (Quote Banner) */}
            <Section title={t.devInfo}>
                <div className="relative group cursor-pointer" onClick={downloadCard}>
                    <div
                        className="w-full bg-gradient-to-br from-emerald-600 via-teal-700 to-emerald-900 rounded-3xl p-6 text-white shadow-xl shadow-emerald-900/20 relative overflow-hidden flex flex-col justify-between space-y-6"
                    >
                        {/* Background Quotes Watermark */}
                        <Quote size={120} className="absolute -right-6 -bottom-6 text-white/5 pointer-events-none rotate-12" />

                        {/* Top: Avatar & Title */}
                        <div className="flex items-center space-x-3.5 z-10">
                            <div className="w-12 h-12 rounded-2xl bg-white/20 p-0.5 shadow-inner backdrop-blur-md shrink-0 border border-white/30">
                                <img
                                    src="/devpic.png"
                                    alt="Rasedul Karim"
                                    className="w-full h-full object-cover rounded-[14px]"
                                    onError={(e) => { e.target.src = '/icon.png'; }}
                                />
                            </div>
                            <div>
                                <h3 className="text-base font-black tracking-tight leading-none text-white">{t.devName}</h3>
                                <p className="text-[11px] text-emerald-200 font-bold mt-1 tracking-wide">{t.devTitle}</p>
                            </div>
                        </div>

                        {/* Middle: Famous Quote */}
                        <div className="z-10 bg-black/10 backdrop-blur-xs p-4 rounded-2xl border border-white/10">
                            <p className="text-xs sm:text-sm font-medium leading-relaxed italic text-emerald-50">
                                {t.quote}
                            </p>
                            <p className="text-right text-[11px] font-black text-emerald-300 mt-2">
                                {t.author}
                            </p>
                        </div>

                        {/* Bottom: Download / Share CTA */}
                        <div className="flex items-center justify-between z-10 pt-1 border-t border-white/10">
                            <span className="text-[10px] text-emerald-200/80 font-bold uppercase tracking-wider">
                                Click to Download Card
                            </span>
                            <div className="flex items-center space-x-1.5 bg-white text-emerald-900 px-3 py-1.5 rounded-xl font-black text-xs shadow-md group-hover:scale-105 active:scale-95 transition-all">
                                <Download size={13} />
                                <span>{t.downloadCard}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </Section>

            {/* Hidden Printable HD Card for High-Res HTML-To-Image Generation */}
            <div className="fixed -left-[9999px] top-0 pointer-events-none">
                <div
                    ref={cardRef}
                    style={{
                        width: '600px',
                        height: '350px',
                        fontFamily: "'Alinur Totsomo', 'Hind Siliguri', sans-serif"
                    }}
                    className="bg-gradient-to-br from-emerald-700 via-teal-800 to-emerald-950 p-8 rounded-[2.5rem] text-white shadow-2xl flex flex-col justify-between relative overflow-hidden border border-white/20"
                >
                    <Quote size={200} className="absolute -right-10 -bottom-10 text-white/5 pointer-events-none rotate-12" />

                    {/* Top Section */}
                    <div className="flex items-center space-x-4">
                        <img
                            src="/devpic.png"
                            alt="Dev"
                            className="w-16 h-16 rounded-2xl border-2 border-white/40 shadow-lg object-cover"
                            onError={(e) => { e.target.src = '/icon.png'; }}
                        />
                        <div>
                            <h2 className="text-2xl font-black">{t.devName}</h2>
                            <p className="text-sm text-emerald-200 font-bold mt-0.5">{t.devTitle}</p>
                        </div>
                    </div>

                    {/* Quote */}
                    <div className="bg-black/20 p-5 rounded-2xl border border-white/10 my-2">
                        <p className="text-base font-medium leading-relaxed italic text-emerald-50">
                            {t.quote}
                        </p>
                        <p className="text-right text-sm font-black text-emerald-300 mt-2">
                            {t.author}
                        </p>
                    </div>

                    {/* Bottom Link */}
                    <div className="flex items-center justify-between text-xs font-black uppercase tracking-widest opacity-60 pt-2 border-t border-white/10">
                        <span>Hisabnama</span>
                        <span>www.hisabnama.app</span>
                    </div>
                </div>
            </div>

            {/* Footer Tag */}
            <div className="text-center pt-6">
                <div className="inline-flex items-center space-x-2 px-6 py-2 rounded-full bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700">
                    <ShieldCheck size={12} className="text-emerald-500" />
                    <span className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.4em]">Hisabnama v{toBengaliNumber(appVersion)}</span>
                </div>
            </div>

            {/* Test Notification Sent Toast */}
            <AnimatePresence>
                {testNotifToast && (
                    <motion.div
                        initial={{ opacity: 0, y: -20, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.9 }}
                        className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-emerald-600 text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-full shadow-2xl flex items-center space-x-2 border border-emerald-400 font-siliguri"
                    >
                        <Check size={16} className="text-white shrink-0" />
                        <span>{language === 'bn' ? 'টেস্ট নোটিফিকেশন সফলভাবে পাঠানো হয়েছে!' : 'Test notification sent successfully!'}</span>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Settings;
