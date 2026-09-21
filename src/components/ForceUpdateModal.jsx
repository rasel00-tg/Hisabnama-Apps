import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { DownloadCloud, ArrowUpCircle, Sparkles, ExternalLink } from 'lucide-react';
import { openPlayStore, CURRENT_APP_VERSION } from '../utils/versionService';
import { toBengaliNumber } from '../utils/bengaliUtils';

export default function ForceUpdateModal({ minSupportedVersion }) {
  // Prevent keyboard escape or back gesture from closing
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, []);

  return (
    <div
      className="fixed inset-0 z-[999999] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 select-none overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="force-update-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 260 }}
        className="relative w-full max-w-sm bg-gradient-to-b from-white to-slate-50 dark:from-gray-900 dark:to-gray-950 rounded-3xl shadow-2xl border border-emerald-500/30 dark:border-emerald-500/20 p-6 text-center overflow-hidden font-siliguri"
      >
        {/* Top Glow Ornament */}
        <div className="absolute -top-12 -left-12 w-36 h-36 bg-emerald-500/20 dark:bg-emerald-400/15 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -top-12 -right-12 w-36 h-36 bg-teal-500/20 dark:bg-teal-400/15 rounded-full blur-2xl pointer-events-none" />

        {/* Floating Rocket / Update Icon */}
        <div className="relative mx-auto mb-5 w-20 h-20 rounded-3xl bg-gradient-to-tr from-emerald-600 via-emerald-500 to-teal-400 flex items-center justify-center shadow-xl shadow-emerald-600/30 border border-white/20">
          <motion.div
            animate={{ y: [-2, 2, -2] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <DownloadCloud className="w-10 h-10 text-white drop-shadow-md" />
          </motion.div>
          <div className="absolute -top-1.5 -right-1.5 w-6 h-6 bg-amber-400 rounded-full flex items-center justify-center shadow-md border-2 border-white dark:border-gray-900">
            <Sparkles className="w-3.5 h-3.5 text-amber-950 fill-amber-950" />
          </div>
        </div>

        {/* Title (Alinur Totsomo font) */}
        <h2
          id="force-update-title"
          style={{ fontFamily: "'Alinur Totsomo', 'AlinurTotsomo', 'Hind Siliguri', sans-serif" }}
          className="text-2xl font-black text-gray-900 dark:text-white tracking-wide mb-2.5 drop-shadow-xs"
        >
          নতুন আপডেট প্রয়োজন
        </h2>

        {/* Description Message */}
        <p className="text-sm font-medium text-gray-600 dark:text-gray-300 leading-relaxed px-1 mb-5">
          আপনার অ্যাপের এই সংস্করণটি পুরনো হয়ে গেছে। নতুন ও উন্নত সেবা পেতে অনুগ্রহ করে এখনই গুগল প্লে স্টোর থেকে আপডেট করুন।
        </p>

        {/* Version Badge Pills */}
        <div className="inline-flex items-center justify-center gap-2 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 rounded-full px-3.5 py-1.5 mb-6 text-xs text-emerald-800 dark:text-emerald-300 font-semibold shadow-2xs">
          <span>বর্তমান ভার্সন: v{toBengaliNumber(CURRENT_APP_VERSION)}</span>
          {minSupportedVersion && (
            <>
              <span className="opacity-40">•</span>
              <span>প্রয়োজনীয়: v{toBengaliNumber(minSupportedVersion)}</span>
            </>
          )}
        </div>

        {/* Action Button: Update Now */}
        <button
          type="button"
          onClick={() => openPlayStore()}
          className="w-full group relative overflow-hidden bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold py-3.5 px-6 rounded-2xl shadow-lg shadow-emerald-600/30 hover:shadow-emerald-600/40 active:scale-97 transition-all duration-200 flex items-center justify-center gap-2 text-base cursor-pointer"
        >
          <ArrowUpCircle className="w-5 h-5 text-white/95 group-hover:rotate-12 transition-transform duration-300" />
          <span>Update Now</span>
          <ExternalLink className="w-4 h-4 text-white/80 group-hover:translate-x-0.5 transition-transform" />
        </button>

        {/* Security / Quality Note */}
        <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-3.5 font-normal">
          Google Play Store থেকে নিরাপদে ও সরাসরি আপডেট করুন
        </p>
      </motion.div>
    </div>
  );
}
