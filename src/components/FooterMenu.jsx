import React, { useContext } from 'react';
import { Banknote, Calculator, MoonStar, Menu, CalendarRange, Calendar } from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { motion } from 'framer-motion';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

const FooterMenu = ({ activeTab, setActiveTab, onMenuClick }) => {
    const { theme } = useContext(AppContext);

    const tabs = [
        { id: 'cash', label: 'ক্যাশ', icon: Banknote },
        { id: 'age', label: 'বয়স', icon: CalendarRange },
        { id: 'amar_hisab', label: 'হিসাব', icon: Calculator },
        { id: 'islamic', label: 'ইসলামিক', icon: MoonStar },
        { id: 'calendar', label: 'ক্যালেন্ডার', icon: Calendar },
        { id: 'menu', label: 'মেনু', icon: Menu },
    ];

    const triggerHaptic = async () => {
        try {
            await Haptics.impact({ style: ImpactStyle.Light });
        } catch (e) {
            // Fallback for web
            if (window.navigator.vibrate) {
                window.navigator.vibrate(10);
            }
        }
    };

    const isTabActive = (tabId) => {
        if (tabId === activeTab) return true;
        if (tabId === 'cash' && activeTab === 'history') return true;
        return false;
    };

    const handleTabClick = (id) => {
        if (id === 'menu') {
            triggerHaptic();
            if (onMenuClick) onMenuClick();
            return;
        }
        if (id !== activeTab) {
            triggerHaptic();
            setActiveTab(id);
        }
    };

    return (
        <div className="fixed bottom-0 left-0 right-0 z-50 pb-[env(safe-area-inset-bottom)] flex justify-center bg-transparent pointer-events-none">
            <div className="mx-auto w-[92%] max-w-sm mb-2.5 sm:mb-3 px-2 py-1.5 bg-[#1A1B1E] rounded-full shadow-2xl border border-white/10 flex items-center justify-around relative pointer-events-auto min-h-[48px]">
                {tabs.map((tab) => {
                    const isActive = isTabActive(tab.id);
                    const Icon = tab.icon;

                    return (
                        <button
                            key={tab.id}
                            onClick={() => handleTabClick(tab.id)}
                            className="relative flex-1 flex items-center justify-center py-1 px-0.5 focus:outline-none select-none cursor-pointer"
                            aria-label={tab.label}
                        >
                            {isActive ? (
                                <motion.div
                                    layoutId="activeFloatingPill"
                                    className="w-11 h-11 rounded-full bg-[#E2F952] text-black shadow-[0_0_12px_rgba(226,249,82,0.6)] -mt-4 scale-110 flex items-center justify-center border-2 border-[#1A1B1E] z-10 shrink-0"
                                    transition={{ type: "spring", stiffness: 450, damping: 28 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    <Icon size={20} className="text-black" strokeWidth={2.5} />
                                </motion.div>
                            ) : (
                                <motion.div
                                    className="w-9 h-9 flex items-center justify-center text-white/70 hover:text-white transition-colors duration-200 scale-100 mt-0"
                                    whileHover={{ scale: 1.08 }}
                                    whileTap={{ scale: 0.92 }}
                                >
                                    <Icon size={20} strokeWidth={1.9} />
                                </motion.div>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default FooterMenu;
