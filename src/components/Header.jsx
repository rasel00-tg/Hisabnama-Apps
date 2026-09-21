import React, { useState, useEffect, useContext } from 'react';
import { toBengaliNumber, getBanglaDate } from '../utils/bengaliUtils';
import { AppContext } from '../context/AppContext';

const Header = ({ activeTab }) => {
    const { language } = useContext(AppContext);
    const [time, setTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const formattedTime = time.toLocaleTimeString(language === 'en' ? 'en-US' : 'bn-BD', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
    });

    const isRedTheme = activeTab === 'cash';

    return (
        <header className={`fixed top-0 left-0 w-full z-50 px-4 pt-[max(env(safe-area-inset-top,0px),6px)] pb-1.5 rounded-b-xl transition-all duration-300 ${
            isRedTheme 
                ? 'bg-gradient-to-r from-red-800 via-rose-900 to-rose-950 text-white shadow-lg shadow-red-950/20 border-b border-red-500/20' 
                : 'glass'
        }`}>
            <div className="flex justify-between items-center max-w-2xl mx-auto h-auto py-0.5">
                {/* Left: Brand Logo & Title */}
                <div className="flex items-center gap-2 min-w-0">
                    <img 
                        src="/icon.png" 
                        alt="Logo" 
                        className="w-8 h-8 object-contain shrink-0 drop-shadow-sm rounded-lg" 
                    />
                    <div className="flex flex-col justify-center min-w-0 pt-1">
                        <h1 className={`text-base sm:text-lg font-black leading-normal tracking-tight truncate ${
                            isRedTheme 
                                ? 'text-white drop-shadow-xs' 
                                : 'text-emerald-800 dark:text-emerald-400'
                        }`}>
                            {language === 'en' ? 'Hisabnama' : 'হিসাবনামা'}
                        </h1>
                        <p className={`text-[10px] font-bold leading-tight -mt-0.5 truncate ${
                            isRedTheme 
                                ? 'text-rose-200/90' 
                                : 'text-emerald-600 dark:text-emerald-500'
                        }`}>
                            {language === 'en' ? 'Smart Utility App' : 'স্মার্ট ইউটিলিটি অ্যাপ'}
                        </p>
                    </div>
                </div>

                {/* Right: Digital Clock & Date */}
                <div className="text-right flex flex-col justify-center shrink-0 pl-2">
                    <p className={`font-black text-sm sm:text-base tabular-nums leading-none ${
                        isRedTheme 
                            ? 'text-white drop-shadow-xs' 
                            : 'text-emerald-900 dark:text-emerald-250'
                    }`}>{formattedTime}</p>
                    <p className={`text-[10px] sm:text-[11px] font-bold leading-none mt-0.5 ${
                        isRedTheme 
                            ? 'text-rose-200/80' 
                            : 'text-emerald-600 dark:text-emerald-500'
                    }`}>{getBanglaDate()}</p>
                </div>
            </div>
        </header>
    );
};

export default Header;
