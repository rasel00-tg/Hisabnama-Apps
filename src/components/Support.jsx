import React, { useState, useEffect, useContext } from 'react';
import { 
    Headset, 
    Star, 
    Send, 
    CheckCircle2, 
    MessageCircle, 
    Mail, 
    Sparkles, 
    Sun, 
    Moon, 
    Sunset, 
    Sunrise,
    ShieldCheck,
    User,
    AtSign,
    MessageSquare,
    Loader2,
    AlertCircle,
    X as CloseIcon,
    HelpCircle,
    LifeBuoy
} from 'lucide-react';
import { Browser } from '@capacitor/browser';
import emailjs from '@emailjs/browser';
import { motion, AnimatePresence } from 'framer-motion';
import { AppContext } from '../context/AppContext';
import { toBengaliNumber } from '../utils/bengaliUtils';

const Support = () => {
    const { language, theme } = useContext(AppContext);
    
    // Modal Open States
    const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
    const [showStarConfirmModal, setShowStarConfirmModal] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);

    // Form Inputs State
    const [userName, setUserName] = useState('');
    const [userEmail, setUserEmail] = useState('');
    const [rating, setRating] = useState(0); // Default 0 (Unselected)
    const [hoverRating, setHoverRating] = useState(0);
    const [feedbackMessage, setFeedbackMessage] = useState('');

    // Status States
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [validationError, setValidationError] = useState('');

    // Preload Contact Image Assets on Component Mount
    useEffect(() => {
        ['/whatsapp.png', '/email.png'].forEach(src => {
            const img = new Image();
            img.src = src;
        });
    }, []);

    // Time-based dynamic greeting calculation
    const getGreetingInfo = () => {
        const hour = new Date().getHours();
        if (language === 'bn') {
            if (hour >= 5 && hour < 12) {
                return { greeting: 'শুভ সকাল', icon: Sunrise, period: 'morning' };
            } else if (hour >= 12 && hour < 16) {
                return { greeting: 'শুভ দুপুর', icon: Sun, period: 'noon' };
            } else if (hour >= 16 && hour < 19) {
                return { greeting: 'শুভ বিকাল', icon: Sunset, period: 'afternoon' };
            } else {
                return { greeting: 'শুভ রাত', icon: Moon, period: 'night' };
            }
        } else {
            if (hour >= 5 && hour < 12) {
                return { greeting: 'Good Morning', icon: Sunrise, period: 'morning' };
            } else if (hour >= 12 && hour < 16) {
                return { greeting: 'Good Afternoon', icon: Sun, period: 'noon' };
            } else if (hour >= 16 && hour < 19) {
                return { greeting: 'Good Evening', icon: Sunset, period: 'afternoon' };
            } else {
                return { greeting: 'Good Night', icon: Moon, period: 'night' };
            }
        }
    };

    const greetingInfo = getGreetingInfo();
    const GreetingIcon = greetingInfo.icon;

    const t = {
        bn: {
            title: 'সাপোর্ট ও যোগাযোগ',
            subtitle: 'আমরা আপনার সহায়তায় সব সময় প্রস্তুত',
            greetingPrefix: 'আসসালামু আলাইকুম',
            greetingQuestion: 'আপনাকে কিভাবে সাহায্য করতে পারি?',
            feedbackTitle: 'অ্যাপ রেটিং ও মতামত',
            feedbackSubtitle: 'আপনার মূল্যবান মতামত ও পরামর্শ আমাদের অ্যাপকে আরও উন্নত করতে সাহায্য করবে',
            openFeedbackBtn: 'মতামত পাঠান',
            modalTitle: 'আপনার মতামত লিখুন',
            modalSubtitle: 'হিসাবনামা অ্যাপ সম্পর্কে আপনার অভিজ্ঞতা জানান',
            nameLabel: 'আপনার নাম',
            namePlaceholder: 'আপনার নাম লিখুন...',
            emailLabel: 'ইমেইল অ্যাড্রেস',
            emailPlaceholder: 'আপনার ইমেইল অ্যাড্রেস লিখুন...',
            ratingLabel: 'রেটিং দিন (ঐচ্ছিক)',
            ratingLabels: {
                0: 'কোনো স্টার সিলেক্ট করা হয়নি',
                1: '১ স্টার — আশানুরূপ নয় ⚠️',
                2: '২ স্টার — আরও উন্নতি দরকার 🛠️',
                3: '৩ স্টার — বেশ ভালো 👌',
                4: '৪ স্টার — খুব ভালো লাগছে! 👍',
                5: '৫ স্টার — অসাধারণ অভিজ্ঞতা! 🌟'
            },
            messageLabel: 'বিস্তারিত মতামত বা সমস্যা',
            messagePlaceholder: 'আপনার মতামত বা সমস্যার কথা বিস্তারিত লিখুন...',
            sendBtn: 'পাঠান',
            sendingBtn: 'পাঠানো হচ্ছে...',
            valName: 'অনুগ্রহ করে আপনার নাম লিখুন।',
            valEmail: 'সঠিক ইমেইল অ্যাড্রেস লিখুন।',
            valMessage: 'আপনার মতামত বা সমস্যার কথা বিস্তারিত লিখুন।',
            confirmNoStarTitle: 'স্টার সিলেক্ট করেননি',
            confirmNoStarMsg: 'আপনি কোন স্টার সিলেক্ট করেননি, আপনি কি স্টার না দিয়ে মতামত পাঠাতে চান?',
            yesBtn: 'হ্যাঁ',
            noBtn: 'না',
            successTitle: 'ধন্যবাদ!',
            successSubtitle: 'আপনার মূল্যবান মতামত সফলভাবে পৌঁছেছে।',
            successNote: 'আমরা আপনার মতামত গুরুত্বসহকারে বিবেচনা করব।',
            supportCenterTitle: 'সাপোর্ট সেন্টার',
            supportCenterSubtitle: 'অ্যাপ সম্পর্কিত যেকোনো সমস্যা বা সাধারণ সহায়তায় যোগাযোগ করুন',
            emailSupportBtn: 'ইমেইল করুন',
            emailSupportDesc: 'সরাসরি সাপোর্ট মেইল',
            waSupportBtn: 'হোয়াটসঅ্যাপ',
            waSupportDesc: 'সরাসরি সাপোর্ট চ্যাট',
            adminConnectTitle: 'অ্যাডমিন যোগাযোগ',
            adminConnectSubtitle: 'জরুরি প্রয়োজনে অ্যাডমিনের সাথে সরাসরি যোগাযোগে যুক্ত হোন',
            emailAdminBtn: 'ইমেইল করুন',
            emailAdminDesc: 'অফিসিয়াল মেইল পাঠান',
            waAdminBtn: 'হোয়াটসঅ্যাপ',
            waAdminDesc: 'সরাসরি হোয়াটসঅ্যাপে চ্যাট করুন',
            version: 'ভার্সন',
            rights: 'সর্বস্বত্ব সংরক্ষিত © ২০২৬'
        },
        en: {
            title: 'Support & Contact',
            subtitle: 'We are always here to assist you',
            greetingPrefix: 'Assalamu Alaikum',
            greetingQuestion: 'How can we help you today?',
            feedbackTitle: 'App Rating & Feedback',
            feedbackSubtitle: 'Your feedback helps us continuously improve Hisabnama',
            openFeedbackBtn: 'Send Feedback',
            modalTitle: 'Write Your Feedback',
            modalSubtitle: 'Share your thoughts and rating about Hisabnama app',
            nameLabel: 'Your Name',
            namePlaceholder: 'Enter your name...',
            emailLabel: 'Email Address',
            emailPlaceholder: 'Enter your email address...',
            ratingLabel: 'Select Rating (Optional)',
            ratingLabels: {
                0: 'No stars selected',
                1: '1 Star — Not as expected ⚠️',
                2: '2 Stars — Needs Improvement 🛠️',
                3: '3 Stars — Good 👌',
                4: '4 Stars — Very Good! 👍',
                5: '5 Stars — Excellent Experience! 🌟'
            },
            messageLabel: 'Detailed Feedback / Issue',
            messagePlaceholder: 'Write your feedback or issue in detail...',
            sendBtn: 'Submit',
            sendingBtn: 'Sending...',
            valName: 'Please enter your name.',
            valEmail: 'Please enter a valid email address.',
            valMessage: 'Please write your feedback details.',
            confirmNoStarTitle: 'No Star Selected',
            confirmNoStarMsg: 'You have not selected any star. Do you want to submit feedback without a rating?',
            yesBtn: 'Yes',
            noBtn: 'No',
            successTitle: 'Thank You!',
            successSubtitle: 'Your feedback has been sent successfully.',
            successNote: 'We appreciate your valuable feedback.',
            supportCenterTitle: 'Support Center',
            supportCenterSubtitle: 'Contact us for any app-related issues or general help',
            emailSupportBtn: 'Send Email',
            emailSupportDesc: 'Direct support mail',
            waSupportBtn: 'WhatsApp',
            waSupportDesc: 'Direct support chat',
            adminConnectTitle: 'Admin Contact',
            adminConnectSubtitle: 'Connect directly with the administrator for urgent queries',
            emailAdminBtn: 'Send Email',
            emailAdminDesc: 'Official mail support',
            waAdminBtn: 'WhatsApp',
            waAdminDesc: 'Chat directly on WhatsApp',
            version: 'Version',
            rights: 'All Rights Reserved © 2026'
        }
    }[language];

    // Generic link opener supporting in-app browser and external systems
    const handleOpenLink = async (url) => {
        try {
            if (url.startsWith('mailto:')) {
                window.open(url, '_system');
            } else {
                await Browser.open({ url });
            }
        } catch (e) {
            window.open(url, '_system') || (window.location.href = url);
        }
    };

    // Open Feedback Modal & Reset Form
    const handleOpenFeedbackModal = () => {
        setUserName('');
        setUserEmail('');
        setFeedbackMessage('');
        setRating(0); // Reset to 0 (Unselected)
        setHoverRating(0);
        setValidationError('');
        setIsFeedbackModalOpen(true);
    };

    // Form submission validation & trigger
    const handleFormSubmit = (e) => {
        if (e) e.preventDefault();
        setValidationError('');

        const trimmedName = userName.trim();
        const trimmedEmail = userEmail.trim();
        const trimmedMessage = feedbackMessage.trim();

        if (!trimmedName) {
            setValidationError(t.valName);
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!trimmedEmail || !emailRegex.test(trimmedEmail)) {
            setValidationError(t.valEmail);
            return;
        }

        if (!trimmedMessage) {
            setValidationError(t.valMessage);
            return;
        }

        // Check if rating is 0 (Unselected)
        if (rating === 0) {
            setShowStarConfirmModal(true);
            return;
        }

        // If rating is > 0, proceed directly
        executeFeedbackDispatch(rating);
    };

    // Direct background feedback dispatch
    const executeFeedbackDispatch = async (submittedRating) => {
        setShowStarConfirmModal(false);
        setIsSubmitting(true);

        const trimmedName = userName.trim();
        const trimmedEmail = userEmail.trim();
        const trimmedMessage = feedbackMessage.trim();

        const currentTime = new Date().toLocaleString('bn-BD', { 
            dateStyle: 'full', 
            timeStyle: 'medium' 
        });

        const ratingText = submittedRating > 0 ? `${submittedRating} Star (${submittedRating}/5)` : 'No Star Rating (Unselected)';

        const feedbackData = {
            user_name: trimmedName,
            user_email: trimmedEmail,
            rating: ratingText,
            message: trimmedMessage,
            time: currentTime,
            app_name: 'হিসাবনামা (Hisabnama)',
            app_version: '2.7.5'
        };

        try {
            // Priority 1: EmailJS background send if configured
            const EMAILJS_SERVICE_ID = import.meta.env?.VITE_EMAILJS_SERVICE_ID || 'service_hisabnama';
            const EMAILJS_TEMPLATE_ID = import.meta.env?.VITE_EMAILJS_TEMPLATE_ID || 'template_feedback';
            const EMAILJS_PUBLIC_KEY = import.meta.env?.VITE_EMAILJS_PUBLIC_KEY || '';

            let dispatched = false;

            if (EMAILJS_PUBLIC_KEY) {
                try {
                    await emailjs.send(
                        EMAILJS_SERVICE_ID,
                        EMAILJS_TEMPLATE_ID,
                        feedbackData,
                        { publicKey: EMAILJS_PUBLIC_KEY }
                    );
                    dispatched = true;
                } catch (emailJsErr) {
                    console.warn('EmailJS SDK fallback trigger:', emailJsErr);
                }
            }

            // Priority 2: Serverless direct AJAX endpoint
            if (!dispatched) {
                const response = await fetch('https://formsubmit.co/ajax/md.shabar.official@gmail.com', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify({
                        _subject: `হিসাবনামা অ্যাপ মতামত — ${trimmedName} (${ratingText})`,
                        name: trimmedName,
                        email: trimmedEmail,
                        rating: ratingText,
                        message: trimmedMessage,
                        submitted_at: currentTime,
                        app_version: '2.7.5'
                    })
                });

                if (!response.ok) {
                    console.warn('Background dispatch status:', response.status);
                }
            }
        } catch (error) {
            console.error('Error during feedback dispatch:', error);
        } finally {
            setIsSubmitting(false);
            setIsFeedbackModalOpen(false);

            // Show Animated Success Popup
            setShowSuccessModal(true);
            setTimeout(() => {
                setShowSuccessModal(false);
            }, 2600);
        }
    };

    const FONT_FAMILY = language === 'bn' 
        ? "'Hind Siliguri', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" 
        : "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Hind Siliguri', sans-serif";

    return (
        <div 
            className="w-full space-y-3.5 sm:space-y-4 pb-8 px-3.5 sm:px-4 fade-in"
            style={{ fontFamily: FONT_FAMILY }}
        >
            
            {/* 1. Dynamic Greeting Hero Card with Smooth Entry & Floating Logo Animation */}
            <motion.div 
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className={`w-full relative overflow-hidden rounded-2xl sm:rounded-3xl py-3.5 sm:py-4 px-4 border transition-all duration-300 shadow-md ${
                    theme === 'dark' 
                        ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-emerald-950/50 border-gray-700/80 text-white' 
                        : 'bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 border-emerald-500 text-white shadow-emerald-900/15'
                }`}
            >
                <div className="absolute -top-10 -right-10 w-28 h-28 bg-white/10 rounded-full blur-xl pointer-events-none"></div>
                <div className="absolute -bottom-10 -left-10 w-28 h-28 bg-emerald-400/15 rounded-full blur-xl pointer-events-none"></div>

                <div className="relative z-10 flex flex-col items-center text-center">
                    {/* App Official Logo with Perfect Circular Container & Floating Animation */}
                    <motion.div 
                        animate={{ y: [0, -3, 0] }}
                        transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                        className="w-14 h-14 rounded-full bg-white/15 backdrop-blur-md p-1.5 border-2 border-white/30 shadow-md shadow-emerald-950/20 flex items-center justify-center mb-2 shrink-0 overflow-hidden"
                    >
                        <img 
                            src="/appicon.png" 
                            onError={(e) => { e.currentTarget.src = '/icon.png'; }}
                            alt="Hisabnama Logo" 
                            className="w-full h-full object-cover rounded-full drop-shadow-xs" 
                        />
                    </motion.div>

                    {/* Time-based Greeting Badge */}
                    <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md border border-white/25 mb-1.5 shadow-xs">
                        <GreetingIcon size={13} className="text-amber-300 animate-pulse" />
                        <span className="text-[11px] font-bold tracking-wide text-emerald-50">
                            {greetingInfo.greeting}
                        </span>
                        <Sparkles size={11} className="text-yellow-300" />
                    </div>

                    {/* Main Greeting Headline */}
                    <h2 className="text-base sm:text-lg font-black tracking-tight drop-shadow-xs mb-0.5 text-white">
                        {t.greetingPrefix}, {greetingInfo.greeting}!
                    </h2>

                    {/* Sub-Message */}
                    <p className="text-[11px] sm:text-xs font-medium text-emerald-100/90 max-w-xs leading-tight">
                        {t.greetingQuestion}
                    </p>
                </div>
            </motion.div>

            {/* 2. Feedback Action Card (With Button to Trigger Modal) */}
            <div className={`w-full p-3.5 sm:p-4 rounded-2xl sm:rounded-3xl border transition-all duration-300 shadow-xs ${
                theme === 'dark' 
                    ? 'bg-gray-800/90 border-gray-700/80' 
                    : 'bg-white border-emerald-100/80 shadow-emerald-500/5'
            }`}>
                <div className="flex items-center space-x-3 mb-2.5">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-amber-500/10 dark:bg-amber-400/10 flex items-center justify-center text-amber-500 shrink-0 shadow-xs">
                        <Star size={20} className="fill-amber-400 text-amber-500" />
                    </div>
                    <div className="min-w-0 flex-1">
                        <h3 className="text-xs sm:text-sm font-black text-gray-800 dark:text-white truncate">
                            {t.feedbackTitle}
                        </h3>
                        <p className="text-[10px] sm:text-[11px] text-gray-500 dark:text-gray-400 line-clamp-1">
                            {t.feedbackSubtitle}
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={handleOpenFeedbackModal}
                    className="w-full flex items-center justify-center space-x-2 py-2.5 sm:py-3 px-4 rounded-xl sm:rounded-2xl bg-gradient-to-r from-emerald-600 via-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 active:scale-98 text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-600/20 transition-all cursor-pointer group"
                >
                    <MessageSquare size={16} className="group-hover:scale-110 transition-transform" />
                    <span>{t.openFeedbackBtn}</span>
                    <Sparkles size={14} className="text-amber-300 animate-pulse" />
                </button>
            </div>

            {/* 3 & 4. 2-Column Side-by-Side Grid: Support Center & Admin Contact */}
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                {/* Column 1: Support Center */}
                <div className={`p-3 sm:p-3.5 rounded-2xl sm:rounded-3xl border transition-all duration-300 shadow-xs flex flex-col justify-between ${
                    theme === 'dark' 
                        ? 'bg-gray-800/90 border-gray-700/80 shadow-black/20' 
                        : 'bg-white border-emerald-100/80 shadow-emerald-500/5'
                }`}>
                    <div>
                        <div className="flex items-center space-x-2 mb-1.5 min-w-0">
                            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-blue-500/10 dark:bg-blue-400/10 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0 shadow-xs">
                                <LifeBuoy size={18} />
                            </div>
                            <div className="min-w-0 flex-1">
                                <h3 className="text-xs sm:text-sm font-black text-gray-800 dark:text-white leading-tight whitespace-nowrap overflow-hidden text-ellipsis">
                                    {t.supportCenterTitle}
                                </h3>
                            </div>
                        </div>
                        <p className="text-[10px] sm:text-[11px] text-gray-500 dark:text-gray-400 leading-tight line-clamp-2 mb-2.5">
                            {t.supportCenterSubtitle}
                        </p>
                    </div>

                    <div className="space-y-1.5 sm:space-y-2">
                        {/* Support Email Button */}
                        <button
                            type="button"
                            onClick={() => handleOpenLink('mailto:rasedul.karim.info@gmail.com?subject=Hisabnama%20Support%20Request')}
                            className="w-full flex items-center justify-center space-x-1.5 py-2 sm:py-2.5 px-2 rounded-xl sm:rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 active:scale-95 text-white shadow-xs shadow-blue-600/20 transition-all cursor-pointer group"
                        >
                            <img 
                                src="/email.png" 
                                alt="Email" 
                                className="w-4 h-4 sm:w-5 sm:h-5 object-contain group-hover:scale-110 transition-transform shrink-0" 
                            />
                            <span className="text-xs sm:text-sm font-bold truncate">{t.emailSupportBtn}</span>
                        </button>

                        {/* Support WhatsApp Button */}
                        <button
                            type="button"
                            onClick={() => handleOpenLink('https://wa.me/8801871176267')}
                            className="w-full flex items-center justify-center space-x-1.5 py-2 sm:py-2.5 px-2 rounded-xl sm:rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 active:scale-95 text-white shadow-xs shadow-emerald-600/20 transition-all cursor-pointer group"
                        >
                            <img 
                                src="/whatsapp.png" 
                                alt="WhatsApp" 
                                className="w-4 h-4 sm:w-5 sm:h-5 object-contain group-hover:scale-110 transition-transform shrink-0" 
                            />
                            <span className="text-xs sm:text-sm font-bold truncate">{t.waSupportBtn}</span>
                        </button>
                    </div>
                </div>

                {/* Column 2: Admin Contact */}
                <div className={`p-3 sm:p-3.5 rounded-2xl sm:rounded-3xl border transition-all duration-300 shadow-xs flex flex-col justify-between ${
                    theme === 'dark' 
                        ? 'bg-gray-800/90 border-gray-700/80 shadow-black/20' 
                        : 'bg-white border-emerald-100/80 shadow-emerald-500/5'
                }`}>
                    <div>
                        <div className="flex items-center space-x-2 mb-1.5 min-w-0">
                            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-emerald-500/10 dark:bg-emerald-400/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0 shadow-xs">
                                <Headset size={18} />
                            </div>
                            <div className="min-w-0 flex-1">
                                <h3 className="text-xs sm:text-sm font-black text-gray-800 dark:text-white leading-tight whitespace-nowrap overflow-hidden text-ellipsis">
                                    {t.adminConnectTitle}
                                </h3>
                            </div>
                        </div>
                        <p className="text-[10px] sm:text-[11px] text-gray-500 dark:text-gray-400 leading-tight line-clamp-2 mb-2.5">
                            {t.adminConnectSubtitle}
                        </p>
                    </div>

                    <div className="space-y-1.5 sm:space-y-2">
                        {/* Admin Email Button */}
                        <button
                            type="button"
                            onClick={() => handleOpenLink('mailto:md.shabar.official@gmail.com?subject=Hisabnama%20Feedback%20%26%20Support')}
                            className="w-full flex items-center justify-center space-x-1.5 py-2 sm:py-2.5 px-2 rounded-xl sm:rounded-2xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 active:scale-95 text-white shadow-xs shadow-rose-600/20 transition-all cursor-pointer group"
                        >
                            <img 
                                src="/email.png" 
                                alt="Email" 
                                className="w-4 h-4 sm:w-5 sm:h-5 object-contain group-hover:scale-110 transition-transform shrink-0" 
                            />
                            <span className="text-xs sm:text-sm font-bold truncate">{t.emailAdminBtn}</span>
                        </button>

                        {/* Admin WhatsApp Button */}
                        <button
                            type="button"
                            onClick={() => handleOpenLink('https://wa.me/8801618984541')}
                            className="w-full flex items-center justify-center space-x-1.5 py-2 sm:py-2.5 px-2 rounded-xl sm:rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 active:scale-95 text-white shadow-xs shadow-emerald-600/20 transition-all cursor-pointer group"
                        >
                            <img 
                                src="/whatsapp.png" 
                                alt="WhatsApp" 
                                className="w-4 h-4 sm:w-5 sm:h-5 object-contain group-hover:scale-110 transition-transform shrink-0" 
                            />
                            <span className="text-xs sm:text-sm font-bold truncate">{t.waAdminBtn}</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* 5. App Info Footer */}
            <div className="text-center pt-2 border-t border-gray-100/60 dark:border-gray-800">
                <div className="inline-flex items-center space-x-1.5 px-3 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700">
                    <ShieldCheck size={12} className="text-emerald-500" />
                    <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        {t.version} v{language === 'bn' ? toBengaliNumber('2.7.5') : '2.7.5'}
                    </span>
                </div>
                <p className="text-[9px] text-gray-400 dark:text-gray-500 mt-1 font-semibold uppercase tracking-widest">
                    {t.rights}
                </p>
            </div>

            {/* ========================================================================= */}
            {/* 6. Feedback Form Modal / Popup */}
            {/* ========================================================================= */}
            <AnimatePresence>
                {isFeedbackModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-xs">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.92, y: 15 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.92, y: 15 }}
                            transition={{ type: "spring", stiffness: 400, damping: 28 }}
                            style={{ fontFamily: FONT_FAMILY }}
                            className={`relative max-w-sm w-full p-5 sm:p-6 rounded-[2rem] border shadow-2xl overflow-hidden ${
                                theme === 'dark' 
                                    ? 'bg-gray-900 border-gray-700 text-white' 
                                    : 'bg-white border-emerald-100 text-gray-800'
                            }`}
                        >
                            {/* Modal Header */}
                            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800 mb-4">
                                <div className="flex items-center space-x-2.5">
                                    <div className="w-8 h-8 rounded-xl bg-amber-500/15 flex items-center justify-center text-amber-500">
                                        <Star size={18} className="fill-amber-400" />
                                    </div>
                                    <div>
                                        <h4 className="text-base font-black leading-tight text-gray-800 dark:text-white">
                                            {t.modalTitle}
                                        </h4>
                                        <p className="text-[11px] text-gray-400 dark:text-gray-500">
                                            {t.modalSubtitle}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setIsFeedbackModalOpen(false)}
                                    className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                                >
                                    <CloseIcon size={18} />
                                </button>
                            </div>

                            <form onSubmit={handleFormSubmit} className="space-y-3.5">
                                {/* Name Input */}
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center space-x-1">
                                        <User size={13} className="text-emerald-500" />
                                        <span>{t.nameLabel}</span>
                                    </label>
                                    <input
                                        type="text"
                                        inputMode="text"
                                        autoComplete="name"
                                        autoCapitalize="words"
                                        spellCheck="false"
                                        value={userName}
                                        onChange={(e) => {
                                            setUserName(e.target.value);
                                            if (validationError) setValidationError('');
                                        }}
                                        placeholder={t.namePlaceholder}
                                        style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Hind Siliguri', sans-serif" }}
                                        className={`w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm border transition-all duration-200 outline-hidden font-sans ${
                                            theme === 'dark'
                                                ? 'bg-gray-800/90 border-gray-700 text-gray-100 placeholder-gray-500 focus:border-emerald-500'
                                                : 'bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400 focus:bg-white focus:border-emerald-500'
                                        }`}
                                    />
                                </div>

                                {/* Email Input */}
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center space-x-1">
                                        <AtSign size={13} className="text-blue-500" />
                                        <span>{t.emailLabel}</span>
                                    </label>
                                    <input
                                        type="email"
                                        inputMode="email"
                                        autoComplete="email"
                                        autoCapitalize="none"
                                        spellCheck="false"
                                        value={userEmail}
                                        onChange={(e) => {
                                            setUserEmail(e.target.value);
                                            if (validationError) setValidationError('');
                                        }}
                                        placeholder={t.emailPlaceholder}
                                        style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Hind Siliguri', sans-serif" }}
                                        className={`w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm border transition-all duration-200 outline-hidden font-sans ${
                                            theme === 'dark'
                                                ? 'bg-gray-800/90 border-gray-700 text-gray-100 placeholder-gray-500 focus:border-emerald-500'
                                                : 'bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400 focus:bg-white focus:border-emerald-500'
                                        }`}
                                    />
                                </div>

                                {/* Star Rating Selector (Default 0 / Unselected) */}
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center space-x-1">
                                        <Star size={13} className="text-amber-500 fill-amber-500" />
                                        <span>{t.ratingLabel}</span>
                                    </label>
                                    <div className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-700/60">
                                        <div className="flex items-center justify-center space-x-1.5 py-0.5">
                                            {[1, 2, 3, 4, 5].map((starValue) => {
                                                const isFilled = (hoverRating || rating) >= starValue;
                                                return (
                                                    <button
                                                        type="button"
                                                        key={starValue}
                                                        onClick={() => setRating(starValue)}
                                                        onMouseEnter={() => setHoverRating(starValue)}
                                                        onMouseLeave={() => setHoverRating(0)}
                                                        className="p-1 transform transition-all duration-150 active:scale-75 hover:scale-120 focus:outline-hidden"
                                                        aria-label={`Rate ${starValue} Stars`}
                                                    >
                                                        <Star
                                                            size={26}
                                                            className={`transition-colors duration-200 ${
                                                                isFilled
                                                                    ? 'text-amber-400 fill-amber-400 drop-shadow-[0_2px_6px_rgba(251,191,36,0.5)]'
                                                                    : 'text-gray-300 dark:text-gray-600 hover:text-amber-200'
                                                            }`}
                                                        />
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        <p className="text-[11px] font-bold text-amber-600 dark:text-amber-400 mt-1">
                                            {t.ratingLabels[hoverRating || rating]}
                                        </p>
                                    </div>
                                </div>

                                {/* Detailed Feedback Textarea */}
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center space-x-1">
                                        <MessageSquare size={13} className="text-teal-500" />
                                        <span>{t.messageLabel}</span>
                                    </label>
                                    <textarea
                                        rows={3}
                                        inputMode="text"
                                        autoCapitalize="sentences"
                                        spellCheck="true"
                                        value={feedbackMessage}
                                        onChange={(e) => {
                                            setFeedbackMessage(e.target.value);
                                            if (validationError) setValidationError('');
                                        }}
                                        placeholder={t.messagePlaceholder}
                                        style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Hind Siliguri', sans-serif" }}
                                        className={`w-full p-3 rounded-xl text-xs sm:text-sm border transition-all duration-200 resize-none outline-hidden font-sans ${
                                            theme === 'dark'
                                                ? 'bg-gray-800/90 border-gray-700 text-gray-100 placeholder-gray-500 focus:border-emerald-500'
                                                : 'bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400 focus:bg-white focus:border-emerald-500'
                                        }`}
                                    />
                                </div>

                                {/* Validation Error */}
                                {validationError && (
                                    <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 flex items-center space-x-2 text-xs font-bold">
                                        <AlertCircle size={15} className="shrink-0" />
                                        <span>{validationError}</span>
                                    </div>
                                )}

                                {/* Submit Button */}
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className={`w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold text-sm shadow-md shadow-emerald-500/20 transition-all ${
                                        isSubmitting 
                                            ? 'opacity-75 cursor-wait' 
                                            : 'hover:from-emerald-700 hover:to-teal-700 active:scale-98 cursor-pointer'
                                    }`}
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 size={16} className="animate-spin" />
                                            <span>{t.sendingBtn}</span>
                                        </>
                                    ) : (
                                        <>
                                            <Send size={16} />
                                            <span>{t.sendBtn}</span>
                                        </>
                                    )}
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* ========================================================================= */}
            {/* 7. Star Rating Confirmation Dialog (When Rating is 0) */}
            {/* ========================================================================= */}
            <AnimatePresence>
                {showStarConfirmModal && (
                    <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 10 }}
                            style={{ fontFamily: FONT_FAMILY }}
                            className={`relative max-w-xs w-full p-5 rounded-3xl border shadow-2xl text-center ${
                                theme === 'dark' 
                                    ? 'bg-gray-900 border-gray-700 text-white' 
                                    : 'bg-white border-emerald-100 text-gray-800'
                            }`}
                        >
                            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-amber-500/15 flex items-center justify-center text-amber-500">
                                <HelpCircle size={28} />
                            </div>

                            <h4 className="text-base font-black mb-2">
                                {t.confirmNoStarTitle}
                            </h4>

                            <p className="text-xs text-gray-600 dark:text-gray-300 mb-5 leading-relaxed">
                                {t.confirmNoStarMsg}
                            </p>

                            <div className="flex items-center space-x-3">
                                {/* No Button */}
                                <button
                                    type="button"
                                    onClick={() => setShowStarConfirmModal(false)}
                                    className="flex-1 py-2.5 px-3 rounded-xl bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 font-bold text-xs transition-colors cursor-pointer"
                                >
                                    {t.noBtn}
                                </button>

                                {/* Yes Button */}
                                <button
                                    type="button"
                                    onClick={() => executeFeedbackDispatch(0)}
                                    className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
                                >
                                    {t.yesBtn}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* ========================================================================= */}
            {/* 8. In-App Animated Success Popup Modal */}
            {/* ========================================================================= */}
            <AnimatePresence>
                {showSuccessModal && (
                    <div className="fixed inset-0 z-70 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            style={{ fontFamily: FONT_FAMILY }}
                            className={`relative max-w-xs w-full p-6 rounded-3xl border shadow-2xl text-center ${
                                theme === 'dark' 
                                    ? 'bg-gray-900 border-gray-700 text-white' 
                                    : 'bg-white border-emerald-100 text-gray-800'
                            }`}
                        >
                            <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                                <CheckCircle2 size={38} className="text-emerald-500" />
                            </div>

                            <h3 className="text-xl font-black mb-1">
                                {t.successTitle}
                            </h3>

                            <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mb-2 leading-relaxed">
                                {t.successSubtitle}
                            </p>

                            <p className="text-[11px] text-gray-500 dark:text-gray-400">
                                {t.successNote}
                            </p>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Support;
