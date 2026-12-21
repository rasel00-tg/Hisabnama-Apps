import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Header from './components/Header';
import FooterMenu from './components/FooterMenu';
import CashCalculator from './components/CashCalculator';
import AgeCalculator from './components/AgeCalculator';
import IslamicFeatures from './components/IslamicFeatures';
import AmarHisab from './components/AmarHisab';
import CustomCalendar from './components/CustomCalendar';
import Support from './components/Support';
import PrivacyPolicy from './components/PrivacyPolicy';
import HistoryPage from './components/HistoryPage';
import { AppContext } from './context/AppContext';
import { schedulePrayerNotifications } from './utils/notificationService';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Geolocation } from '@capacitor/geolocation';
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { Share } from '@capacitor/share';
import ErrorBoundary from './components/ErrorBoundary';
import ForceUpdateModal from './components/ForceUpdateModal';
import { CURRENT_APP_VERSION } from './utils/versionService';
import {
  isNativeAndroid,
  checkAndPerformPlayStoreForceUpdate,
  triggerPlayStoreManualUpdate,
} from './utils/playStoreUpdateService';
import { Globe, Sun, Moon, HelpCircle, ShieldCheck, X as CloseIcon, ChevronRight, Star, MessageSquare, Share2, Check } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('cash');
  const [language, setLanguage] = useState(localStorage.getItem('appLanguage') || 'bn');
  const [theme, setTheme] = useState(localStorage.getItem('appTheme') || 'light');
  const [showDrawer, setShowDrawer] = useState(false);
  const [shareToast, setShareToast] = useState(false);
  const [forceUpdateInfo, setForceUpdateInfo] = useState(null);

  useEffect(() => {
    localStorage.setItem('appLanguage', language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem('appTheme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('lastTab', activeTab);
  }, [activeTab]);

  useEffect(() => {
    let listenerObj;
    const initPermissionsAndNotifications = async () => {
      if (!Capacitor.isNativePlatform()) {
        console.log('Capacitor native plugins skipped on web platform.');
        return;
      }

      try {
        await LocalNotifications.requestPermissions();
      } catch (e) {
        console.warn('LocalNotifications permission skipped:', e);
      }

      try {
        await Geolocation.requestPermissions();
      } catch (e) {
        console.warn('Geolocation permission skipped:', e);
      }

      try {
        await schedulePrayerNotifications();
      } catch (e) {
        console.warn('Prayer notifications scheduling failed:', e);
      }

      try {
        listenerObj = await LocalNotifications.addListener('localNotificationActionPerformed', (notificationAction) => {
          const actionId = notificationAction.notification.extra?.actionId;
          if (actionId === 'open_islamic_page') {
            setActiveTab('islamic');
          }
        });
      } catch (e) {
        console.warn('Notification action listener setup failed:', e);
      }
    };

    initPermissionsAndNotifications();

    return () => {
      if (listenerObj && typeof listenerObj.remove === 'function') {
        try {
          listenerObj.remove();
        } catch (e) {
          // ignore cleanup error
        }
      }
    };
  }, []);

  // Direct Google Play Store In-App Force Update (IMMEDIATE mode, Zero Firebase)
  // Runs strictly on Native Android on launch AND every time the app resumes from background.
  useEffect(() => {
    if (!isNativeAndroid()) return;

    let isMounted = true;
    let isChecking = false;
    let appStateListener = null;

    const runPlayStoreUpdateCheck = async () => {
      if (isChecking || !isMounted) return;
      isChecking = true;
      try {
        const result = await checkAndPerformPlayStoreForceUpdate();
        if (!isMounted) return;

        if (result.status === 'blocked') {
          setForceUpdateInfo({
            minSupportedVersion: result.updateInfo?.availableVersionName || null,
          });
        } else if (result.status === 'updated' || result.status === 'none') {
          setForceUpdateInfo(null);
        }
      } catch (err) {
        console.warn('Direct Play Store update check error:', err);
      } finally {
        isChecking = false;
      }
    };

    // 1. Check immediately on app startup
    runPlayStoreUpdateCheck();

    // 2. Re-check every time user returns from background / Play Store
    CapacitorApp.addListener('appStateChange', ({ isActive }) => {
      if (isActive) {
        runPlayStoreUpdateCheck();
      }
    })
      .then((handle) => {
        appStateListener = handle;
      })
      .catch(() => {});

    return () => {
      isMounted = false;
      if (appStateListener && typeof appStateListener.remove === 'function') {
        appStateListener.remove().catch(() => {});
      }
    };
  }, []);

  const handleManualForceUpdate = async () => {
    const res = await triggerPlayStoreManualUpdate();
    if (res?.updated) {
      setForceUpdateInfo(null);
    }
  };

  const handleRateApp = async () => {
    setShowDrawer(false);
    const playStoreUrl = 'https://play.google.com/store/apps/details?id=com.hisabnama.app';
    try {
      if (Capacitor.isNativePlatform()) {
        await Browser.open({ url: playStoreUrl });
      } else {
        window.open(playStoreUrl, '_blank', 'noopener,noreferrer');
      }
    } catch (e) {
      window.open(playStoreUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleFeedback = () => {
    setShowDrawer(false);
    const mailUrl = 'mailto:rasedul.karim.info@gmail.com?subject=Hisabnama App Feedback';
    window.location.href = mailUrl;
  };

  const handleShareApp = async () => {
    setShowDrawer(false);
    const shareMessage = 'হিসাবনামা অ্যাপ ব্যবহার করার জন্য আপনাকে ধন্যবাদ! দৈনন্দিন সব আর্থিক হিসাব, ক্যালকুলেটর ও ইসলামিক ফিচারের জন্য অ্যাপটি ডাউনলোড করুন: https://play.google.com/store/apps/details?id=com.hisabnama.app';
    const playStoreUrl = 'https://play.google.com/store/apps/details?id=com.hisabnama.app';

    try {
      const canShareResult = await Share.canShare();
      if (canShareResult.value) {
        await Share.share({
          title: 'হিসাবনামা',
          text: shareMessage,
          url: playStoreUrl,
          dialogTitle: 'হিসাবনামা অ্যাপ শেয়ার করুন',
        });
      } else if (navigator.share) {
        await navigator.share({
          title: 'হিসাবনামা',
          text: shareMessage,
          url: playStoreUrl,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareMessage);
      }
    } catch (err) {
      console.log('Share dismissed:', err);
    } finally {
      setShareToast(true);
      setTimeout(() => setShareToast(false), 3000);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'cash': return <CashCalculator onOpenHistory={() => setActiveTab('history')} />;
      case 'history': return <HistoryPage onBack={() => setActiveTab('cash')} />;
      case 'age': return <AgeCalculator onBack={() => setActiveTab('cash')} />;
      case 'islamic': return <IslamicFeatures onBack={() => setActiveTab('cash')} />;
      case 'calendar': return <CustomCalendar onBack={() => setActiveTab('cash')} />;
      case 'amar_hisab': return <AmarHisab onBack={() => setActiveTab('cash')} />;
      case 'support': return <Support />;
      case 'privacy_policy': return <PrivacyPolicy onBack={() => setActiveTab('cash')} />;
      default: return <CashCalculator onOpenHistory={() => setActiveTab('history')} />;
    }
  };

  const isFullscreenTab = activeTab === 'cash' || activeTab === 'calendar' || activeTab === 'amar_hisab' || activeTab === 'history' || activeTab === 'age' || activeTab === 'islamic' || activeTab === 'privacy_policy';

  return (
    <ErrorBoundary>
      <AppContext.Provider value={{ language, setLanguage, theme, setTheme }}>
        <div className={`min-h-screen min-h-[100dvh] ${isFullscreenTab ? '' : 'safe-top'} transition-colors duration-300 ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-emerald-50 text-gray-900'}`}>
          {!isFullscreenTab && <Header activeTab={activeTab} />}
          
          <main style={{ overflowX: 'clip' }} className={`w-full max-w-2xl mx-auto ${activeTab === 'cash' || activeTab === 'amar_hisab' || activeTab === 'age' || activeTab === 'islamic' || activeTab === 'support' ? 'px-0 pb-20' : 'px-3 sm:px-4 pb-24'} ${isFullscreenTab ? 'pt-0' : 'pt-[calc(max(env(safe-area-inset-top,0px),8px)+3.6rem)] pb-24'} min-h-[calc(100dvh-theme(spacing.20))]`}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0, transitionEnd: { transform: 'none' } }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </main>

        <FooterMenu activeTab={activeTab} setActiveTab={setActiveTab} onMenuClick={() => setShowDrawer(true)} />

        {/* Global Share Toast */}
        <AnimatePresence>
          {shareToast && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.9 }}
              className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-emerald-600 text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-full shadow-2xl flex items-center space-x-2 border border-emerald-400 font-siliguri"
            >
              <Check size={16} className="text-white shrink-0" />
              <span>{language === 'bn' ? 'অ্যাপটি শেয়ার করার জন্য আপনাকে অসংখ্য ধন্যবাদ!' : 'Thank you so much for sharing the app!'}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Right-side Navigation Drawer (React Portal -> document.body, z-[9999]) */}
        {typeof document !== 'undefined' && createPortal(
          <AnimatePresence>
            {showDrawer && (
              <div className="fixed inset-0 w-screen h-screen h-[100dvh] z-[9999]">
                {/* Backdrop */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setShowDrawer(false)}
                  className="fixed inset-0 bg-black/45 backdrop-blur-xs"
                />
                {/* Drawer Panel */}
                <motion.div
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="fixed top-0 right-0 bottom-0 w-72 max-w-[82vw] h-screen h-[100dvh] bg-gradient-to-b from-white via-slate-50 to-emerald-50/20 dark:from-gray-950 dark:via-gray-900 dark:to-emerald-950/20 shadow-2xl z-10 p-4 flex flex-col justify-between border-l border-emerald-500/10 font-siliguri"
              >
                <div className="space-y-3 overflow-hidden flex flex-col max-h-[calc(100vh-2rem)]">
                  {/* Drawer Header */}
                  <div className="flex justify-between items-center pb-3 border-b border-gray-150 dark:border-gray-800 shrink-0">
                    <div className="flex items-center gap-2">
                      <img 
                        src="/icon.png" 
                        alt="Logo" 
                        className="w-8 h-8 object-contain shrink-0 drop-shadow-sm rounded-lg" 
                      />
                      <span className="text-lg font-black text-gray-800 dark:text-white">
                        {language === 'bn' ? 'মেনু' : 'Menu'}
                      </span>
                    </div>
                    <button
                      onClick={() => setShowDrawer(false)}
                      className="p-1 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white rounded-full transition-colors active:scale-95 cursor-pointer"
                      title={language === 'bn' ? 'বন্ধ করুন' : 'Close'}
                    >
                      <CloseIcon size={18} />
                    </button>
                  </div>

                  {/* Drawer Items List (Vibrant Color Cards, Compact & Tight) */}
                  <div className="space-y-1.5 overflow-y-auto pr-0.5 no-scrollbar flex-1">
                    {/* Language Switcher */}
                    <div
                      onClick={() => setLanguage(language === 'bn' ? 'en' : 'bn')}
                      className="w-full p-2.5 rounded-xl flex items-center justify-between transition-all duration-200 border shadow-xs cursor-pointer active:scale-98 bg-blue-50/90 dark:bg-blue-950/40 hover:bg-blue-100/80 dark:hover:bg-blue-900/50 border-blue-200 dark:border-blue-800/60 group"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-lg bg-blue-600 text-white shadow-xs shrink-0">
                          <Globe size={16} />
                        </div>
                        <span className="font-bold text-blue-950 dark:text-blue-100 text-sm">
                          {language === 'bn' ? 'ভাষা পরিবর্তন' : 'Change Language'}
                        </span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <span className="bg-blue-600 text-white text-[11px] px-2.5 py-0.5 rounded-full font-medium shadow-xs">
                          {language === 'bn' ? 'English' : 'বাংলা'}
                        </span>
                        <ChevronRight size={15} className="text-blue-400 dark:text-blue-300 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>

                    {/* Theme Mode Toggle */}
                    <div
                      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                      className="w-full p-2.5 rounded-xl flex items-center justify-between transition-all duration-200 border shadow-xs cursor-pointer active:scale-98 bg-indigo-50/90 dark:bg-indigo-950/40 hover:bg-indigo-100/80 dark:hover:bg-indigo-900/50 border-indigo-200 dark:border-indigo-800/60 group"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-lg bg-indigo-600 text-white shadow-xs shrink-0">
                          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                        </div>
                        <span className="font-bold text-indigo-950 dark:text-indigo-100 text-sm">
                          {language === 'bn' ? 'থিম মোড' : 'Theme Mode'}
                        </span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <span className="bg-indigo-600 text-white text-[11px] px-2.5 py-0.5 rounded-full font-medium shadow-xs">
                          {theme === 'dark' ? (language === 'bn' ? 'লাইট' : 'Light') : (language === 'bn' ? 'ডার্ক' : 'Dark')}
                        </span>
                        <ChevronRight size={15} className="text-indigo-400 dark:text-indigo-300 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>

                    {/* Rate App */}
                    <div
                      onClick={handleRateApp}
                      className="w-full p-2.5 rounded-xl flex items-center justify-between transition-all duration-200 border shadow-xs cursor-pointer active:scale-98 bg-amber-50/90 dark:bg-amber-950/40 hover:bg-amber-100/80 dark:hover:bg-amber-900/50 border-amber-200 dark:border-amber-800/60 group"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-lg bg-amber-500 text-white shadow-xs shrink-0">
                          <Star size={16} className="fill-white" />
                        </div>
                        <span className="font-bold text-amber-950 dark:text-amber-100 text-sm">
                          {language === 'bn' ? 'রেটিং দিন' : 'Rate App'}
                        </span>
                      </div>
                      <ChevronRight size={15} className="text-amber-500 dark:text-amber-300 group-hover:translate-x-0.5 transition-transform" />
                    </div>

                    {/* Feedback */}
                    <div
                      onClick={handleFeedback}
                      className="w-full p-2.5 rounded-xl flex items-center justify-between transition-all duration-200 border shadow-xs cursor-pointer active:scale-98 bg-teal-50/90 dark:bg-teal-950/40 hover:bg-teal-100/80 dark:hover:bg-teal-900/50 border-teal-200 dark:border-teal-800/60 group"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-lg bg-teal-600 text-white shadow-xs shrink-0">
                          <MessageSquare size={16} />
                        </div>
                        <span className="font-bold text-teal-950 dark:text-teal-100 text-sm">
                          {language === 'bn' ? 'ফিডব্যাক' : 'Feedback'}
                        </span>
                      </div>
                      <ChevronRight size={15} className="text-teal-500 dark:text-teal-300 group-hover:translate-x-0.5 transition-transform" />
                    </div>

                    {/* Share App */}
                    <div
                      onClick={handleShareApp}
                      className="w-full p-2.5 rounded-xl flex items-center justify-between transition-all duration-200 border shadow-xs cursor-pointer active:scale-98 bg-rose-50/90 dark:bg-rose-950/40 hover:bg-rose-100/80 dark:hover:bg-rose-900/50 border-rose-200 dark:border-rose-800/60 group"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-lg bg-rose-500 text-white shadow-xs shrink-0">
                          <Share2 size={16} />
                        </div>
                        <span className="font-bold text-rose-950 dark:text-rose-100 text-sm">
                          {language === 'bn' ? 'অ্যাপস শেয়ার' : 'Share App'}
                        </span>
                      </div>
                      <ChevronRight size={15} className="text-rose-500 dark:text-rose-300 group-hover:translate-x-0.5 transition-transform" />
                    </div>

                    {/* Support & Contact */}
                    <div
                      onClick={() => {
                        setActiveTab('support');
                        setShowDrawer(false);
                      }}
                      className="w-full p-2.5 rounded-xl flex items-center justify-between transition-all duration-200 border shadow-xs cursor-pointer active:scale-98 bg-emerald-50/90 dark:bg-emerald-950/40 hover:bg-emerald-100/80 dark:hover:bg-emerald-900/50 border-emerald-200 dark:border-emerald-800/60 group"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-lg bg-emerald-600 text-white shadow-xs shrink-0">
                          <HelpCircle size={16} />
                        </div>
                        <span className="font-bold text-emerald-950 dark:text-emerald-100 text-sm">
                          {language === 'bn' ? 'সাপোর্ট ও যোগাযোগ' : 'Support & Contact'}
                        </span>
                      </div>
                      <ChevronRight size={15} className="text-emerald-500 dark:text-emerald-300 group-hover:translate-x-0.5 transition-transform" />
                    </div>

                    {/* Privacy Policy */}
                    <div
                      onClick={() => {
                        setActiveTab('privacy_policy');
                        setShowDrawer(false);
                      }}
                      className="w-full p-2.5 rounded-xl flex items-center justify-between transition-all duration-200 border shadow-xs cursor-pointer active:scale-98 bg-purple-50/90 dark:bg-purple-950/40 hover:bg-purple-100/80 dark:hover:bg-purple-900/50 border-purple-200 dark:border-purple-800/60 group"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-lg bg-purple-600 text-white shadow-xs shrink-0">
                          <ShieldCheck size={16} />
                        </div>
                        <span className="font-bold text-purple-950 dark:text-purple-100 text-sm">
                          {language === 'bn' ? 'গোপনীয় নীতি' : 'Privacy Policy'}
                        </span>
                      </div>
                      <ChevronRight size={15} className="text-purple-500 dark:text-purple-300 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                </div>

                {/* Footer Branding info inside Drawer */}
                <div className="text-center text-xs text-gray-400 dark:text-gray-500 font-medium py-2 border-t border-gray-150 dark:border-gray-800 space-y-0.5 shrink-0">
                  <p className="font-bold text-gray-600 dark:text-gray-300">হিসাবনামা v{CURRENT_APP_VERSION}</p>
                  <p className="text-[11px] text-gray-400 dark:text-gray-500">স্মার্ট হিসাবনামা অ্যাপ © ২০২৬</p>
                </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}

        {/* Blocking Force Update Dialog (Direct Play Store Anti-Bypass Lock) */}
        {forceUpdateInfo && (
          <ForceUpdateModal
            minSupportedVersion={forceUpdateInfo.minSupportedVersion}
            onUpdateNow={handleManualForceUpdate}
          />
        )}
      </div>
    </AppContext.Provider>
  </ErrorBoundary>
  );
}

export default App;
