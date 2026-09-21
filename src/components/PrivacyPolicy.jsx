import React, { useEffect, useContext } from 'react';
import { ChevronLeft, ExternalLink, ShieldCheck, Globe } from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { Browser } from '@capacitor/browser';

const PrivacyPolicy = ({ onBack }) => {
    const { language } = useContext(AppContext);

    const openPrivacyPolicy = async () => {
        try {
            await Browser.open({ url: 'https://hisabnamaapp-privacy.netlify.app/' });
        } catch (e) {
            window.open('https://hisabnamaapp-privacy.netlify.app/', '_blank');
        }
    };

    useEffect(() => {
        openPrivacyPolicy();
    }, []);

    const t = {
        bn: {
            title: 'গোপনীয়তা নীতি',
            subtitle: 'আমাদের গোপনীয়তা নীতি সরাসরি ব্রাউজারে দেখতে নিচে ক্লিক করুন',
            btnText: 'ওয়েবসাইটে গোপনীয়তা নীতি খুলুন',
            backBtn: 'ফিরে যান'
        },
        en: {
            title: 'Privacy Policy',
            subtitle: 'Click below to view our Privacy Policy directly in browser',
            btnText: 'Open Privacy Policy Website',
            backBtn: 'Go Back'
        }
    }[language] || {
        title: 'গোপনীয়তা নীতি',
        subtitle: 'আমাদের গোপনীয়তা নীতি সরাসরি ব্রাউজারে দেখতে নিচে ক্লিক করুন',
        btnText: 'ওয়েবসাইটে গোপনীয়তা নীতি খুলুন',
        backBtn: 'ফিরে যান'
    };

    return (
        <div className="max-w-md mx-auto min-h-[60vh] flex flex-col justify-between pb-32 px-4 fade-in">
            {/* Custom App Bar */}
            <div className="sticky top-0 z-40 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md py-4 flex items-center space-x-4 mb-8">
                <button 
                    onClick={onBack}
                    className="p-3 rounded-2xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-emerald-600 dark:text-emerald-400 active:scale-90 transition-all"
                >
                    <ChevronLeft size={22} />
                </button>
                <div>
                    <h1 className="text-xl font-black text-gray-800 dark:text-white tracking-tight">{t.title}</h1>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">hisabnamaapp-privacy.netlify.app</p>
                </div>
            </div>

            {/* Redirect Card */}
            <div className="p-8 rounded-[2.5rem] bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-800/60 text-center space-y-6 shadow-sm my-auto">
                <div className="w-16 h-16 bg-emerald-600 text-white rounded-2xl mx-auto flex items-center justify-center shadow-lg shadow-emerald-200 dark:shadow-none">
                    <ShieldCheck size={32} />
                </div>

                <div className="space-y-2">
                    <h2 className="text-lg font-black text-gray-800 dark:text-gray-100 font-siliguri">{t.title}</h2>
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-300 leading-relaxed font-siliguri px-2">
                        {t.subtitle}
                    </p>
                </div>

                <button
                    onClick={openPrivacyPolicy}
                    className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black text-sm shadow-lg shadow-emerald-200 dark:shadow-none active:scale-95 transition-all flex items-center justify-center space-x-2"
                >
                    <Globe size={18} />
                    <span>{t.btnText}</span>
                    <ExternalLink size={16} />
                </button>
            </div>

            {/* Back button */}
            <div className="text-center pt-6">
                <button
                    onClick={onBack}
                    className="px-6 py-2.5 rounded-full bg-gray-100 dark:bg-gray-800 text-xs font-bold text-gray-600 dark:text-gray-300 active:scale-90 transition-all font-siliguri"
                >
                    {t.backBtn}
                </button>
            </div>
        </div>
    );
};

export default PrivacyPolicy;
