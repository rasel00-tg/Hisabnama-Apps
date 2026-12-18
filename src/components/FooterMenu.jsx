import React, { useCallback, memo } from 'react';
import { motion } from 'framer-motion';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

// 1. ক্যাশ কাউন্টার / হোম: Realistic Emerald Banknote & Warm Brown/Gold Wallet
const CashWalletIcon = ({ size = 22 }) => (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="4" y="4.5" width="18" height="10" rx="2.5" fill="#10B981" stroke="#065F46" strokeWidth="1" />
        <circle cx="13" cy="9.5" r="2.4" fill="#A7F3D0" />
        <rect x="3" y="9" width="22" height="14.5" rx="3.8" fill="#B45309" stroke="#78350F" strokeWidth="1" />
        <path d="M3 12.2C3 10.4 4.4 9 6.2 9H21.8C23.6 9 25 10.4 25 12.2V13.2H3V12.2Z" fill="#D97706" />
        <rect x="17.5" y="14" width="7.5" height="5.2" rx="2" fill="#FDE047" stroke="#92400E" strokeWidth="0.9" />
        <circle cx="20.6" cy="16.6" r="1.2" fill="#92400E" />
    </svg>
);

// 2. বয়স ক্যালকুলেটর: Coral-Red Header + White Page + Birthday Badge
const AgeCalendarIcon = ({ size = 22 }) => (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="3.5" y="5.5" width="21" height="19.5" rx="4.2" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1" />
        <path d="M3.5 9.7C3.5 7.4 5.4 5.5 7.7 5.5H20.3C22.6 5.5 24.5 7.4 24.5 9.7V11.2H3.5V9.7Z" fill="#F43F5E" />
        <rect x="8.2" y="3" width="2.4" height="5" rx="1.2" fill="#334155" />
        <rect x="17.4" y="3" width="2.4" height="5" rx="1.2" fill="#334155" />
        <rect x="7" y="14" width="3.5" height="3" rx="0.9" fill="#38BDF8" />
        <rect x="12.25" y="14" width="3.5" height="3" rx="0.9" fill="#F59E0B" />
        <rect x="17.5" y="14" width="3.5" height="3" rx="0.9" fill="#10B981" />
        <rect x="7" y="19" width="3.5" height="3" rx="0.9" fill="#A855F7" />
        <circle cx="17.5" cy="20.2" r="2.8" fill="#F43F5E" />
        <path d="M17.5 18.7V20.3L18.6 21" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
);

// 3. ক্যালকুলেটর হাব: Realistic Slate/Blue Calculator with LCD & Colorful Keys
const CalcHubIcon = ({ size = 22 }) => (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="4.5" y="2.5" width="19" height="23" rx="4.2" fill="#1E293B" stroke="#0F172A" strokeWidth="1" />
        <rect x="7.2" y="5.2" width="13.6" height="5.2" rx="1.6" fill="#38BDF8" />
        <rect x="7.2" y="12.5" width="3.6" height="3" rx="0.9" fill="#FFFFFF" />
        <rect x="12.2" y="12.5" width="3.6" height="3" rx="0.9" fill="#FFFFFF" />
        <rect x="17.2" y="12.5" width="3.6" height="3" rx="0.9" fill="#3B82F6" />
        <rect x="7.2" y="16.8" width="3.6" height="3" rx="0.9" fill="#FFFFFF" />
        <rect x="12.2" y="16.8" width="3.6" height="3" rx="0.9" fill="#FFFFFF" />
        <rect x="17.2" y="16.8" width="3.6" height="3" rx="0.9" fill="#F59E0B" />
        <rect x="7.2" y="21" width="3.6" height="2.4" rx="0.8" fill="#CBD5E1" />
        <rect x="12.2" y="21" width="8.6" height="2.4" rx="0.8" fill="#10B981" />
    </svg>
);

// 4. নামাজের সময়সূচি: Golden Crescent Moon + Emerald Mosque Dome
const PrayerCrescentIcon = ({ size = 22 }) => (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M18.8 4.2C16.1 4.2 14.1 6.4 14.3 9.1C14.5 11.4 16.4 13.2 18.7 13.3C19.8 13.4 20.8 13 21.6 12.3C20.5 12.5 19.3 12.1 18.4 11.3C17.2 10.1 17.1 8.1 18.1 6.7C18.6 6 19.3 5.5 20.1 5.3C19.7 4.6 19.3 4.2 18.8 4.2Z" fill="#F59E0B" stroke="#B45309" strokeWidth="0.7" />
        <circle cx="22.4" cy="7.5" r="1.2" fill="#FDE047" />
        <path d="M5 23.5H23V18.5C23 16.5 20 14.5 14 11.5C8 14.5 5 16.5 5 18.5V23.5Z" fill="#059669" stroke="#064E3B" strokeWidth="0.9" />
        <path d="M11.5 23.5V19.6C11.5 18.2 12.6 17.2 14 17.2C15.4 17.2 16.5 18.2 16.5 19.6V23.5H11.5Z" fill="#FDE68A" />
        <rect x="4" y="23" width="20" height="2.2" rx="1.1" fill="#047857" />
    </svg>
);

// 5. স্মার্ট ক্যালেন্ডার ও দিন ট্র্যাকার: Blue/Orange Header + Grid + Green Check Badge
const SmartCalendarIcon = ({ size = 22 }) => (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="3" y="5" width="20" height="19" rx="4" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1" />
        <path d="M3 9C3 6.8 4.8 5 7 5H19C21.2 5 23 6.8 23 9V10.8H3V9Z" fill="#2563EB" />
        <rect x="7.5" y="2.8" width="2.2" height="4.6" rx="1.1" fill="#F59E0B" />
        <rect x="16.3" y="2.8" width="2.2" height="4.6" rx="1.1" fill="#F59E0B" />
        <rect x="6.2" y="13.5" width="3.4" height="2.8" rx="0.8" fill="#CBD5E1" />
        <rect x="11.2" y="13.5" width="3.4" height="2.8" rx="0.8" fill="#60A5FA" />
        <rect x="6.2" y="18" width="3.4" height="2.8" rx="0.8" fill="#CBD5E1" />
        <circle cx="20" cy="20" r="5.2" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.3" />
        <path d="M17.8 20L19.3 21.5L22.3 18.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

// 6. মেনু / আরও অপশন: Multi-Tone App Grid / Stacked Bars (Teal, Amber, Sky, Rose)
const AppMenuGridIcon = ({ size = 22 }) => (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="4" y="4" width="8.5" height="8.5" rx="2.5" fill="#0EA5E9" />
        <rect x="15.5" y="4" width="8.5" height="8.5" rx="2.5" fill="#F59E0B" />
        <rect x="4" y="15.5" width="8.5" height="8.5" rx="2.5" fill="#10B981" />
        <rect x="15.5" y="15.5" width="8.5" height="8.5" rx="2.5" fill="#F43F5E" />
    </svg>
);

const TABS = [
    { id: 'cash', label: 'ক্যাশ', icon: CashWalletIcon },
    { id: 'age', label: 'বয়স', icon: AgeCalendarIcon },
    { id: 'amar_hisab', label: 'হিসাব', icon: CalcHubIcon },
    { id: 'islamic', label: 'ইসলামিক', icon: PrayerCrescentIcon },
    { id: 'calendar', label: 'ক্যালেন্ডার', icon: SmartCalendarIcon },
    { id: 'menu', label: 'মেনু', icon: AppMenuGridIcon },
];

const FooterMenu = memo(({ activeTab, setActiveTab, onMenuClick }) => {
    const triggerHaptic = useCallback(async () => {
        try {
            await Haptics.impact({ style: ImpactStyle.Light });
        } catch (e) {
            if (window.navigator.vibrate) {
                window.navigator.vibrate(10);
            }
        }
    }, []);

    const isTabActive = (tabId) => {
        if (tabId === activeTab) return true;
        if (tabId === 'cash' && activeTab === 'history') return true;
        return false;
    };

    const handleTabClick = useCallback((id) => {
        if (id === 'menu') {
            triggerHaptic();
            if (onMenuClick) onMenuClick();
            return;
        }
        if (id !== activeTab) {
            triggerHaptic();
            setActiveTab(id);
        }
    }, [activeTab, onMenuClick, setActiveTab, triggerHaptic]);

    return (
        <div className="fixed bottom-0 left-0 right-0 z-50 pb-[env(safe-area-inset-bottom)] flex justify-center bg-transparent pointer-events-none">
            <div className="mx-auto w-[94%] max-w-sm mb-2.5 sm:mb-3 px-1.5 py-1.5 bg-[#1A1B1E] rounded-full shadow-2xl border border-white/10 flex items-center justify-around relative pointer-events-auto min-h-[60px]">
                {TABS.map((tab) => {
                    const isActive = isTabActive(tab.id);
                    const Icon = tab.icon;

                    return (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => handleTabClick(tab.id)}
                            style={{
                                touchAction: 'manipulation',
                                WebkitTapHighlightColor: 'transparent',
                                transition: 'transform 80ms ease-out',
                            }}
                            className="relative flex-1 flex items-center justify-center py-0.5 px-0 focus:outline-none select-none cursor-pointer active:scale-[0.90]"
                            aria-label={tab.label}
                        >
                            {isActive ? (
                                <motion.div
                                    layoutId="activeFloatingPill"
                                    className="w-[46px] h-[46px] rounded-full bg-[#E2F952] shadow-[0_0_14px_rgba(226,249,82,0.55)] -mt-3.5 scale-[1.05] flex items-center justify-center border-2 border-[#1A1B1E] z-10 shrink-0"
                                    transition={{ type: "spring", stiffness: 480, damping: 30 }}
                                >
                                    <Icon size={28} />
                                </motion.div>
                            ) : (
                                <div className="w-10 h-10 flex items-center justify-center opacity-85 hover:opacity-100 transition-opacity duration-150">
                                    <Icon size={27} />
                                </div>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
});

export default FooterMenu;
