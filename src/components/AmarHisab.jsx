import React, { useState, useEffect, useContext, useMemo, useCallback, memo } from 'react';
import { createPortal } from 'react-dom';
import { 
    Equal, Plus, Minus, X, RotateCcw, Percent, Calculator as CalcIcon, 
    Tags, History, Trash2, X as CloseIcon, Landmark, ArrowLeft, 
    Coins, Calendar, PieChart, ChevronsRight, ArrowRight, TrendingUp,
    Receipt, Scale, PiggyBank, Globe, ArrowDownUp, RefreshCw,
    Wallet, DollarSign, LineChart, CheckCircle2, ChevronRight,
    Bookmark, BookmarkCheck, FileText, Check, Clock, ChevronDown, ChevronUp,
    AlertTriangle
} from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { toBengaliNumber, BENGALI_MONTHS } from '../utils/bengaliUtils';
import { motion, AnimatePresence } from 'framer-motion';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import {
    HubBadgeIcon,
    StandardCalcIcon,
    EmiLoanIcon,
    GstVatIcon,
    RdSavingsIcon,
    FdVaultIcon,
    LoanCompareIcon,
    InterestRateIcon,
    SipGrowthIcon,
    CurrencyConvertIcon,
    DiscountTagIcon,
    ReceiptActionIcon,
    CalcCheckActionIcon,
} from './CalculatorHubIcons';

// Memoized Hub Tool Card for instant tap response & 60fps smooth scrolling
const HubToolCard = memo(({ item, language, onSelect }) => {
    const IconComponent = item.icon;
    return (
        <button
            type="button"
            onClick={() => onSelect(item.id)}
            style={{
                touchAction: 'manipulation',
                WebkitTapHighlightColor: 'transparent',
                transition: 'transform 80ms ease-out, box-shadow 150ms ease-out',
            }}
            className={`h-full w-full py-2.5 px-1.5 sm:py-3 sm:px-2 rounded-2xl ${item.cardBg} border shadow-xs hover:shadow-md active:scale-[0.96] flex flex-col items-center justify-center text-center group cursor-pointer select-none focus:outline-none`}
        >
            {/* Layered Colorful Real SVG Icon Container */}
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-white/95 dark:bg-gray-900/90 border border-white/80 dark:border-gray-700/70 flex items-center justify-center shadow-sm mb-1.5 group-hover:scale-105 transition-transform duration-150 shrink-0">
                <IconComponent size={28} />
            </div>

            {/* Tool Name with uniform 2-line box */}
            <div className="h-7 sm:h-8 flex items-center justify-center w-full px-0.5">
                <span className={`${language === 'bn' ? 'font-totsomo' : 'font-sans'} text-[11px] sm:text-xs font-black text-slate-800 dark:text-slate-100 leading-[1.15] line-clamp-2 text-center break-words`}>
                    {item.title}
                </span>
            </div>

            {/* Subtitle */}
            <span className={`${language === 'bn' ? 'font-totsomo' : 'font-sans'} text-[9.5px] sm:text-[10px] text-gray-500 dark:text-gray-400 font-semibold leading-tight block truncate w-full text-center mt-0.5`}>
                {item.subtitle}
            </span>
        </button>
    );
});

const RECEIPT_BN_FONT = "'Anek Bangla', sans-serif";
const EN_MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// Deterministic clean receipt date & time formatter (isolates AM/PM so Bengali font never garbles it)
const formatReceiptDateTimeParts = (receipt, lang) => {
    if (!receipt || typeof receipt !== 'object') {
        return { dateStr: '', timeDigits: '', period: '' };
    }
    try {
        const ts = receipt.timestamp || (typeof receipt.id === 'number' && receipt.id > 1000000000000 ? receipt.id : null);
        if (ts) {
            const d = new Date(ts);
            if (!isNaN(d.getTime())) {
                const h24 = d.getHours();
                const period = h24 >= 12 ? 'PM' : 'AM';
                const h12 = String(h24 % 12 || 12).padStart(2, '0');
                const mins = String(d.getMinutes()).padStart(2, '0');
                if (lang === 'bn') {
                    return {
                        dateStr: `${toBengaliNumber(d.getDate())} ${BENGALI_MONTHS[d.getMonth()] || ''} ${toBengaliNumber(d.getFullYear())}`,
                        timeDigits: `${toBengaliNumber(h12)}:${toBengaliNumber(mins)}`,
                        period,
                    };
                }
                return {
                    dateStr: `${d.getDate()} ${EN_MONTHS_LONG[d.getMonth()] || ''} ${d.getFullYear()}`,
                    timeDigits: `${h12}:${mins}`,
                    period,
                };
            }
        }
    } catch (_) {}
    const rawTime = String(receipt.time || '');
    const periodMatch = rawTime.match(/\b(AM|PM)\b/i);
    const period = periodMatch ? periodMatch[1].toUpperCase() : '';
    const cleanedTime = rawTime.replace(/\b(AM|PM)\b/gi, '').trim();
    return {
        dateStr: String(receipt.date || ''),
        timeDigits: cleanedTime,
        period,
    };
};

// Memoized Receipt History Card for 60fps scrolling & zero-delay taps
const ReceiptHistoryCard = memo(({ receipt, isExpanded, language, onToggle, onDelete, onGoToCalculator }) => {
    const dt = useMemo(() => formatReceiptDateTimeParts(receipt, language), [receipt, language]);

    return (
        <div
            onClick={() => onToggle(receipt.id)}
            style={{
                contentVisibility: 'auto',
                containIntrinsicSize: '116px',
                touchAction: 'manipulation',
                WebkitTapHighlightColor: 'transparent',
                fontFamily: RECEIPT_BN_FONT,
            }}
            className={`w-full p-4 rounded-3xl bg-white dark:bg-gray-900 border transition-colors duration-150 cursor-pointer space-y-2 relative overflow-visible shadow-sm ${
                isExpanded
                    ? 'border-emerald-500/60 dark:border-emerald-500/60 ring-1 ring-emerald-500/25'
                    : 'border-gray-200 dark:border-gray-800 hover:border-emerald-300 dark:hover:border-emerald-700'
            }`}
        >
            {/* Collapsed Header */}
            <div className="flex items-center justify-between gap-2">
                <div className="flex-1 pr-1 min-w-0">
                    <div className="flex items-center space-x-1.5 mb-1">
                        <span className="text-[10.5px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60 inline-block leading-[1.45] overflow-visible">
                            {receipt.calculatorName}
                        </span>
                    </div>
                    <h3 className="text-base font-bold text-gray-900 dark:text-white leading-[1.5] truncate overflow-visible">
                        {receipt.title}
                    </h3>
                    <div
                        style={{ fontFamily: RECEIPT_BN_FONT, letterSpacing: '0', fontVariantNumeric: 'normal' }}
                        className="text-[12px] text-gray-500 dark:text-gray-400 font-medium mt-0.5 flex flex-wrap items-center gap-x-1.5 leading-[1.6] overflow-visible"
                    >
                        <Clock size={12} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <span className="leading-[1.6] overflow-visible">{dt.dateStr}</span>
                        <span className="opacity-60">•</span>
                        <span className="inline-flex items-center gap-1 leading-[1.6] overflow-visible">
                            <span>{dt.timeDigits}</span>
                            {dt.period && (
                                <span className="font-sans text-[11px] font-semibold text-gray-500 dark:text-gray-400" dir="ltr">
                                    {dt.period}
                                </span>
                            )}
                        </span>
                    </div>
                </div>

                <div className="flex items-center space-x-1 shrink-0">
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            onDelete(receipt);
                        }}
                        style={{ touchAction: 'manipulation', transition: 'transform 75ms ease-out' }}
                        className="p-2 text-gray-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer active:scale-90"
                        title="মুছে ফেলুন"
                    >
                        <Trash2 size={16} />
                    </button>
                    <div
                        className="p-1.5 text-emerald-600 dark:text-emerald-400 transition-transform duration-150"
                        style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}
                    >
                        <ChevronDown size={18} />
                    </div>
                </div>
            </div>

            {/* Expanded Breakdown */}
            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                        className="pt-2 border-t border-gray-100 dark:border-gray-800 space-y-2.5 overflow-hidden"
                    >
                        {receipt.highlight && (
                            <div className="p-3 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700 text-white flex justify-between items-center text-xs shadow-sm">
                                <span className="font-bold text-emerald-50 leading-[1.5] overflow-visible">{receipt.highlight.label}:</span>
                                <span className="font-black text-base text-white leading-[1.4] overflow-visible">{receipt.highlight.value}</span>
                            </div>
                        )}

                        {receipt.details && receipt.details.length > 0 && (
                            <div className="grid grid-cols-2 gap-1.5 text-xs">
                                {receipt.details.map((detail, idx) => (
                                    <div key={idx} className="flex justify-between items-center p-2 rounded-xl bg-gray-50 dark:bg-gray-800/60 text-gray-600 dark:text-gray-300 border border-gray-100/80 dark:border-gray-800/50">
                                        <span className="text-[11px] text-gray-500 leading-[1.5] overflow-visible">{detail.label}:</span>
                                        <span className="font-bold text-gray-900 dark:text-white leading-[1.5] overflow-visible">{detail.value}</span>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="flex items-center justify-between text-[11.5px] text-gray-500 dark:text-gray-400 font-medium pt-1 leading-[1.5] overflow-visible">
                            <span>{getTimeAgo(receipt.timestamp, language)}</span>
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onGoToCalculator(receipt.calculatorType || 'hub');
                                }}
                                style={{ touchAction: 'manipulation', transition: 'transform 75ms ease-out' }}
                                className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center space-x-1 cursor-pointer active:scale-95 leading-[1.5] overflow-visible"
                            >
                                <span>{language === 'bn' ? 'ক্যালকুলেটরে যান' : 'Go to Calculator'}</span>
                                <ArrowRight size={12} />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
});

const getTimeAgo = (timestamp, lang) => {
    if (!timestamp) return '';
    const diff = Date.now() - timestamp;
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(mins / 60);
    const days = Math.floor(hours / 24);

    if (lang === 'bn') {
        if (mins < 1) return 'এইমাত্র';
        if (mins < 60) return toBengaliNumber(mins) + ' মিনিট আগে';
        if (hours < 24) return toBengaliNumber(hours) + ' ঘণ্টা আগে';
        return toBengaliNumber(days) + ' দিন আগে';
    } else {
        if (mins < 1) return 'Just now';
        if (mins < 60) return mins + ' minutes ago';
        if (hours < 24) return hours + ' hours ago';
        return days + ' days ago';
    }
};

// Currency Data with standard baseline rates (USD base = 1.0)
const CURRENCY_LIST = [
    { code: 'BDT', name: 'বাংলাদেশী টাকা', symbol: '৳', rate: 122.50, flag: '🇧🇩' },
    { code: 'USD', name: 'মার্কিন ডলার', symbol: '$', rate: 1.00, flag: '🇺🇸' },
    { code: 'SAR', name: 'সৌদি রিয়াল', symbol: '﷼', rate: 3.75, flag: '🇸🇦' },
    { code: 'AED', name: 'ইউএই দিরহাম', symbol: 'د.إ', rate: 3.67, flag: '🇦🇪' },
    { code: 'EUR', name: 'ইউরো', symbol: '€', rate: 0.92, flag: '🇪🇺' },
    { code: 'GBP', name: 'ব্রিটিশ পাউন্ড', symbol: '£', rate: 0.79, flag: '🇬🇧' },
    { code: 'INR', name: 'ভারতীয় রুপি', symbol: '₹', rate: 86.50, flag: '🇮🇳' },
    { code: 'MYR', name: 'মালয়েশিয়ান রিঙ্গিত', symbol: 'RM', rate: 4.45, flag: '🇲🇾' },
    { code: 'KWD', name: 'কুয়েতি দিনার', symbol: 'د.ك', rate: 0.31, flag: '🇰🇼' },
    { code: 'QAR', name: 'কাতারি রিয়াল', symbol: '﷼', rate: 3.64, flag: '🇶🇦' },
    { code: 'SGD', name: 'সিঙ্গাপুর ডলার', symbol: 'S$', rate: 1.34, flag: '🇸🇬' },
    { code: 'CAD', name: 'কানাডিয়ান ডলার', symbol: 'C$', rate: 1.39, flag: '🇨🇦' }
];

const AmarHisab = ({ onBack }) => {
    const { language } = useContext(AppContext);
    
    // Active navigation state:
    // 'hub' | 'emi' | 'gst' | 'rd' | 'fd' | 'compare_loan' | 'interest_rate' | 'sip' | 'currency' | 'discount' | 'general'
    const [selectedTool, setSelectedTool] = useState('hub');

    // Physical Haptics Feedback helper
    const triggerHaptics = async () => {
        try {
            await Haptics.impact({ style: ImpactStyle.Light });
        } catch (e) {}
    };

    // Format helper ensuring normal round circular zeroes (0 and ০)
    const formatNumber = (num) => {
        if (num === null || num === undefined || isNaN(num)) return '০';
        const numStr = typeof num === 'number' ? num.toLocaleString('en-US') : String(num);
        return language === 'bn' ? toBengaliNumber(numStr) : numStr;
    };

    // ----------------------------------------------------
    // Saved Receipts System State
    // ----------------------------------------------------
    const [savedReceipts, setSavedReceipts] = useState(() => {
        try {
            const saved = localStorage.getItem('calculatorReceipts');
            return saved ? JSON.parse(saved) : [];
        } catch (e) {
            return [];
        }
    });

    const [receiptModalOpen, setReceiptModalOpen] = useState(false);
    const [receiptTitle, setReceiptTitle] = useState('');
    const [pendingReceipt, setPendingReceipt] = useState(null);
    const [showReceiptHistory, setShowReceiptHistory] = useState(false);
    const [receiptToast, setReceiptToast] = useState(false);
    const [receiptFilter, setReceiptFilter] = useState('all');
    const [expandedReceiptId, setExpandedReceiptId] = useState(null);

    // Delete Confirmation Dialog & Toast States
    const [deleteTarget, setDeleteTarget] = useState(null); // null | { type: 'single', id, title } | { type: 'scoped', calcType, name } | { type: 'all' } | { type: 'general_all' }
    const [deleteToastMsg, setDeleteToastMsg] = useState('');

    const handleToggleExpandReceipt = useCallback((id) => {
        triggerHaptics();
        setExpandedReceiptId((prev) => (prev === id ? null : id));
    }, []);

    const handleGoToCalculatorFromReceipt = useCallback((toolType) => {
        triggerHaptics();
        setShowReceiptHistory(false);
        setSelectedTool(toolType || 'hub');
    }, []);

    const getCalculatorBadgeName = (type) => {
        switch (type) {
            case 'emi': return language === 'bn' ? 'ইএমআই লোন' : 'EMI Loan';
            case 'gst': return language === 'bn' ? 'জিএসটি / ভ্যাট' : 'GST / VAT';
            case 'rd': return language === 'bn' ? 'আরডি ডিপোজিট' : 'RD Deposit';
            case 'fd': return language === 'bn' ? 'এফডি / এফডিআর' : 'Fixed Deposit';
            case 'compare_loan': return language === 'bn' ? 'লোন তুলনা' : 'Compare Loan';
            case 'interest_rate': return language === 'bn' ? 'সুদের হার' : 'Interest Rate';
            case 'sip': return language === 'bn' ? 'এসআইপি সঞ্চয়' : 'SIP Savings';
            case 'currency': return language === 'bn' ? 'মুদ্রা রূপান্তর' : 'Currency';
            case 'discount': return language === 'bn' ? 'ডিসকাউন্ট' : 'Discount';
            default: return language === 'bn' ? 'হিসাব রসিদ' : 'Receipt';
        }
    };

    const openSaveReceiptModal = (calcType, defaultTitle, details, highlight) => {
        triggerHaptics();
        setReceiptTitle(defaultTitle);
        setPendingReceipt({
            id: Date.now(),
            timestamp: Date.now(),
            calculatorType: calcType,
            calculatorName: getCalculatorBadgeName(calcType),
            details,
            highlight,
            date: new Date().toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' }),
            time: new Date().toLocaleTimeString(language === 'bn' ? 'bn-BD' : 'en-US', { hour: '2-digit', minute: '2-digit' })
        });
        setReceiptModalOpen(true);
    };

    const handleConfirmSaveReceipt = () => {
        if (!pendingReceipt) return;
        triggerHaptics();
        const finalReceipt = {
            ...pendingReceipt,
            title: receiptTitle.trim() || pendingReceipt.calculatorName
        };
        const updated = [finalReceipt, ...savedReceipts];
        setSavedReceipts(updated);
        try {
            localStorage.setItem('calculatorReceipts', JSON.stringify(updated));
        } catch (e) {}

        // Auto-reset the corresponding calculator's input fields & outputs to prevent duplicate saves
        const calcType = pendingReceipt.calculatorType;
        if (calcType === 'emi') {
            setLoanAmount('');
            setInterestRate('');
            setLoanTenure('');
        } else if (calcType === 'gst') {
            setVatBaseAmount('');
        } else if (calcType === 'rd') {
            setRdMonthlyDeposit('');
            setRdInterestRate('');
            setRdTenureMonths('');
        } else if (calcType === 'fd') {
            setFdDepositAmount('');
            setFdInterestRate('');
            setFdTenureYears('');
        } else if (calcType === 'compare_loan') {
            setCLoan1Amount('');
            setCLoan1Rate('');
            setCLoan1Tenure('');
            setCLoan2Amount('');
            setCLoan2Rate('');
            setCLoan2Tenure('');
        } else if (calcType === 'interest_rate') {
            setIrPrincipal('');
            setIrTotalReturn('');
            setIrTenureYears('');
        } else if (calcType === 'sip') {
            setSipMonthlyAmount('');
            setSipExpectedReturn('');
            setSipTenureYears('');
        } else if (calcType === 'discount') {
            setOriginalPrice('');
            setDiscountPercent('');
        } else if (calcType === 'currency') {
            setCustomRate('');
        }

        setReceiptModalOpen(false);
        setPendingReceipt(null);
        setReceiptToast(true);
        setTimeout(() => setReceiptToast(false), 2500);
    };

    // Prompt Dialog Handlers for Safe Deletion
    const promptDeleteSingle = (receipt) => {
        triggerHaptics();
        setDeleteTarget({
            type: 'single',
            id: receipt.id,
            title: receipt.title || receipt.calculatorName
        });
    };

    const promptClearScoped = (calcType, calcName) => {
        triggerHaptics();
        setDeleteTarget({
            type: 'scoped',
            calcType,
            name: calcName || getCalculatorBadgeName(calcType)
        });
    };

    const promptClearAll = () => {
        triggerHaptics();
        setDeleteTarget({
            type: 'all'
        });
    };

    const promptClearGeneralHistory = () => {
        triggerHaptics();
        setDeleteTarget({
            type: 'general_all'
        });
    };

    const handleConfirmDelete = () => {
        if (!deleteTarget) return;
        triggerHaptics();
        
        if (deleteTarget.type === 'single') {
            const updated = savedReceipts.filter(r => r.id !== deleteTarget.id);
            setSavedReceipts(updated);
            try {
                localStorage.setItem('calculatorReceipts', JSON.stringify(updated));
            } catch (e) {}
            setDeleteToastMsg(language === 'bn' ? 'হিসাবটি মুছে ফেলা হয়েছে' : 'Calculation deleted');
        } else if (deleteTarget.type === 'scoped') {
            const updated = savedReceipts.filter(r => r.calculatorType !== deleteTarget.calcType);
            setSavedReceipts(updated);
            try {
                localStorage.setItem('calculatorReceipts', JSON.stringify(updated));
            } catch (e) {}
            setDeleteToastMsg(language === 'bn' ? 'এই পেজের হিস্ট্রি মুছে ফেলা হয়েছে' : 'History cleared');
        } else if (deleteTarget.type === 'all') {
            setSavedReceipts([]);
            try {
                localStorage.removeItem('calculatorReceipts');
            } catch (e) {}
            setDeleteToastMsg(language === 'bn' ? 'সকল হিস্ট্রি মুছে ফেলা হয়েছে' : 'All history cleared');
        } else if (deleteTarget.type === 'general_all') {
            clearHistory();
            setDeleteToastMsg(language === 'bn' ? 'সকল হিস্ট্রি মুছে ফেলা হয়েছে' : 'All history cleared');
        }

        setDeleteTarget(null);
        setTimeout(() => {
            setDeleteToastMsg('');
        }, 2500);
    };

    // ----------------------------------------------------
    // 1. EMI Calculator State (Empty Initial Values)
    // ----------------------------------------------------
    const [loanAmount, setLoanAmount] = useState('');
    const [interestRate, setInterestRate] = useState('');
    const [loanTenure, setLoanTenure] = useState('');
    const [tenureUnit, setTenureUnit] = useState('years'); // 'years' | 'months'
    const [isEmiSweeping, setIsEmiSweeping] = useState(false);

    const emiData = useMemo(() => {
        const P = parseFloat(loanAmount) || 0;
        const annualRate = parseFloat(interestRate) || 0;
        const tenureVal = parseFloat(loanTenure) || 0;

        if (P <= 0 || annualRate < 0 || tenureVal <= 0) {
            return { monthlyEmi: 0, totalInterest: 0, totalPayment: 0, hasCalculated: false };
        }

        const n = tenureUnit === 'years' ? tenureVal * 12 : tenureVal;
        if (n <= 0) {
            return { monthlyEmi: 0, totalInterest: 0, totalPayment: 0, hasCalculated: false };
        }

        const r = annualRate / (12 * 100);
        let monthlyEmi = 0;
        if (r === 0) {
            monthlyEmi = P / n;
        } else {
            const factor = Math.pow(1 + r, n);
            monthlyEmi = (P * r * factor) / (factor - 1);
        }

        const totalPayment = monthlyEmi * n;
        const totalInterest = totalPayment - P;

        return {
            monthlyEmi: Math.round(monthlyEmi),
            totalInterest: Math.round(totalInterest),
            totalPayment: Math.round(totalPayment),
            hasCalculated: true
        };
    }, [loanAmount, interestRate, loanTenure, tenureUnit]);

    const handleClearEmi = () => {
        triggerHaptics();
        setIsEmiSweeping(true);
        setTimeout(() => {
            setLoanAmount('');
            setInterestRate('');
            setLoanTenure('');
            setIsEmiSweeping(false);
        }, 300);
    };

    // ----------------------------------------------------
    // 2. GST / VAT Calculator State
    // ----------------------------------------------------
    const [vatBaseAmount, setVatBaseAmount] = useState('');
    const [vatPercent, setVatPercent] = useState('15');
    const [vatType, setVatType] = useState('add'); // 'add' (Exclusive) | 'extract' (Inclusive)
    const [isVatSweeping, setIsVatSweeping] = useState(false);

    const vatData = useMemo(() => {
        const amount = parseFloat(vatBaseAmount) || 0;
        const rate = parseFloat(vatPercent) || 0;
        if (amount <= 0 || rate < 0) {
            return { net: 0, vat: 0, gross: 0, hasCalculated: false };
        }

        if (vatType === 'add') {
            const vatVal = (amount * rate) / 100;
            const grossVal = amount + vatVal;
            return {
                net: amount.toFixed(2),
                vat: vatVal.toFixed(2),
                gross: grossVal.toFixed(2),
                hasCalculated: true
            };
        } else {
            const netVal = amount / (1 + rate / 100);
            const vatVal = amount - netVal;
            return {
                net: netVal.toFixed(2),
                vat: vatVal.toFixed(2),
                gross: amount.toFixed(2),
                hasCalculated: true
            };
        }
    }, [vatBaseAmount, vatPercent, vatType]);

    const handleClearVat = () => {
        triggerHaptics();
        setIsVatSweeping(true);
        setTimeout(() => {
            setVatBaseAmount('');
            setVatPercent('15');
            setIsVatSweeping(false);
        }, 300);
    };

    // ----------------------------------------------------
    // 3. RD Calculator (Recurring Deposit) State
    // ----------------------------------------------------
    const [rdMonthlyDeposit, setRdMonthlyDeposit] = useState('');
    const [rdInterestRate, setRdInterestRate] = useState('');
    const [rdTenureMonths, setRdTenureMonths] = useState('');
    const [rdCompounding, setRdCompounding] = useState('quarterly'); // 'monthly' | 'quarterly'
    const [isRdSweeping, setIsRdSweeping] = useState(false);

    const rdData = useMemo(() => {
        const P = parseFloat(rdMonthlyDeposit) || 0;
        const r = parseFloat(rdInterestRate) || 0;
        const n = parseFloat(rdTenureMonths) || 0;

        if (P <= 0 || r <= 0 || n <= 0) {
            return { totalDeposit: 0, interestEarned: 0, maturityAmount: 0, hasCalculated: false };
        }

        const totalDeposit = P * n;
        let maturityAmount = 0;

        if (rdCompounding === 'monthly') {
            const monthlyRate = r / (12 * 100);
            maturityAmount = P * ((Math.pow(1 + monthlyRate, n) - 1) / monthlyRate) * (1 + monthlyRate);
        } else {
            const qRate = r / (4 * 100);
            let total = 0;
            for (let i = 1; i <= n; i++) {
                const monthsRemaining = n - i + 1;
                total += P * Math.pow(1 + qRate, monthsRemaining / 3);
            }
            maturityAmount = total;
        }

        const interestEarned = maturityAmount - totalDeposit;
        return {
            totalDeposit: Math.round(totalDeposit),
            interestEarned: Math.round(interestEarned),
            maturityAmount: Math.round(maturityAmount),
            hasCalculated: true
        };
    }, [rdMonthlyDeposit, rdInterestRate, rdTenureMonths, rdCompounding]);

    const handleClearRd = () => {
        triggerHaptics();
        setIsRdSweeping(true);
        setTimeout(() => {
            setRdMonthlyDeposit('');
            setRdInterestRate('');
            setRdTenureMonths('');
            setIsRdSweeping(false);
        }, 300);
    };

    // ----------------------------------------------------
    // 4. FD Calculator (Fixed Deposit) State
    // ----------------------------------------------------
    const [fdDepositAmount, setFdDepositAmount] = useState('');
    const [fdInterestRate, setFdInterestRate] = useState('');
    const [fdTenureYears, setFdTenureYears] = useState('');
    const [fdCompounding, setFdCompounding] = useState('quarterly');
    const [isFdSweeping, setIsFdSweeping] = useState(false);

    const fdData = useMemo(() => {
        const P = parseFloat(fdDepositAmount) || 0;
        const annualRate = parseFloat(fdInterestRate) || 0;
        const t = parseFloat(fdTenureYears) || 0;

        if (P <= 0 || annualRate <= 0 || t <= 0) {
            return { totalDeposit: 0, interestEarned: 0, maturityAmount: 0, hasCalculated: false };
        }

        const n = fdCompounding === 'quarterly' ? 4 : 1;
        const r = annualRate / 100;
        const maturityAmount = P * Math.pow(1 + r / n, n * t);
        const interestEarned = maturityAmount - P;

        return {
            totalDeposit: Math.round(P),
            interestEarned: Math.round(interestEarned),
            maturityAmount: Math.round(maturityAmount),
            hasCalculated: true
        };
    }, [fdDepositAmount, fdInterestRate, fdTenureYears, fdCompounding]);

    const handleClearFd = () => {
        triggerHaptics();
        setIsFdSweeping(true);
        setTimeout(() => {
            setFdDepositAmount('');
            setFdInterestRate('');
            setFdTenureYears('');
            setIsFdSweeping(false);
        }, 300);
    };

    // ----------------------------------------------------
    // 5. Compare Loan State
    // ----------------------------------------------------
    const [cLoan1Amount, setCLoan1Amount] = useState('');
    const [cLoan1Rate, setCLoan1Rate] = useState('');
    const [cLoan1Tenure, setCLoan1Tenure] = useState('');

    const [cLoan2Amount, setCLoan2Amount] = useState('');
    const [cLoan2Rate, setCLoan2Rate] = useState('');
    const [cLoan2Tenure, setCLoan2Tenure] = useState('');

    const compareLoanData = useMemo(() => {
        const calcSingleLoan = (pStr, rStr, tStr) => {
            const P = parseFloat(pStr) || 0;
            const r = parseFloat(rStr) || 0;
            const t = parseFloat(tStr) || 0;
            if (P <= 0 || r <= 0 || t <= 0) return null;
            const n = t * 12;
            const monthlyRate = r / (12 * 100);
            const factor = Math.pow(1 + monthlyRate, n);
            const emi = (P * monthlyRate * factor) / (factor - 1);
            const totalPayment = emi * n;
            const totalInterest = totalPayment - P;
            return {
                emi: Math.round(emi),
                totalPayment: Math.round(totalPayment),
                totalInterest: Math.round(totalInterest),
                principal: P
            };
        };

        const loan1 = calcSingleLoan(cLoan1Amount, cLoan1Rate, cLoan1Tenure);
        const loan2 = calcSingleLoan(cLoan2Amount, cLoan2Rate, cLoan2Tenure);

        let diffEmi = 0;
        let diffInterest = 0;
        let diffPayment = 0;
        let winner = null;

        if (loan1 && loan2) {
            diffEmi = Math.abs(loan1.emi - loan2.emi);
            diffInterest = Math.abs(loan1.totalInterest - loan2.totalInterest);
            diffPayment = Math.abs(loan1.totalPayment - loan2.totalPayment);
            winner = loan1.totalPayment < loan2.totalPayment ? 'loan1' : loan2.totalPayment < loan1.totalPayment ? 'loan2' : 'equal';
        }

        return { loan1, loan2, diffEmi, diffInterest, diffPayment, winner };
    }, [cLoan1Amount, cLoan1Rate, cLoan1Tenure, cLoan2Amount, cLoan2Rate, cLoan2Tenure]);

    const handleClearCompare = () => {
        triggerHaptics();
        setCLoan1Amount('');
        setCLoan1Rate('');
        setCLoan1Tenure('');
        setCLoan2Amount('');
        setCLoan2Rate('');
        setCLoan2Tenure('');
    };

    // ----------------------------------------------------
    // 6. Interest Rate Calculator State
    // ----------------------------------------------------
    const [irPrincipal, setIrPrincipal] = useState('');
    const [irTotalReturn, setIrTotalReturn] = useState('');
    const [irTenureYears, setIrTenureYears] = useState('');
    const [irType, setIrType] = useState('simple'); // 'simple' | 'compound'

    const interestRateData = useMemo(() => {
        const P = parseFloat(irPrincipal) || 0;
        const totalReceived = parseFloat(irTotalReturn) || 0;
        const t = parseFloat(irTenureYears) || 0;

        if (P <= 0 || totalReceived <= P || t <= 0) {
            return { annualRate: 0, totalInterest: 0, hasCalculated: false };
        }

        const totalInterest = totalReceived - P;
        let annualRate = 0;

        if (irType === 'simple') {
            annualRate = (totalInterest / (P * t)) * 100;
        } else {
            annualRate = (Math.pow(totalReceived / P, 1 / t) - 1) * 100;
        }

        return {
            annualRate: Number(annualRate.toFixed(2)),
            totalInterest: Math.round(totalInterest),
            hasCalculated: true
        };
    }, [irPrincipal, irTotalReturn, irTenureYears, irType]);

    const handleClearInterestRate = () => {
        triggerHaptics();
        setIrPrincipal('');
        setIrTotalReturn('');
        setIrTenureYears('');
    };

    // ----------------------------------------------------
    // 7. SIP / Savings Calculator State
    // ----------------------------------------------------
    const [sipMonthlyAmount, setSipMonthlyAmount] = useState('');
    const [sipExpectedReturn, setSipExpectedReturn] = useState('');
    const [sipTenureYears, setSipTenureYears] = useState('');
    const [isSipSweeping, setIsSipSweeping] = useState(false);

    const sipData = useMemo(() => {
        const P = parseFloat(sipMonthlyAmount) || 0;
        const annualRate = parseFloat(sipExpectedReturn) || 0;
        const t = parseFloat(sipTenureYears) || 0;

        if (P <= 0 || annualRate <= 0 || t <= 0) {
            return { totalInvested: 0, estimatedReturns: 0, futureValue: 0, hasCalculated: false };
        }

        const n = t * 12;
        const i = annualRate / (12 * 100);
        const futureValue = P * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
        const totalInvested = P * n;
        const estimatedReturns = futureValue - totalInvested;

        return {
            totalInvested: Math.round(totalInvested),
            estimatedReturns: Math.round(estimatedReturns),
            futureValue: Math.round(futureValue),
            hasCalculated: true
        };
    }, [sipMonthlyAmount, sipExpectedReturn, sipTenureYears]);

    const handleClearSip = () => {
        triggerHaptics();
        setIsSipSweeping(true);
        setTimeout(() => {
            setSipMonthlyAmount('');
            setSipExpectedReturn('');
            setSipTenureYears('');
            setIsSipSweeping(false);
        }, 300);
    };

    // ----------------------------------------------------
    // 8. Currency Converter State
    // ----------------------------------------------------
    const [currencyAmount, setCurrencyAmount] = useState('100');
    const [fromCurrency, setFromCurrency] = useState('USD');
    const [toCurrency, setToCurrency] = useState('BDT');
    const [customRate, setCustomRate] = useState('');

    const currencyData = useMemo(() => {
        const amount = parseFloat(currencyAmount) || 0;
        const fromObj = CURRENCY_LIST.find(c => c.code === fromCurrency) || CURRENCY_LIST[1];
        const toObj = CURRENCY_LIST.find(c => c.code === toCurrency) || CURRENCY_LIST[0];

        let effectiveRate = 1;
        if (customRate && parseFloat(customRate) > 0) {
            effectiveRate = parseFloat(customRate);
        } else {
            effectiveRate = toObj.rate / fromObj.rate;
        }

        const convertedAmount = amount * effectiveRate;
        return {
            amount,
            convertedAmount: convertedAmount.toFixed(2),
            rate: effectiveRate.toFixed(4),
            fromObj,
            toObj
        };
    }, [currencyAmount, fromCurrency, toCurrency, customRate]);

    const handleSwapCurrency = () => {
        triggerHaptics();
        setFromCurrency(toCurrency);
        setToCurrency(fromCurrency);
        setCustomRate('');
    };

    // ----------------------------------------------------
    // 9. Discount Calculator State
    // ----------------------------------------------------
    const [originalPrice, setOriginalPrice] = useState('');
    const [discountPercent, setDiscountPercent] = useState('');
    const [isSweeping, setIsSweeping] = useState(false);

    const discountData = useMemo(() => {
        const original = parseFloat(originalPrice) || 0;
        const discount = parseFloat(discountPercent) || 0;
        const savings = (original * discount) / 100;
        const final = original - savings;
        return {
            savings: savings.toFixed(2),
            final: final.toFixed(2)
        };
    }, [originalPrice, discountPercent]);

    const handleClearDiscount = () => {
        triggerHaptics();
        setIsSweeping(true);
        setTimeout(() => {
            setOriginalPrice('');
            setDiscountPercent('');
            setIsSweeping(false);
        }, 300);
    };

    // ----------------------------------------------------
    // 10. General Calculator State & History
    // ----------------------------------------------------
    const [display, setDisplay] = useState('0');
    const [equation, setEquation] = useState('');
    const [result, setResult] = useState(null);

    const [history, setHistory] = useState(() => {
        try {
            const saved = localStorage.getItem('calcHistory');
            if (!saved) return [];
            const parsed = JSON.parse(saved);
            const oneMonthAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
            const filtered = parsed.filter(item => (item.timestamp || item.id) >= oneMonthAgo);
            if (filtered.length !== parsed.length) {
                localStorage.setItem('calcHistory', JSON.stringify(filtered));
            }
            return filtered;
        } catch (e) {
            return [];
        }
    });
    const [showHistory, setShowHistory] = useState(false);

    // Lock background body scroll whenever full-screen Receipt / History / Dialog overlays are open
    useEffect(() => {
        const hasOverlayOpen = showReceiptHistory || showHistory || receiptModalOpen || Boolean(deleteTarget);
        if (!hasOverlayOpen || typeof document === 'undefined') return;
        const prevBody = document.body.style.overflow;
        const prevHtml = document.documentElement.style.overflow;
        document.body.style.overflow = 'hidden';
        document.documentElement.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = prevBody;
            document.documentElement.style.overflow = prevHtml;
        };
    }, [showReceiptHistory, showHistory, receiptModalOpen, deleteTarget]);

    const handleNumber = (num) => {
        if (result !== null) {
            setDisplay(String(num));
            setEquation('');
            setResult(null);
            return;
        }

        if (display === '0' && num !== '.') {
            setDisplay(String(num));
        } else {
            if (num === '.') {
                const parts = display.split(/[\+\-\×\÷]/);
                const lastPart = parts[parts.length - 1];
                if (lastPart.includes('.')) return;
            }
            setDisplay((prev) => prev + num);
        }
    };

    const handleOperator = (op) => {
        const opSymbol = op === '*' ? '×' : op === '/' ? '÷' : op;
        if (result !== null) {
            setEquation(result + ' ' + opSymbol);
            setDisplay(result + ' ' + opSymbol);
            setResult(null);
            return;
        }

        if (['+', '-', '×', '÷'].includes(display.slice(-1))) {
            setDisplay((prev) => prev.slice(0, -1) + opSymbol);
            setEquation((prev) => prev.slice(0, -1) + opSymbol);
        } else {
            setDisplay((prev) => prev + opSymbol);
            setEquation(display + ' ' + opSymbol);
        }
    };

    const handleToggleSign = () => {
        triggerHaptics();
        if (result !== null) {
            const toggled = String(-parseFloat(result));
            setDisplay(toggled);
            setEquation('');
            setResult(toggled);
            return;
        }

        const match = display.match(/([+\-×÷])?([0-9.]+)$/);
        if (match) {
            const [full, op, num] = match;
            const index = display.lastIndexOf(full);
            let replacement = '';
            if (op === '-') {
                replacement = '+' + num;
            } else if (op === '+') {
                replacement = '-' + num;
            } else if (op) {
                replacement = op + '(-' + num + ')';
            } else {
                replacement = String(-parseFloat(num));
            }
            setDisplay(display.substring(0, index) + replacement);
        }
    };

    const handlePercent = () => {
        try {
            const sanitized = display.replace(/×/g, '*').replace(/÷/g, '/');
            const res = safeEvaluate(sanitized);
            const percentVal = (res / 100).toString();
            setDisplay(percentVal);
            setEquation(display + '% =');
            setResult(percentVal);
        } catch (e) {
            setDisplay('Error');
        }
    };

    const safeEvaluate = (expr) => {
        try {
            const cleanExpr = expr.replace(/[^0-9+\-*/.()]/g, '');
            if (!cleanExpr) return 0;
            const evalFn = new Function(`'use strict'; return (${cleanExpr})`);
            const val = evalFn();
            if (isNaN(val) || !isFinite(val)) throw new Error('Invalid');
            return Number(Math.round(val + 'e7') + 'e-7');
        } catch (e) {
            throw e;
        }
    };

    const livePreview = useMemo(() => {
        if (!display || result !== null) return null;
        if (!/[\+\-×÷]/.test(display)) return null;
        if (/[\+\-×÷]$/.test(display)) return null;

        try {
            const sanitized = display.replace(/×/g, '*').replace(/÷/g, '/');
            const evaluated = safeEvaluate(sanitized);
            if (isNaN(evaluated) || !isFinite(evaluated)) return null;
            return evaluated.toLocaleString('en-US', { maximumFractionDigits: 6 });
        } catch (e) {
            return null;
        }
    }, [display, result]);

    const calculate = () => {
        try {
            if (['+', '-', '×', '÷'].includes(display.slice(-1))) return;
            const sanitized = display.replace(/×/g, '*').replace(/÷/g, '/');
            const calculatedResult = safeEvaluate(sanitized);
            const formattedResult = Number(calculatedResult.toFixed(6)).toString();
            
            const historyItem = {
                id: Date.now(),
                timestamp: Date.now(),
                equation: display,
                result: formattedResult,
                date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };

            const updatedHistory = [historyItem, ...history.slice(0, 49)];
            setHistory(updatedHistory);
            localStorage.setItem('calcHistory', JSON.stringify(updatedHistory));

            setEquation(display + ' =');
            setResult(formattedResult);
            setDisplay(formattedResult);
        } catch (e) {
            setDisplay('Error');
            setResult(null);
        }
    };

    const clear = () => {
        setDisplay('0');
        setEquation('');
        setResult(null);
    };

    const backspace = () => {
        if (result !== null) {
            clear();
            return;
        }
        if (display.length > 1) {
            setDisplay(display.slice(0, -1));
        } else {
            setDisplay('0');
        }
    };

    const clearHistory = () => {
        triggerHaptics();
        setHistory([]);
        localStorage.removeItem('calcHistory');
    };

    const restoreHistory = (item) => {
        triggerHaptics();
        setDisplay(item.result);
        setEquation(item.equation + ' =');
        setResult(item.result);
        setShowHistory(false);
    };

    // Bengali & English Localized Text
    const t = {
        bn: {
            hubTitle: 'ক্যালকুলেটর হাব',
            hubSubtitle: 'প্রয়োজনীয় সব আর্থিক ও স্মার্ট ক্যালকুলেটর টুলস',
            featuredBadge: 'স্মার্ট টুলস',
            featuredTitle: 'ইএমআই লোন ক্যালকুলেটর',
            featuredDesc: 'ব্যাংক লোন ও মাসিক কিস্তি নিখুঁতভাবে হিসাব করুন',
            featuredAction: 'Calculate EMI easily',
            allCalculators: 'ক্যালকুলেটর ক্যাটাগরি',
            general: 'সাধারণ ক্যালকুলেটর',
            gst: 'জিএসটি / ভ্যাট ক্যালকুলেটর',
            gstSub: 'আসল দাম, ভ্যাট বা ট্যাক্স যোগ ও বাদ',
            rd: 'আরডি ক্যালকুলেটর',
            rdSub: 'রিকারিং ডিপোজিট চক্রবৃদ্ধি মুনাফা',
            fd: 'এফডি ক্যালকুলেটর',
            fdSub: 'ফিক্সড ডিপোজিট / এফডিআর রিটার্ন',
            compareLoan: 'লোন তুলনা',
            compareLoanSub: 'দুটি ভিন্ন লোনের কিস্তি ও লাভ তুলনা',
            interestRate: 'সুদের হার ক্যালকুলেটর',
            interestRateSub: 'আসল ও মুনাফা থেকে শতকরা হার বের করা',
            sip: 'এসআইপি / সঞ্চয় ক্যালকুলেটর',
            sipSub: 'প্রতি মাসের নিয়মিত সঞ্চয়ের ভবিষ্যৎ মান',
            currency: 'মুদ্রা রূপান্তর (কারেন্সি কনভার্টার)',
            currencySub: 'টাকা, ডলার, রিয়াল, ইউরো ও দিনারের লাইভ রেট কনভার্ট',
            discount: 'ডিসকাউন্ট ক্যালকুলেটর',
            discountSub: 'শপিং ছাড় ও সাশ্রয়ের নিখুঁত হিসাব',
            backToHub: 'ক্যালকুলেটর হাব',
            calculateAction: 'হিসাব করুন',
            saveReceipt: 'রসিদ সংরক্ষণ করুন',
            receiptHistory: 'রসিদ তালিকা',
            clear: 'মুছে ফেলুন'
        },
        en: {
            hubTitle: 'Calculator Hub',
            hubSubtitle: 'All essential financial & smart calculator tools',
            featuredBadge: 'SMART TOOLS',
            featuredTitle: 'EMI Loan Calculator',
            featuredDesc: 'Calculate bank loans, interest & monthly installments easily',
            featuredAction: 'Calculate EMI easily',
            allCalculators: 'Calculator Categories',
            general: 'General Calculator',
            gst: 'GST / VAT Calculator',
            gstSub: 'Add or extract VAT & GST taxes',
            rd: 'RD Calculator',
            rdSub: 'Recurring deposit compound returns',
            fd: 'FD Calculator',
            fdSub: 'Fixed deposit maturity returns',
            compareLoan: 'Loan Compare',
            compareLoanSub: 'Compare two loans side-by-side',
            interestRate: 'Interest Rate Calc',
            interestRateSub: 'Find interest rate % from profit',
            sip: 'SIP / Savings Calculator',
            sipSub: 'Mutual fund SIP & regular savings growth',
            currency: 'Currency Converter',
            currencySub: 'Live currency exchange across BDT, USD, SAR, EUR',
            discount: 'Discount Calculator',
            discountSub: 'Calculate shopping sales, percentage & savings',
            backToHub: 'Calculator Hub',
            calculateAction: 'Calculate',
            saveReceipt: 'Save as Receipt',
            receiptHistory: 'Receipt History',
            clear: 'Reset'
        }
    }[language] || {
        hubTitle: 'ক্যালকুলেটর হাব',
        hubSubtitle: 'প্রয়োজনীয় সব আর্থিক ও স্মার্ট ক্যালকুলেটর টুলস',
        featuredBadge: 'স্মার্ট টুলস',
        featuredTitle: 'ইএমআই লোন ক্যালকুলেটর',
        featuredDesc: 'ব্যাংক লোন ও মাসিক কিস্তি নিখুঁতভাবে হিসাব করুন',
        featuredAction: 'Calculate EMI easily',
        allCalculators: 'ক্যালকুলেটর ক্যাটাগরি',
        general: 'সাধারণ ক্যালকুলেটর',
        gst: 'জিএসটি / ভ্যাট ক্যালকুলেটর',
        gstSub: 'আসল দাম, ভ্যাট বা ট্যাক্স যোগ ও বাদ',
        rd: 'আরডি ক্যালকুলেটর',
        rdSub: 'রিকারিং ডিপোজিট চক্রবৃদ্ধি মুনাফা',
        fd: 'এফডি ক্যালকুলেটর',
        fdSub: 'ফিক্সড ডিপোজিট / এফডিআর রিটার্ন',
        compareLoan: 'লোন তুলনা',
        compareLoanSub: 'দুটি ভিন্ন লোনের কিস্তি ও লাভ তুলনা',
        interestRate: 'সুদের হার ক্যালকুলেটর',
        interestRateSub: 'আসল ও মুনাফা থেকে শতকরা হার বের করা',
        sip: 'এসআইপি / সঞ্চয় ক্যালকুলেটর',
        sipSub: 'প্রতি মাসের নিয়মিত সঞ্চয়ের ভবিষ্যৎ মান',
        currency: 'মুদ্রা রূপান্তর (কারেন্সি কনভার্টার)',
        currencySub: 'টাকা, ডলার, রিয়াল, ইউরো ও দিনারের লাইভ রেট কনভার্ট',
        discount: 'ডিসকাউন্ট ক্যালকুলেটর',
        discountSub: 'শপিং ছাড় ও সাশ্রয়ের নিখুঁত হিসাব',
        backToHub: 'ক্যালকুলেটর হাব',
        calculateAction: 'হিসাব করুন',
        saveReceipt: 'রসিদ সংরক্ষণ করুন',
        receiptHistory: 'রসিদ তালিকা',
        clear: 'মুছে ফেলুন'
    };

    const tapConfig = { scale: 0.96 };

    // Dynamic Font Size Scaling
    const getDynamicResultFontSize = (val) => {
        const str = String(val || '');
        if (str.length > 14) return 'text-3xl sm:text-4xl';
        if (str.length > 10) return 'text-4xl sm:text-5xl';
        if (str.length > 7) return 'text-5xl sm:text-6xl';
        return 'text-5xl sm:text-6xl md:text-7xl';
    };

    // Sub-header renderer with Scoped Receipt History button (Matched Navy-Teal Header + Android Safe-Area)
    const renderSubPageHeader = (title, icon, onReset = null, scopedType = null) => {
        const scopedCount = scopedType 
            ? savedReceipts.filter(r => r.calculatorType === scopedType).length 
            : savedReceipts.length;

        return (
            <header
                style={{
                    fontFamily: RECEIPT_BN_FONT,
                    paddingTop: 'calc(max(env(safe-area-inset-top, 0px), 14px) + 12px)',
                }}
                className="calendar-page-font -mx-1 w-[calc(100%+0.5rem)] px-3.5 pb-3 mb-2.5 bg-gradient-to-r from-[#0C2D48] via-[#0B3B3C] to-[#162447] text-white shadow-lg border-b border-amber-200/20 flex items-center justify-between gap-2 shrink-0"
            >
                <div className="flex items-center space-x-2 min-w-0 flex-1">
                    <button
                        type="button"
                        onClick={() => { triggerHaptics(); setSelectedTool('hub'); }}
                        style={{ fontFamily: 'inherit', touchAction: 'manipulation', transition: 'transform 80ms ease-out' }}
                        className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 active:scale-90 text-white border border-white/20 flex items-center justify-center cursor-pointer shrink-0"
                        title={t.backToHub}
                        aria-label={t.backToHub}
                    >
                        <ArrowLeft size={19} />
                    </button>
                    <div className="flex items-center space-x-2 min-w-0">
                        <div className="shrink-0">{icon}</div>
                        <h2 className="text-base sm:text-lg font-black text-white leading-[1.45] truncate overflow-visible">{title}</h2>
                    </div>
                </div>
                
                <div className="flex items-center space-x-1.5 shrink-0">
                    {/* Scoped Receipts list button — Vibrant Colorful Pill */}
                    <button
                        type="button"
                        onClick={() => { 
                            triggerHaptics(); 
                            setReceiptFilter(scopedType || 'all');
                            setShowReceiptHistory(true); 
                        }}
                        style={{ touchAction: 'manipulation', transition: 'transform 80ms ease-out' }}
                        className="px-2.5 py-1.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-white rounded-full shadow-md shadow-black/25 cursor-pointer inline-flex items-center space-x-1 text-xs font-bold relative active:scale-95 border border-white/25 shrink-0"
                        title={t.receiptHistory}
                    >
                        <ReceiptActionIcon size={16} />
                        <span className="leading-[1.4] overflow-visible">{language === 'bn' ? 'রসিদ' : 'Receipts'}</span>
                        {scopedCount > 0 && (
                            <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-amber-300 text-emerald-950 text-[10px] font-black inline-flex items-center justify-center leading-none">
                                {formatNumber(scopedCount)}
                            </span>
                        )}
                    </button>

                    {typeof onReset === 'function' && (
                        <button
                            type="button"
                            onClick={onReset}
                            style={{ touchAction: 'manipulation', transition: 'transform 80ms ease-out' }}
                            className="p-1.5 px-2.5 bg-white/15 hover:bg-white/25 text-rose-200 border border-white/20 rounded-full cursor-pointer inline-flex items-center space-x-1 text-xs font-bold active:scale-95 shrink-0"
                        >
                            <RotateCcw size={13} />
                            <span className="hidden sm:inline">{t.clear}</span>
                        </button>
                    )}
                </div>
            </header>
        );
    };

    // Scoped History Section rendered directly at the bottom of each calculator page
    const renderScopedHistorySection = (calcType, calcName) => {
        const scopedReceipts = savedReceipts.filter(r => r.calculatorType === calcType);
        
        return (
            <div className="mt-4 pt-3 border-t border-gray-200/80 dark:border-gray-800 space-y-2.5">
                <div className="flex items-center justify-between px-1">
                    <div className="flex items-center space-x-1.5">
                        <History size={16} className="text-purple-600 dark:text-purple-400" />
                        <h3 className="text-xs sm:text-sm font-black text-gray-800 dark:text-gray-200 uppercase tracking-wider">
                            {language === 'bn' 
                                ? `সংরক্ষিত হিস্ট্রি (${toBengaliNumber(scopedReceipts.length)})` 
                                : `Saved History (${scopedReceipts.length})`}
                        </h3>
                    </div>
                    {scopedReceipts.length > 0 && (
                        <button
                            type="button"
                            onClick={() => promptClearScoped(calcType, calcName)}
                            className="text-xs font-bold text-red-500 dark:text-rose-400 hover:text-red-700 dark:hover:text-rose-300 flex items-center space-x-1 p-1 px-2.5 rounded-xl bg-red-50 hover:bg-red-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/50 transition-all cursor-pointer active:scale-95"
                        >
                            <Trash2 size={13} />
                            <span>{language === 'bn' ? 'সব মুছুন' : 'Clear All'}</span>
                        </button>
                    )}
                </div>

                {scopedReceipts.length === 0 ? (
                    <div className="bg-white/60 dark:bg-gray-800/60 rounded-2xl p-3.5 border border-dashed border-gray-200 dark:border-gray-700 text-center">
                        <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 flex items-center justify-center space-x-1.5">
                            <Bookmark size={13} />
                            <span>{language === 'bn' ? 'এই ক্যালকুলেটরে কোনো সংরক্ষিত হিসাব নেই' : 'No saved calculations for this tool yet'}</span>
                        </p>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {scopedReceipts.map((receipt) => {
                            const isExpanded = expandedReceiptId === receipt.id;
                            return (
                                <div
                                    key={receipt.id}
                                    onClick={() => {
                                        triggerHaptics();
                                        setExpandedReceiptId(prev => prev === receipt.id ? null : receipt.id);
                                    }}
                                    className={`bg-white dark:bg-gray-800/95 rounded-2xl p-3 sm:p-3.5 border transition-all cursor-pointer overflow-hidden shadow-xs ${
                                        isExpanded 
                                            ? 'border-purple-500/60 dark:border-purple-600/60 ring-1 ring-purple-500/30 dark:ring-purple-600/30' 
                                            : 'border-gray-200/90 dark:border-gray-700/80 hover:border-purple-300 dark:hover:border-purple-700'
                                    }`}
                                >
                                    {/* Primary Collapsed Header: Custom Headline, Date & Time, Chevron Down & Delete */}
                                    <div className="flex items-center justify-between">
                                        <div className="flex-1 pr-2">
                                            <div className="flex items-center space-x-1.5">
                                                <span className={`w-2 h-2 rounded-full shrink-0 transition-colors ${
                                                    isExpanded ? 'bg-purple-600 ring-2 ring-purple-300 dark:ring-purple-800' : 'bg-purple-500'
                                                }`} />
                                                <h4 className="text-sm font-black text-gray-900 dark:text-white leading-tight">
                                                    {receipt.title}
                                                </h4>
                                            </div>
                                            <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5 flex items-center space-x-1">
                                                <Clock size={10} />
                                                <span>{receipt.date} • {receipt.time}</span>
                                            </p>
                                        </div>

                                        <div className="flex items-center space-x-1 shrink-0">
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    promptDeleteSingle(receipt);
                                                }}
                                                className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-rose-950/40 rounded-xl transition-all cursor-pointer active:scale-90"
                                                title="মুছে ফেলুন"
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                            <div className="p-1 text-purple-600 dark:text-purple-400 transition-transform duration-200" style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                                                <ChevronDown size={17} />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Expandable Breakdown Section (Click to View Details) */}
                                    <AnimatePresence>
                                        {isExpanded && (
                                            <motion.div
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: 'auto' }}
                                                exit={{ opacity: 0, height: 0 }}
                                                transition={{ duration: 0.2 }}
                                                className="mt-3 pt-2.5 border-t border-gray-100 dark:border-gray-700/60 space-y-2"
                                            >
                                                {/* Highlight Metric Badge */}
                                                {receipt.highlight && (
                                                    <div className="px-3 py-2 rounded-xl bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-950/60 dark:to-indigo-950/60 border border-purple-200/70 dark:border-purple-800/70 flex justify-between items-center text-xs font-bold shadow-xs">
                                                        <span className="text-purple-700 dark:text-purple-300 font-extrabold">{receipt.highlight.label}:</span>
                                                        <span className="text-purple-900 dark:text-purple-100 font-black text-sm">{receipt.highlight.value}</span>
                                                    </div>
                                                )}

                                                {/* Detailed Key-Value Grid */}
                                                {receipt.details && receipt.details.length > 0 && (
                                                    <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                                                        {receipt.details.map((d, i) => (
                                                            <div key={i} className="flex justify-between items-center p-1.5 rounded-lg bg-gray-50 dark:bg-gray-800/60 text-gray-600 dark:text-gray-300 border border-gray-100/80 dark:border-gray-700/40">
                                                                <span className="text-gray-500 dark:text-gray-400 truncate mr-1">{d.label}:</span>
                                                                <span className="font-bold text-gray-800 dark:text-gray-200 shrink-0">{d.value}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}

                                                {/* Card Footer: Timestamp & Badge */}
                                                <div className="flex items-center justify-between text-[10px] text-gray-400 pt-1">
                                                    <span>{getTimeAgo(receipt.timestamp, language)}</span>
                                                    <span className="text-purple-600 dark:text-purple-400 font-bold bg-purple-50 dark:bg-purple-950/50 px-2 py-0.5 rounded-md border border-purple-200/50 dark:border-purple-800/50">
                                                        {receipt.calculatorName}
                                                    </span>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        );
    };

    // Reusable Calculate Action Button
    const renderCalculateButton = (onClick, label = t.calculateAction) => (
        <button
            type="button"
            onClick={() => { triggerHaptics(); onClick && onClick(); }}
            style={{ touchAction: 'manipulation' }}
            className="w-full py-3.5 sm:py-4 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 active:scale-[0.97] text-white font-black rounded-2xl shadow-lg shadow-emerald-600/30 flex items-center justify-center space-x-2 transition-transform duration-75 cursor-pointer text-base font-siliguri tracking-wide"
        >
            <CalcCheckActionIcon size={20} />
            <span>{label}</span>
        </button>
    );

    // Reusable Save Receipt Action Button
    const renderSaveReceiptButton = (onSave) => (
        <button
            type="button"
            onClick={onSave}
            style={{ touchAction: 'manipulation' }}
            className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 active:scale-[0.97] text-white font-bold rounded-2xl shadow-md shadow-purple-600/20 flex items-center justify-center space-x-2 transition-transform duration-75 cursor-pointer text-sm font-siliguri"
        >
            <ReceiptActionIcon size={18} />
            <span>{t.saveReceipt}</span>
        </button>
    );

    // Memoized Hub Tools List (10 Smart Calculators with Multi-Tone Colorful SVG Icons)
    const hubTools = useMemo(() => [
        {
            id: 'general',
            title: language === 'bn' ? 'সাধারণ ক্যালকুলেটর' : 'General Calculator',
            subtitle: language === 'bn' ? 'দৈনন্দিন হিসাব' : 'Daily Math',
            icon: StandardCalcIcon,
            cardBg: 'bg-blue-50/90 dark:bg-blue-950/40 border-blue-200/90 dark:border-blue-800/70'
        },
        {
            id: 'emi',
            title: language === 'bn' ? 'ইএমআই লোন' : 'EMI Loan',
            subtitle: language === 'bn' ? 'কিস্তির হিসাব' : 'Installment',
            icon: EmiLoanIcon,
            cardBg: 'bg-purple-50/90 dark:bg-purple-950/40 border-purple-200/90 dark:border-purple-800/70'
        },
        {
            id: 'gst',
            title: language === 'bn' ? 'জিএসটি / ভ্যাট' : 'GST / VAT',
            subtitle: language === 'bn' ? 'ট্যাক্স হিসাব' : 'Tax & VAT',
            icon: GstVatIcon,
            cardBg: 'bg-cyan-50/90 dark:bg-cyan-950/40 border-cyan-200/90 dark:border-cyan-800/70'
        },
        {
            id: 'rd',
            title: language === 'bn' ? 'আরডি সঞ্চয়' : 'RD Savings',
            subtitle: language === 'bn' ? 'চক্রবৃদ্ধি মুনাফা' : 'Recurring',
            icon: RdSavingsIcon,
            cardBg: 'bg-orange-50/90 dark:bg-orange-950/40 border-orange-200/90 dark:border-orange-800/70'
        },
        {
            id: 'fd',
            title: language === 'bn' ? 'এফডি রিটার্ন' : 'FD Return',
            subtitle: language === 'bn' ? 'ফিক্সড ডিপোজিট' : 'Fixed Deposit',
            icon: FdVaultIcon,
            cardBg: 'bg-rose-50/90 dark:bg-rose-950/40 border-rose-200/90 dark:border-rose-800/70'
        },
        {
            id: 'compare_loan',
            title: language === 'bn' ? 'লোন তুলনা' : 'Loan Compare',
            subtitle: language === 'bn' ? '২ লোনের তুলনা' : 'Side by Side',
            icon: LoanCompareIcon,
            cardBg: 'bg-sky-50/90 dark:bg-sky-950/40 border-sky-200/90 dark:border-sky-800/70'
        },
        {
            id: 'interest_rate',
            title: language === 'bn' ? 'সুদের হার' : 'Interest Rate',
            subtitle: language === 'bn' ? 'মুনাফার শতকরা' : 'Rate % Finder',
            icon: InterestRateIcon,
            cardBg: 'bg-violet-50/90 dark:bg-violet-950/40 border-violet-200/90 dark:border-violet-800/70'
        },
        {
            id: 'sip',
            title: language === 'bn' ? 'এসআইপি সঞ্চয়' : 'SIP Savings',
            subtitle: language === 'bn' ? 'ভবিষ্যৎ সঞ্চয়' : 'Mutual Fund',
            icon: SipGrowthIcon,
            cardBg: 'bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-200/90 dark:border-emerald-800/70'
        },
        {
            id: 'currency',
            title: language === 'bn' ? 'মুদ্রা রূপান্তর' : 'Currency Convert',
            subtitle: language === 'bn' ? 'লাইভ এক্সচেঞ্জ' : 'Live Rates',
            icon: CurrencyConvertIcon,
            cardBg: 'bg-amber-50/90 dark:bg-amber-950/40 border-amber-200/90 dark:border-amber-800/70'
        },
        {
            id: 'discount',
            title: language === 'bn' ? 'ডিসকাউন্ট' : 'Discount',
            subtitle: language === 'bn' ? 'শপিং ছাড়' : 'Sale & Save',
            icon: DiscountTagIcon,
            cardBg: 'bg-green-50/90 dark:bg-green-950/40 border-green-200/90 dark:border-green-800/70'
        }
    ], [language]);

    const handleSelectTool = useCallback((toolId) => {
        triggerHaptics();
        setSelectedTool(toolId);
    }, []);

    // Filtered Receipts for History Modal
    const filteredReceipts = useMemo(() => {
        if (receiptFilter === 'all') return savedReceipts;
        return savedReceipts.filter(r => r.calculatorType === receiptFilter);
    }, [savedReceipts, receiptFilter]);

    return (
        <div className="w-full mx-auto flex flex-col h-[calc(100vh-6.2rem)] select-none touch-manipulation pb-0 pt-0 px-0 box-border font-siliguri">
            
            {/* Toast for successful saving */}
            <AnimatePresence>
                {receiptToast && (
                    <motion.div
                        initial={{ opacity: 0, y: -20, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.9 }}
                        className="fixed top-12 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 bg-emerald-600 text-white rounded-2xl shadow-xl flex items-center space-x-2 font-siliguri font-bold text-sm"
                    >
                        <CheckCircle2 size={18} className="text-emerald-200" />
                        <span>{language === 'bn' ? 'হিসাব সফলভাবে সংরক্ষিত হয়েছে' : 'Calculation saved successfully!'}</span>
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
                {/* ============================================================ */}
                {/* 1. CALCULATOR HUB / DASHBOARD VIEW                           */}
                {/* ============================================================ */}
                {selectedTool === 'hub' ? (
                    <motion.div
                        key="hub"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0, transitionEnd: { transform: 'none' } }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        style={{ overscrollBehavior: 'contain' }}
                        className="w-full flex flex-col items-center justify-start overflow-y-auto overscroll-contain no-scrollbar pb-24 px-0"
                    >
                        {/* Full-Bleed Colored Top Header (Exact match to Custom Ramadan & Age Calculator Header + Android Safe Area) */}
                        <header
                            style={{
                                fontFamily: RECEIPT_BN_FONT,
                                paddingTop: 'calc(max(env(safe-area-inset-top, 0px), 14px) + 12px)',
                            }}
                            className="calendar-page-font w-full px-3.5 pb-3.5 bg-gradient-to-r from-[#0C2D48] via-[#0B3B3C] to-[#162447] text-white shadow-lg border-b border-amber-200/20 shrink-0"
                        >
                            <div className="max-w-lg mx-auto flex items-center justify-between gap-2">
                                {/* Left: Circular Translucent Back Button */}
                                {onBack ? (
                                    <button
                                        type="button"
                                        onClick={() => { triggerHaptics(); onBack(); }}
                                        style={{ fontFamily: 'inherit', touchAction: 'manipulation', transition: 'transform 80ms ease-out' }}
                                        className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 active:scale-90 text-white border border-white/20 flex items-center justify-center cursor-pointer shrink-0"
                                        title={language === 'bn' ? 'হোমে ফিরুন' : 'Back to Home'}
                                        aria-label={language === 'bn' ? 'হোমে ফিরুন' : 'Back to Home'}
                                    >
                                        <ArrowLeft size={20} />
                                    </button>
                                ) : (
                                    <div className="w-10 h-10 shrink-0" aria-hidden="true" />
                                )}

                                {/* Center: Hub Title & Subtitle */}
                                <div className="min-w-0 flex-1 text-center px-1">
                                    <div className="inline-flex items-center justify-center gap-1.5 max-w-full leading-[1.45] overflow-visible">
                                        <HubBadgeIcon size={20} />
                                        <h1 className="text-lg sm:text-xl font-black text-white tracking-wide truncate overflow-visible">
                                            {t.hubTitle}
                                        </h1>
                                    </div>
                                    <p className="text-[11px] font-semibold text-[#FDE68A]/95 leading-[1.45] truncate overflow-visible">
                                        {t.hubSubtitle}
                                    </p>
                                </div>

                                {/* Right: Vibrant Colorful "রশিদ" Button */}
                                <button
                                    type="button"
                                    onClick={() => { triggerHaptics(); setShowReceiptHistory(true); }}
                                    style={{
                                        touchAction: 'manipulation',
                                        WebkitTapHighlightColor: 'transparent',
                                        transition: 'transform 80ms ease-out, box-shadow 150ms ease-out',
                                        fontFamily: RECEIPT_BN_FONT,
                                    }}
                                    className="px-3 py-1.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-white rounded-full border border-white/25 shadow-md shadow-black/25 active:scale-95 cursor-pointer inline-flex items-center space-x-1 text-xs font-bold relative shrink-0 overflow-visible"
                                    title={language === 'bn' ? 'সংরক্ষিত রসিদ তালিকা' : 'Saved Receipts List'}
                                >
                                    <ReceiptActionIcon size={16} />
                                    <span className="leading-[1.45] overflow-visible">{language === 'bn' ? 'রসিদ' : 'Receipts'}</span>
                                    {savedReceipts.length > 0 && (
                                        <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-amber-300 text-emerald-950 text-[10px] font-black inline-flex items-center justify-center leading-none shadow-xs">
                                            {formatNumber(savedReceipts.length)}
                                        </span>
                                    )}
                                </button>
                            </div>
                        </header>

                        {/* 10 Modern App-Icon Grid Cards (Memoized Uniform 3-Column Grid) */}
                        <div className="w-full px-2 pt-3 pb-4">
                            <div className="grid grid-cols-3 gap-2 sm:gap-2.5 w-full auto-rows-fr">
                                {hubTools.map((item) => (
                                    <HubToolCard
                                        key={item.id}
                                        item={item}
                                        language={language}
                                        onSelect={handleSelectTool}
                                    />
                                ))}
                            </div>
                        </div>
                    </motion.div>
                ) : selectedTool === 'emi' ? (
                    /* ============================================================ */
                    /* FULL-SCREEN EMI LOAN CALCULATOR                              */
                    /* ============================================================ */
                    <motion.div
                        key="emi"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.15 }}
                        className="flex-1 flex flex-col justify-start w-full space-y-2.5 overflow-y-auto no-scrollbar relative px-1 pb-4"
                    >
                        {renderSubPageHeader(
                            language === 'bn' ? 'ইএমআই লোন ক্যালকুলেটর' : 'EMI Loan Calculator',
                            <EmiLoanIcon size={22} />,
                            handleClearEmi,
                            'emi'
                        )}

                        {/* Modern Form Card (No example text, clean placeholders) */}
                        <div className="bg-white dark:bg-gray-800/95 rounded-3xl p-4 sm:p-5 border border-gray-200/80 dark:border-gray-700/80 shadow-sm space-y-2.5">
                            <div>
                                <label className="flex items-center space-x-1.5 text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                                    <Coins size={14} className="text-purple-500" />
                                    <span>{language === 'bn' ? 'ঋণের পরিমাণ (টাকা ৳)' : 'Loan Amount ($)'}</span>
                                </label>
                                <div className="flex items-center bg-gray-50 dark:bg-gray-900/60 rounded-2xl px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 focus-within:border-purple-500 dark:focus-within:border-purple-500 focus-within:bg-white dark:focus-within:bg-gray-900 focus-within:ring-2 focus-within:ring-purple-500/20 transition-all">
                                    <span className="text-gray-400 font-bold text-sm mr-2 select-none">৳</span>
                                    <input
                                        type="number"
                                        inputMode="decimal"
                                        value={loanAmount}
                                        onChange={(e) => setLoanAmount(e.target.value)}
                                        placeholder="টাকার পরিমাণ লিখুন"
                                        className="w-full text-base sm:text-lg font-bold bg-transparent text-gray-900 dark:text-white outline-none placeholder:text-gray-400 dark:placeholder:text-gray-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="flex items-center space-x-1.5 text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                                    <Percent size={14} className="text-purple-500" />
                                    <span>{language === 'bn' ? 'সুদের হার (%)' : 'Interest Rate (%)'}</span>
                                </label>
                                <div className="flex items-center bg-gray-50 dark:bg-gray-900/60 rounded-2xl px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 focus-within:border-purple-500 dark:focus-within:border-purple-500 focus-within:bg-white dark:focus-within:bg-gray-900 focus-within:ring-2 focus-within:ring-purple-500/20 transition-all">
                                    <input
                                        type="number"
                                        step="0.1"
                                        inputMode="decimal"
                                        value={interestRate}
                                        onChange={(e) => setInterestRate(e.target.value)}
                                        placeholder="সুদের হার লিখুন (%)"
                                        className="w-full text-base sm:text-lg font-bold bg-transparent text-gray-900 dark:text-white outline-none placeholder:text-gray-400 dark:placeholder:text-gray-500"
                                    />
                                    <span className="text-gray-400 font-bold text-sm ml-2 select-none">%</span>
                                </div>
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <label className="flex items-center space-x-1.5 text-xs font-bold text-gray-700 dark:text-gray-300">
                                        <Calendar size={14} className="text-purple-500" />
                                        <span>{language === 'bn' ? 'ঋণের মেয়াদ' : 'Loan Tenure'}</span>
                                    </label>
                                    <div className="flex items-center bg-gray-200/80 dark:bg-gray-700 rounded-xl p-0.5 text-xs font-bold">
                                        <button
                                            type="button"
                                            onClick={() => { triggerHaptics(); setTenureUnit('years'); }}
                                            className={`px-2.5 py-0.5 rounded-lg transition-all cursor-pointer ${
                                                tenureUnit === 'years' 
                                                    ? 'bg-purple-600 text-white shadow-xs' 
                                                    : 'text-gray-600 dark:text-gray-300'
                                            }`}
                                        >
                                            {language === 'bn' ? 'বছর' : 'Years'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => { triggerHaptics(); setTenureUnit('months'); }}
                                            className={`px-2.5 py-0.5 rounded-lg transition-all cursor-pointer ${
                                                tenureUnit === 'months' 
                                                    ? 'bg-purple-600 text-white shadow-xs' 
                                                    : 'text-gray-600 dark:text-gray-300'
                                            }`}
                                        >
                                            {language === 'bn' ? 'মাস' : 'Months'}
                                        </button>
                                    </div>
                                </div>
                                <div className="flex items-center bg-gray-50 dark:bg-gray-900/60 rounded-2xl px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 focus-within:border-purple-500 dark:focus-within:border-purple-500 focus-within:bg-white dark:focus-within:bg-gray-900 focus-within:ring-2 focus-within:ring-purple-500/20 transition-all">
                                    <input
                                        type="number"
                                        inputMode="decimal"
                                        value={loanTenure}
                                        onChange={(e) => setLoanTenure(e.target.value)}
                                        placeholder="মেয়াদ লিখুন"
                                        className="w-full text-base sm:text-lg font-bold bg-transparent text-gray-900 dark:text-white outline-none placeholder:text-gray-400 dark:placeholder:text-gray-500"
                                    />
                                    <span className="text-gray-400 font-bold text-xs ml-2 select-none">{tenureUnit === 'years' ? 'বছর' : 'মাস'}</span>
                                </div>
                            </div>

                            {/* Calculate Button */}
                            <div className="pt-1">
                                {renderCalculateButton()}
                            </div>
                        </div>

                        {/* Premium Result Summary Card */}
                        <div className="bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] text-white rounded-3xl p-4 sm:p-5 border border-slate-700/80 shadow-xl space-y-3">
                            <div className="flex items-center justify-between pb-2 border-b border-slate-700/60">
                                <div>
                                    <span className="text-xs font-bold text-slate-400 block">
                                        {language === 'bn' ? 'প্রতি মাসের কিস্তি (Monthly EMI)' : 'Monthly EMI'}
                                    </span>
                                    <span className="text-2xl sm:text-3xl font-black text-emerald-400 tracking-tight">
                                        ৳{formatNumber(emiData.monthlyEmi)}
                                    </span>
                                </div>
                                <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
                                    <Landmark size={20} />
                                </div>
                            </div>

                            <div className="space-y-2 text-xs sm:text-sm">
                                <div className="flex justify-between items-center text-slate-300">
                                    <span>{language === 'bn' ? 'আসল ঋণের পরিমাণ' : 'Principal Amount'}</span>
                                    <span className="text-slate-100 font-bold">৳{formatNumber(parseFloat(loanAmount) || 0)}</span>
                                </div>
                                <div className="flex justify-between items-center text-slate-300">
                                    <span>{language === 'bn' ? 'মোট সুদের পরিমাণ' : 'Total Interest'}</span>
                                    <span className="text-amber-400 font-bold">৳{formatNumber(emiData.totalInterest)}</span>
                                </div>
                                <div className="flex justify-between items-center text-slate-300 pt-1 border-t border-slate-700/40">
                                    <span className="font-bold">{language === 'bn' ? 'মোট পরিশোধযোগ্য টাকা' : 'Total Payment'}</span>
                                    <span className="text-white font-black text-base">৳{formatNumber(emiData.totalPayment)}</span>
                                </div>
                            </div>

                            {emiData.totalPayment > 0 && (
                                <div className="pt-2 border-t border-slate-700/60 space-y-1.5">
                                    <div className="flex justify-between text-[11px] text-slate-400 font-bold">
                                        <span>আসল ({Math.round(((parseFloat(loanAmount) || 0) / emiData.totalPayment) * 100)}%)</span>
                                        <span>সুদ ({Math.round((emiData.totalInterest / emiData.totalPayment) * 100)}%)</span>
                                    </div>
                                    <div className="w-full h-2.5 bg-slate-700 rounded-full overflow-hidden flex">
                                        <div 
                                            style={{ width: `${Math.round(((parseFloat(loanAmount) || 0) / emiData.totalPayment) * 100)}%` }} 
                                            className="h-full bg-emerald-500" 
                                        />
                                        <div 
                                            style={{ width: `${Math.round((emiData.totalInterest / emiData.totalPayment) * 100)}%` }} 
                                            className="h-full bg-amber-500" 
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Save Receipt Action Button */}
                            {emiData.hasCalculated && (
                                <div className="pt-2 border-t border-slate-700/60">
                                    {renderSaveReceiptButton(() => openSaveReceiptModal(
                                        'emi',
                                        language === 'bn' ? 'লোন কিস্তি হিসাব' : 'Loan EMI Calculation',
                                        [
                                            { label: language === 'bn' ? 'আসল ঋণ' : 'Loan Principal', value: `৳${formatNumber(parseFloat(loanAmount) || 0)}` },
                                            { label: language === 'bn' ? 'সুদের হার' : 'Interest Rate', value: `${interestRate}%` },
                                            { label: language === 'bn' ? 'মেয়াদ' : 'Tenure', value: `${loanTenure} ${tenureUnit === 'years' ? 'বছর' : 'মাস'}` },
                                            { label: language === 'bn' ? 'মোট সুদ' : 'Total Interest', value: `৳${formatNumber(emiData.totalInterest)}` },
                                            { label: language === 'bn' ? 'মোট পরিশোধ' : 'Total Payment', value: `৳${formatNumber(emiData.totalPayment)}` }
                                        ],
                                        { label: language === 'bn' ? 'প্রতি মাসের কিস্তি (EMI)' : 'Monthly EMI', value: `৳${formatNumber(emiData.monthlyEmi)}` }
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Scoped Saved History Section */}
                        {renderScopedHistorySection('emi', language === 'bn' ? 'ইএমআই লোন' : 'EMI Loan')}
                    </motion.div>
                ) : selectedTool === 'gst' ? (
                    /* ============================================================ */
                    /* FULL-SCREEN GST / VAT CALCULATOR                             */
                    /* ============================================================ */
                    <motion.div
                        key="gst"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.15 }}
                        className="flex-1 flex flex-col justify-start w-full space-y-2.5 overflow-y-auto no-scrollbar relative px-1 pb-4"
                    >
                        {renderSubPageHeader(
                            t.gst,
                            <GstVatIcon size={22} />,
                            handleClearVat,
                            'gst'
                        )}

                        <div className="bg-white dark:bg-gray-800/95 rounded-3xl p-4 sm:p-5 border border-gray-200/80 dark:border-gray-700/80 shadow-sm space-y-2.5">
                            <div className="grid grid-cols-2 gap-2 bg-gray-100 dark:bg-gray-900/60 p-1 rounded-2xl">
                                <button
                                    type="button"
                                    onClick={() => { triggerHaptics(); setVatType('add'); }}
                                    className={`py-2 rounded-xl font-bold text-xs transition-all cursor-pointer flex items-center justify-center space-x-1 ${
                                        vatType === 'add'
                                            ? 'bg-sky-600 text-white shadow-xs'
                                            : 'text-gray-600 dark:text-gray-300'
                                    }`}
                                >
                                    <Plus size={14} />
                                    <span>{language === 'bn' ? 'ট্যাক্স যোগ (Exclusive)' : 'Add Tax (Exclusive)'}</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => { triggerHaptics(); setVatType('extract'); }}
                                    className={`py-2 rounded-xl font-bold text-xs transition-all cursor-pointer flex items-center justify-center space-x-1 ${
                                        vatType === 'extract'
                                            ? 'bg-sky-600 text-white shadow-xs'
                                            : 'text-gray-600 dark:text-gray-300'
                                    }`}
                                >
                                    <Minus size={14} />
                                    <span>{language === 'bn' ? 'ট্যাক্স বাদ (Inclusive)' : 'Extract Tax'}</span>
                                </button>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                                    {vatType === 'add' 
                                        ? (language === 'bn' ? 'মূল পরিমাণ (ট্যাক্স ছাড়া টাকা ৳)' : 'Net Amount ($)') 
                                        : (language === 'bn' ? 'সর্বমোট পরিমাণ (ট্যাক্স সহ টাকা ৳)' : 'Gross Amount ($)')}
                                </label>
                                <div className="flex items-center bg-gray-50 dark:bg-gray-900/60 rounded-2xl px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 focus-within:border-sky-500 dark:focus-within:border-sky-500 focus-within:bg-white dark:focus-within:bg-gray-900 focus-within:ring-2 focus-within:ring-sky-500/20 transition-all">
                                    <span className="text-gray-400 font-bold text-sm mr-2 select-none">৳</span>
                                    <input
                                        type="number"
                                        inputMode="decimal"
                                        value={vatBaseAmount}
                                        onChange={(e) => setVatBaseAmount(e.target.value)}
                                        placeholder="টাকার পরিমাণ লিখুন"
                                        className="w-full text-base sm:text-lg font-bold bg-transparent text-gray-900 dark:text-white outline-none placeholder:text-gray-400 dark:placeholder:text-gray-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                                    {language === 'bn' ? 'GST / ভ্যাটের হার (%)' : 'GST / VAT Rate (%)'}
                                </label>
                                <div className="flex items-center bg-gray-50 dark:bg-gray-900/60 rounded-2xl px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 focus-within:border-sky-500 dark:focus-within:border-sky-500 focus-within:bg-white dark:focus-within:bg-gray-900 focus-within:ring-2 focus-within:ring-sky-500/20 transition-all">
                                    <input
                                        type="number"
                                        inputMode="decimal"
                                        value={vatPercent}
                                        onChange={(e) => setVatPercent(e.target.value)}
                                        placeholder="ভ্যাটের হার লিখুন (%)"
                                        className="w-full text-base sm:text-lg font-bold bg-transparent text-gray-900 dark:text-white outline-none placeholder:text-gray-400 dark:placeholder:text-gray-500"
                                    />
                                    <span className="text-gray-400 font-bold text-sm ml-2 select-none">%</span>
                                </div>
                                <div className="flex items-center space-x-1.5 pt-2 overflow-x-auto no-scrollbar">
                                    {['5', '7.5', '10', '15', '18', '28'].map((rate) => (
                                        <button
                                            key={rate}
                                            type="button"
                                            onClick={() => { triggerHaptics(); setVatPercent(rate); }}
                                            className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                                                vatPercent === rate 
                                                    ? 'bg-sky-600 text-white shadow-xs' 
                                                    : 'bg-gray-100 dark:bg-gray-700 hover:bg-sky-100 text-gray-700 dark:text-gray-300'
                                            }`}
                                        >
                                            {rate}%
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="pt-1">
                                {renderCalculateButton()}
                            </div>
                        </div>

                        {/* Premium Result Summary Card */}
                        <div className="bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] text-white rounded-3xl p-4 sm:p-5 border border-slate-700/80 shadow-xl space-y-2.5">
                            <div className="flex items-center justify-between pb-2 border-b border-slate-700/60">
                                <div>
                                    <span className="text-xs font-bold text-slate-400 block">
                                        {language === 'bn' ? 'সর্বমোট মূল্য (Gross Total)' : 'Gross Total'}
                                    </span>
                                    <span className="text-2xl sm:text-3xl font-black text-sky-400 tracking-tight">
                                        ৳{formatNumber(vatData.gross)}
                                    </span>
                                </div>
                                <div className="w-10 h-10 rounded-2xl bg-sky-500/20 text-sky-400 border border-sky-500/30 flex items-center justify-center">
                                    <Receipt size={20} />
                                </div>
                            </div>

                            <div className="space-y-2 text-xs sm:text-sm">
                                <div className="flex justify-between items-center text-slate-300">
                                    <span>{language === 'bn' ? 'মূল মূল্য (Net Price)' : 'Net Price'}</span>
                                    <span className="text-slate-100 font-bold">৳{formatNumber(vatData.net)}</span>
                                </div>
                                <div className="flex justify-between items-center text-slate-300">
                                    <span>{language === 'bn' ? `ট্যাক্স/ভ্যাট পরিমাণ (${vatPercent}%)` : `Tax Amount (${vatPercent}%)`}</span>
                                    <span className="text-sky-300 font-bold">৳{formatNumber(vatData.vat)}</span>
                                </div>
                            </div>

                            {vatData.hasCalculated && (
                                <div className="pt-2 border-t border-slate-700/60">
                                    {renderSaveReceiptButton(() => openSaveReceiptModal(
                                        'gst',
                                        language === 'bn' ? (vatType === 'add' ? 'ভ্যাট সংযোজন রসিদ' : 'ভ্যাট কর্তন রসিদ') : 'GST/VAT Receipt',
                                        [
                                            { label: language === 'bn' ? 'মূল মূল্য' : 'Net Price', value: `৳${formatNumber(vatData.net)}` },
                                            { label: language === 'bn' ? 'ভ্যাটের হার' : 'VAT Rate', value: `${vatPercent}%` },
                                            { label: language === 'bn' ? 'ভ্যাট পরিমাণ' : 'VAT Amount', value: `৳${formatNumber(vatData.vat)}` }
                                        ],
                                        { label: language === 'bn' ? 'সর্বমোট মূল্য' : 'Gross Total', value: `৳${formatNumber(vatData.gross)}` }
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Scoped Saved History Section */}
                        {renderScopedHistorySection('gst', language === 'bn' ? 'জিএসটি / ভ্যাট' : 'GST / VAT')}
                    </motion.div>
                ) : selectedTool === 'rd' ? (
                    /* ============================================================ */
                    /* FULL-SCREEN RD CALCULATOR                                    */
                    /* ============================================================ */
                    <motion.div
                        key="rd"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.15 }}
                        className="flex-1 flex flex-col justify-start w-full space-y-2.5 overflow-y-auto no-scrollbar relative px-1 pb-4"
                    >
                        {renderSubPageHeader(
                            t.rd,
                            <RdSavingsIcon size={22} />,
                            handleClearRd,
                            'rd'
                        )}

                        <div className="bg-white dark:bg-gray-800/95 rounded-3xl p-4 sm:p-5 border border-gray-200/80 dark:border-gray-700/80 shadow-sm space-y-2.5">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                                    {language === 'bn' ? 'প্রতি মাসের জমার পরিমাণ (৳)' : 'Monthly Deposit ($)'}
                                </label>
                                <div className="flex items-center bg-gray-50 dark:bg-gray-900/60 rounded-2xl px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 focus-within:border-amber-500 dark:focus-within:border-amber-500 focus-within:bg-white dark:focus-within:bg-gray-900 focus-within:ring-2 focus-within:ring-amber-500/20 transition-all">
                                    <span className="text-gray-400 font-bold text-sm mr-2 select-none">৳</span>
                                    <input
                                        type="number"
                                        inputMode="decimal"
                                        value={rdMonthlyDeposit}
                                        onChange={(e) => setRdMonthlyDeposit(e.target.value)}
                                        placeholder="জমার পরিমাণ লিখুন"
                                        className="w-full text-base sm:text-lg font-bold bg-transparent text-gray-900 dark:text-white outline-none placeholder:text-gray-400 dark:placeholder:text-gray-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                                    {language === 'bn' ? 'সুদের হার (%)' : 'Interest Rate (%)'}
                                </label>
                                <div className="flex items-center bg-gray-50 dark:bg-gray-900/60 rounded-2xl px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 focus-within:border-amber-500 dark:focus-within:border-amber-500 focus-within:bg-white dark:focus-within:bg-gray-900 focus-within:ring-2 focus-within:ring-amber-500/20 transition-all">
                                    <input
                                        type="number"
                                        step="0.1"
                                        inputMode="decimal"
                                        value={rdInterestRate}
                                        onChange={(e) => setRdInterestRate(e.target.value)}
                                        placeholder="সুদের হার লিখুন (%)"
                                        className="w-full text-base sm:text-lg font-bold bg-transparent text-gray-900 dark:text-white outline-none placeholder:text-gray-400 dark:placeholder:text-gray-500"
                                    />
                                    <span className="text-gray-400 font-bold text-sm ml-2 select-none">%</span>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                                    {language === 'bn' ? 'মেয়াদ (মোট মাস)' : 'Tenure (Total Months)'}
                                </label>
                                <div className="flex items-center bg-gray-50 dark:bg-gray-900/60 rounded-2xl px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 focus-within:border-amber-500 dark:focus-within:border-amber-500 focus-within:bg-white dark:focus-within:bg-gray-900 focus-within:ring-2 focus-within:ring-amber-500/20 transition-all">
                                    <input
                                        type="number"
                                        inputMode="decimal"
                                        value={rdTenureMonths}
                                        onChange={(e) => setRdTenureMonths(e.target.value)}
                                        placeholder="মেয়াদ লিখুন (মাস)"
                                        className="w-full text-base sm:text-lg font-bold bg-transparent text-gray-900 dark:text-white outline-none placeholder:text-gray-400 dark:placeholder:text-gray-500"
                                    />
                                    <span className="text-gray-400 font-bold text-xs ml-2 select-none">মাস</span>
                                </div>
                            </div>

                            <div className="pt-1">
                                {renderCalculateButton()}
                            </div>
                        </div>

                        {/* Premium Result Summary Card */}
                        <div className="bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] text-white rounded-3xl p-4 sm:p-5 border border-slate-700/80 shadow-xl space-y-2.5">
                            <div className="flex items-center justify-between pb-2 border-b border-slate-700/60">
                                <div>
                                    <span className="text-xs font-bold text-slate-400 block">
                                        {language === 'bn' ? 'মেয়াদান্তে মোট প্রাপ্তি (Maturity Value)' : 'Maturity Value'}
                                    </span>
                                    <span className="text-2xl sm:text-3xl font-black text-amber-400 tracking-tight">
                                        ৳{formatNumber(rdData.maturityAmount)}
                                    </span>
                                </div>
                                <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center">
                                    <PiggyBank size={20} />
                                </div>
                            </div>

                            <div className="space-y-2 text-xs sm:text-sm">
                                <div className="flex justify-between items-center text-slate-300">
                                    <span>{language === 'bn' ? 'মোট জমাকৃত আসল' : 'Total Investment'}</span>
                                    <span className="text-slate-100 font-bold">৳{formatNumber(rdData.totalDeposit)}</span>
                                </div>
                                <div className="flex justify-between items-center text-slate-300">
                                    <span>{language === 'bn' ? 'মোট অর্জিত মুনাফা/সুদ' : 'Total Interest Earned'}</span>
                                    <span className="text-emerald-400 font-bold">৳{formatNumber(rdData.interestEarned)}</span>
                                </div>
                            </div>

                            {rdData.hasCalculated && (
                                <div className="pt-2 border-t border-slate-700/60">
                                    {renderSaveReceiptButton(() => openSaveReceiptModal(
                                        'rd',
                                        language === 'bn' ? 'রিকারিং ডিপোজিট (RD) রসিদ' : 'RD Deposit Receipt',
                                        [
                                            { label: language === 'bn' ? 'মাসিক জমা' : 'Monthly Deposit', value: `৳${formatNumber(parseFloat(rdMonthlyDeposit) || 0)}` },
                                            { label: language === 'bn' ? 'সুদের হার' : 'Interest Rate', value: `${rdInterestRate}%` },
                                            { label: language === 'bn' ? 'মেয়াদ' : 'Tenure', value: `${rdTenureMonths} মাস` },
                                            { label: language === 'bn' ? 'মোট আসল জমা' : 'Total Deposit', value: `৳${formatNumber(rdData.totalDeposit)}` },
                                            { label: language === 'bn' ? 'মোট মুনাফা' : 'Interest Earned', value: `৳${formatNumber(rdData.interestEarned)}` }
                                        ],
                                        { label: language === 'bn' ? 'মেয়াদান্তে মোট প্রাপ্তি' : 'Maturity Value', value: `৳${formatNumber(rdData.maturityAmount)}` }
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Scoped Saved History Section */}
                        {renderScopedHistorySection('rd', 'RD ডিপোজিট')}
                    </motion.div>
                ) : selectedTool === 'fd' ? (
                    /* ============================================================ */
                    /* FULL-SCREEN FD CALCULATOR (FIXED DEPOSIT / FDR)              */
                    /* ============================================================ */
                    <motion.div
                        key="fd"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.15 }}
                        className="flex-1 flex flex-col justify-start w-full space-y-2.5 overflow-y-auto no-scrollbar relative px-1 pb-4"
                    >
                        {renderSubPageHeader(
                            t.fd,
                            <FdVaultIcon size={22} />,
                            handleClearFd,
                            'fd'
                        )}

                        <div className="bg-white dark:bg-gray-800/95 rounded-3xl p-4 sm:p-5 border border-gray-200/80 dark:border-gray-700/80 shadow-sm space-y-2.5">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                                    {language === 'bn' ? 'এককালীন জমার পরিমাণ (FDR ৳)' : 'Fixed Deposit Amount ($)'}
                                </label>
                                <div className="flex items-center bg-gray-50 dark:bg-gray-900/60 rounded-2xl px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 focus-within:border-pink-500 dark:focus-within:border-pink-500 focus-within:bg-white dark:focus-within:bg-gray-900 focus-within:ring-2 focus-within:ring-pink-500/20 transition-all">
                                    <span className="text-gray-400 font-bold text-sm mr-2 select-none">৳</span>
                                    <input
                                        type="number"
                                        inputMode="decimal"
                                        value={fdDepositAmount}
                                        onChange={(e) => setFdDepositAmount(e.target.value)}
                                        placeholder="টাকার পরিমাণ লিখুন"
                                        className="w-full text-base sm:text-lg font-bold bg-transparent text-gray-900 dark:text-white outline-none placeholder:text-gray-400 dark:placeholder:text-gray-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                                    {language === 'bn' ? 'সুদের হার (%)' : 'Interest Rate (%)'}
                                </label>
                                <div className="flex items-center bg-gray-50 dark:bg-gray-900/60 rounded-2xl px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 focus-within:border-pink-500 dark:focus-within:border-pink-500 focus-within:bg-white dark:focus-within:bg-gray-900 focus-within:ring-2 focus-within:ring-pink-500/20 transition-all">
                                    <input
                                        type="number"
                                        step="0.1"
                                        inputMode="decimal"
                                        value={fdInterestRate}
                                        onChange={(e) => setFdInterestRate(e.target.value)}
                                        placeholder="সুদের হার লিখুন (%)"
                                        className="w-full text-base sm:text-lg font-bold bg-transparent text-gray-900 dark:text-white outline-none placeholder:text-gray-400 dark:placeholder:text-gray-500"
                                    />
                                    <span className="text-gray-400 font-bold text-sm ml-2 select-none">%</span>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                                    {language === 'bn' ? 'মেয়াদ (বছর)' : 'Tenure (Years)'}
                                </label>
                                <div className="flex items-center bg-gray-50 dark:bg-gray-900/60 rounded-2xl px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 focus-within:border-pink-500 dark:focus-within:border-pink-500 focus-within:bg-white dark:focus-within:bg-gray-900 focus-within:ring-2 focus-within:ring-pink-500/20 transition-all">
                                    <input
                                        type="number"
                                        step="0.5"
                                        inputMode="decimal"
                                        value={fdTenureYears}
                                        onChange={(e) => setFdTenureYears(e.target.value)}
                                        placeholder="মেয়াদ লিখুন (বছর)"
                                        className="w-full text-base sm:text-lg font-bold bg-transparent text-gray-900 dark:text-white outline-none placeholder:text-gray-400 dark:placeholder:text-gray-500"
                                    />
                                    <span className="text-gray-400 font-bold text-xs ml-2 select-none">বছর</span>
                                </div>
                            </div>

                            <div className="pt-1">
                                {renderCalculateButton()}
                            </div>
                        </div>

                        {/* Premium Result Summary Card */}
                        <div className="bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] text-white rounded-3xl p-4 sm:p-5 border border-slate-700/80 shadow-xl space-y-2.5">
                            <div className="flex items-center justify-between pb-2 border-b border-slate-700/60">
                                <div>
                                    <span className="text-xs font-bold text-slate-400 block">
                                        {language === 'bn' ? 'মেয়াদান্তে মোট টাকা (Maturity Amount)' : 'Maturity Amount'}
                                    </span>
                                    <span className="text-2xl sm:text-3xl font-black text-pink-400 tracking-tight">
                                        ৳{formatNumber(fdData.maturityAmount)}
                                    </span>
                                </div>
                                <div className="w-10 h-10 rounded-2xl bg-pink-500/20 text-pink-400 border border-pink-500/30 flex items-center justify-center">
                                    <Wallet size={20} />
                                </div>
                            </div>

                            <div className="space-y-2 text-xs sm:text-sm">
                                <div className="flex justify-between items-center text-slate-300">
                                    <span>{language === 'bn' ? 'আসল বিনিয়োগ' : 'Principal Deposit'}</span>
                                    <span className="text-slate-100 font-bold">৳{formatNumber(fdData.totalDeposit)}</span>
                                </div>
                                <div className="flex justify-between items-center text-slate-300">
                                    <span>{language === 'bn' ? 'মোট অর্জিত সুদ' : 'Total Interest'}</span>
                                    <span className="text-emerald-400 font-bold">৳{formatNumber(fdData.interestEarned)}</span>
                                </div>
                            </div>

                            {fdData.hasCalculated && (
                                <div className="pt-2 border-t border-slate-700/60">
                                    {renderSaveReceiptButton(() => openSaveReceiptModal(
                                        'fd',
                                        language === 'bn' ? 'ফিক্সড ডিপোজিট (FDR) রসিদ' : 'Fixed Deposit Receipt',
                                        [
                                            { label: language === 'bn' ? 'আসল জমা' : 'Deposit Principal', value: `৳${formatNumber(fdData.totalDeposit)}` },
                                            { label: language === 'bn' ? 'সুদের হার' : 'Interest Rate', value: `${fdInterestRate}%` },
                                            { label: language === 'bn' ? 'মেয়াদ' : 'Tenure', value: `${fdTenureYears} বছর` },
                                            { label: language === 'bn' ? 'মোট সুদ' : 'Total Interest', value: `৳${formatNumber(fdData.interestEarned)}` }
                                        ],
                                        { label: language === 'bn' ? 'মেয়াদান্তে মোট প্রাপ্তি' : 'Maturity Value', value: `৳${formatNumber(fdData.maturityAmount)}` }
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Scoped Saved History Section */}
                        {renderScopedHistorySection('fd', 'FD / FDR')}
                    </motion.div>
                ) : selectedTool === 'compare_loan' ? (
                    /* ============================================================ */
                    /* FULL-SCREEN COMPARE LOAN CALCULATOR                          */
                    /* ============================================================ */
                    <motion.div
                        key="compare_loan"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.15 }}
                        className="flex-1 flex flex-col justify-start w-full space-y-2.5 overflow-y-auto no-scrollbar relative px-1 pb-4"
                    >
                        {renderSubPageHeader(
                            t.compareLoan,
                            <LoanCompareIcon size={22} />,
                            handleClearCompare,
                            'compare_loan'
                        )}

                        <div className="grid grid-cols-2 gap-2">
                            {/* Loan 1 Column */}
                            <div className="p-3.5 rounded-3xl bg-white dark:bg-gray-800/95 border border-blue-300 dark:border-blue-700 shadow-sm space-y-2">
                                <h4 className="font-black text-xs text-blue-600 dark:text-blue-400 uppercase tracking-wider text-center border-b border-gray-100 dark:border-gray-700 pb-1">
                                    {language === 'bn' ? '১ম লোন (Loan 1)' : 'Loan 1'}
                                </h4>
                                <div>
                                    <label className="text-[10px] font-bold text-gray-500">টাকা (৳)</label>
                                    <input
                                        type="number"
                                        value={cLoan1Amount}
                                        onChange={(e) => setCLoan1Amount(e.target.value)}
                                        placeholder="টাকা লিখুন"
                                        className="w-full text-sm font-bold bg-gray-50 dark:bg-gray-900/60 p-1.5 rounded-xl border border-gray-200 dark:border-gray-700 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-gray-500">সুদ %</label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        value={cLoan1Rate}
                                        onChange={(e) => setCLoan1Rate(e.target.value)}
                                        placeholder="সুদের হার (%)"
                                        className="w-full text-sm font-bold bg-gray-50 dark:bg-gray-900/60 p-1.5 rounded-xl border border-gray-200 dark:border-gray-700 outline-none text-blue-600"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-gray-500">মেয়াদ (বছর)</label>
                                    <input
                                        type="number"
                                        value={cLoan1Tenure}
                                        onChange={(e) => setCLoan1Tenure(e.target.value)}
                                        placeholder="বছর লিখুন"
                                        className="w-full text-sm font-bold bg-gray-50 dark:bg-gray-900/60 p-1.5 rounded-xl border border-gray-200 dark:border-gray-700 outline-none"
                                    />
                                </div>
                            </div>

                            {/* Loan 2 Column */}
                            <div className="p-3.5 rounded-3xl bg-white dark:bg-gray-800/95 border border-indigo-300 dark:border-indigo-700 shadow-sm space-y-2">
                                <h4 className="font-black text-xs text-indigo-600 dark:text-indigo-400 uppercase tracking-wider text-center border-b border-gray-100 dark:border-gray-700 pb-1">
                                    {language === 'bn' ? '২য় লোন (Loan 2)' : 'Loan 2'}
                                </h4>
                                <div>
                                    <label className="text-[10px] font-bold text-gray-500">টাকা (৳)</label>
                                    <input
                                        type="number"
                                        value={cLoan2Amount}
                                        onChange={(e) => setCLoan2Amount(e.target.value)}
                                        placeholder="টাকা লিখুন"
                                        className="w-full text-sm font-bold bg-gray-50 dark:bg-gray-900/60 p-1.5 rounded-xl border border-gray-200 dark:border-gray-700 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-gray-500">সুদ %</label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        value={cLoan2Rate}
                                        onChange={(e) => setCLoan2Rate(e.target.value)}
                                        placeholder="সুদের হার (%)"
                                        className="w-full text-sm font-bold bg-gray-50 dark:bg-gray-900/60 p-1.5 rounded-xl border border-gray-200 dark:border-gray-700 outline-none text-indigo-600"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-gray-500">মেয়াদ (বছর)</label>
                                    <input
                                        type="number"
                                        value={cLoan2Tenure}
                                        onChange={(e) => setCLoan2Tenure(e.target.value)}
                                        placeholder="বছর লিখুন"
                                        className="w-full text-sm font-bold bg-gray-50 dark:bg-gray-900/60 p-1.5 rounded-xl border border-gray-200 dark:border-gray-700 outline-none"
                                    />
                                </div>
                            </div>
                        </div>

                        {renderCalculateButton()}

                        {/* Comparison Results Card */}
                        {compareLoanData.loan1 && compareLoanData.loan2 && (
                            <div className="p-4 rounded-3xl bg-gradient-to-br from-slate-900 to-indigo-950 text-white shadow-xl space-y-3 border border-slate-700">
                                <div className="text-center pb-1 border-b border-slate-700/80">
                                    <span className="text-xs font-bold text-emerald-400">
                                        {compareLoanData.winner === 'loan1' 
                                            ? '🌟 ১ম লোনটি বেশি সাশ্রয়ী ও লাভজনক!' 
                                            : compareLoanData.winner === 'loan2' 
                                            ? '🌟 ২য় লোনটি বেশি সাশ্রয়ী ও লাভজনক!' 
                                            : 'উভয় লোনের খরচ সমান'}
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-2 text-center text-xs">
                                    <div className="p-2.5 rounded-2xl bg-slate-800/80">
                                        <p className="text-slate-400 font-bold mb-0.5">১ম লোন EMI</p>
                                        <p className="text-base font-black text-blue-400">৳{formatNumber(compareLoanData.loan1.emi)}</p>
                                        <p className="text-[10px] text-slate-400 mt-1">মোট সুদ: ৳{formatNumber(compareLoanData.loan1.totalInterest)}</p>
                                    </div>
                                    <div className="p-2.5 rounded-2xl bg-slate-800/80">
                                        <p className="text-slate-400 font-bold mb-0.5">২য় লোন EMI</p>
                                        <p className="text-base font-black text-indigo-400">৳{formatNumber(compareLoanData.loan2.emi)}</p>
                                        <p className="text-[10px] text-slate-400 mt-1">মোট সুদ: ৳{formatNumber(compareLoanData.loan2.totalInterest)}</p>
                                    </div>
                                </div>

                                <div className="flex justify-between items-center text-xs pt-1 px-1">
                                    <span className="text-slate-300 font-bold">মাসিক কিস্তির পার্থক্য:</span>
                                    <span className="font-black text-emerald-400 text-sm">৳{formatNumber(compareLoanData.diffEmi)}</span>
                                </div>
                                <div className="flex justify-between items-center text-xs px-1">
                                    <span className="text-slate-300 font-bold">মোট সুদের সাশ্রয়:</span>
                                    <span className="font-black text-amber-400 text-sm">৳{formatNumber(compareLoanData.diffInterest)}</span>
                                </div>

                                <div className="pt-2 border-t border-slate-700/60">
                                    {renderSaveReceiptButton(() => openSaveReceiptModal(
                                        'compare_loan',
                                        language === 'bn' ? 'লোন তুলনা হিসাব রসিদ' : 'Loan Comparison Receipt',
                                        [
                                            { label: language === 'bn' ? '১ম লোন কিস্তি' : 'Loan 1 EMI', value: `৳${formatNumber(compareLoanData.loan1.emi)}` },
                                            { label: language === 'bn' ? '২য় লোন কিস্তি' : 'Loan 2 EMI', value: `৳${formatNumber(compareLoanData.loan2.emi)}` },
                                            { label: language === 'bn' ? 'সুদের সাশ্রয়' : 'Interest Difference', value: `৳${formatNumber(compareLoanData.diffInterest)}` }
                                        ],
                                        { label: language === 'bn' ? 'সাশ্রয়ী অপশন' : 'Better Option', value: compareLoanData.winner === 'loan1' ? '১ম লোন' : '২য় লোন' }
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Scoped Saved History Section */}
                        {renderScopedHistorySection('compare_loan', 'লোন তুলনা')}
                    </motion.div>
                ) : selectedTool === 'interest_rate' ? (
                    /* ============================================================ */
                    /* FULL-SCREEN INTEREST RATE CALCULATOR                         */
                    /* ============================================================ */
                    <motion.div
                        key="interest_rate"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.15 }}
                        className="flex-1 flex flex-col justify-start w-full space-y-2.5 overflow-y-auto no-scrollbar relative px-1 pb-4"
                    >
                        {renderSubPageHeader(
                            t.interestRate,
                            <InterestRateIcon size={22} />,
                            handleClearInterestRate,
                            'interest_rate'
                        )}

                        <div className="bg-white dark:bg-gray-800/95 rounded-3xl p-4 sm:p-5 border border-gray-200/80 dark:border-gray-700/80 shadow-sm space-y-2.5">
                            <div className="grid grid-cols-2 gap-2 bg-gray-100 dark:bg-gray-900/60 p-1 rounded-2xl">
                                <button
                                    type="button"
                                    onClick={() => { triggerHaptics(); setIrType('simple'); }}
                                    className={`py-2 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                                        irType === 'simple' ? 'bg-purple-600 text-white shadow-xs' : 'text-gray-600 dark:text-gray-300'
                                    }`}
                                >
                                    {language === 'bn' ? 'সরল সুদ (Simple)' : 'Simple Interest'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => { triggerHaptics(); setIrType('compound'); }}
                                    className={`py-2 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                                        irType === 'compound' ? 'bg-purple-600 text-white shadow-xs' : 'text-gray-600 dark:text-gray-300'
                                    }`}
                                >
                                    {language === 'bn' ? 'চক্রবৃদ্ধি (Compound)' : 'Compound Interest'}
                                </button>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                                    {language === 'bn' ? 'আসল টাকা (Principal Amount ৳)' : 'Principal Amount ($)'}
                                </label>
                                <div className="flex items-center bg-gray-50 dark:bg-gray-900/60 rounded-2xl px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 focus-within:border-purple-500 dark:focus-within:border-purple-500 focus-within:bg-white dark:focus-within:bg-gray-900 focus-within:ring-2 focus-within:ring-purple-500/20 transition-all">
                                    <span className="text-gray-400 font-bold text-sm mr-2 select-none">৳</span>
                                    <input
                                        type="number"
                                        inputMode="decimal"
                                        value={irPrincipal}
                                        onChange={(e) => setIrPrincipal(e.target.value)}
                                        placeholder="আসল টাকার পরিমাণ লিখুন"
                                        className="w-full text-base sm:text-lg font-bold bg-transparent text-gray-900 dark:text-white outline-none placeholder:text-gray-400 dark:placeholder:text-gray-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                                    {language === 'bn' ? 'মোট প্রাপ্ত বা ফেরত টাকা (৳)' : 'Total Received ($)'}
                                </label>
                                <div className="flex items-center bg-gray-50 dark:bg-gray-900/60 rounded-2xl px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 focus-within:border-purple-500 dark:focus-within:border-purple-500 focus-within:bg-white dark:focus-within:bg-gray-900 focus-within:ring-2 focus-within:ring-purple-500/20 transition-all">
                                    <span className="text-gray-400 font-bold text-sm mr-2 select-none">৳</span>
                                    <input
                                        type="number"
                                        inputMode="decimal"
                                        value={irTotalReturn}
                                        onChange={(e) => setIrTotalReturn(e.target.value)}
                                        placeholder="মোট ফেরত টাকার পরিমাণ লিখুন"
                                        className="w-full text-base sm:text-lg font-bold bg-transparent text-gray-900 dark:text-white outline-none placeholder:text-gray-400 dark:placeholder:text-gray-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                                    {language === 'bn' ? 'সময়কাল (বছর)' : 'Tenure (Years)'}
                                </label>
                                <div className="flex items-center bg-gray-50 dark:bg-gray-900/60 rounded-2xl px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 focus-within:border-purple-500 dark:focus-within:border-purple-500 focus-within:bg-white dark:focus-within:bg-gray-900 focus-within:ring-2 focus-within:ring-purple-500/20 transition-all">
                                    <input
                                        type="number"
                                        step="0.5"
                                        inputMode="decimal"
                                        value={irTenureYears}
                                        onChange={(e) => setIrTenureYears(e.target.value)}
                                        placeholder="মেয়াদ লিখুন (বছর)"
                                        className="w-full text-base sm:text-lg font-bold bg-transparent text-gray-900 dark:text-white outline-none placeholder:text-gray-400 dark:placeholder:text-gray-500"
                                    />
                                    <span className="text-gray-400 font-bold text-xs ml-2 select-none">বছর</span>
                                </div>
                            </div>

                            <div className="pt-1">
                                {renderCalculateButton()}
                            </div>
                        </div>

                        {/* Premium Result Summary Card */}
                        <div className="bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] text-white rounded-3xl p-4 sm:p-5 border border-slate-700/80 shadow-xl space-y-2.5">
                            <div className="flex items-center justify-between pb-2 border-b border-slate-700/60">
                                <div>
                                    <span className="text-xs font-bold text-slate-400 block">
                                        {language === 'bn' ? 'বার্ষিক সুদের হার (Annual Rate)' : 'Annual Interest Rate'}
                                    </span>
                                    <span className="text-2xl sm:text-3xl font-black text-purple-400 tracking-tight">
                                        {formatNumber(interestRateData.annualRate)}%
                                    </span>
                                </div>
                                <div className="w-10 h-10 rounded-2xl bg-purple-500/20 text-purple-400 border border-purple-500/30 flex items-center justify-center">
                                    <LineChart size={20} />
                                </div>
                            </div>

                            <div className="space-y-2 text-xs sm:text-sm">
                                <div className="flex justify-between items-center text-slate-300">
                                    <span>{language === 'bn' ? 'মোট লাভ বা সুদ' : 'Total Profit'}</span>
                                    <span className="text-emerald-400 font-bold">৳{formatNumber(interestRateData.totalInterest)}</span>
                                </div>
                            </div>

                            {interestRateData.hasCalculated && (
                                <div className="pt-2 border-t border-slate-700/60">
                                    {renderSaveReceiptButton(() => openSaveReceiptModal(
                                        'interest_rate',
                                        language === 'bn' ? 'মুনাফার হার হিসাব রসিদ' : 'Interest Rate Receipt',
                                        [
                                            { label: language === 'bn' ? 'আসল টাকা' : 'Principal', value: `৳${formatNumber(parseFloat(irPrincipal) || 0)}` },
                                            { label: language === 'bn' ? 'মোট ফেরত' : 'Total Return', value: `৳${formatNumber(parseFloat(irTotalReturn) || 0)}` },
                                            { label: language === 'bn' ? 'মেয়াদ' : 'Tenure', value: `${irTenureYears} বছর` },
                                            { label: language === 'bn' ? 'মোট মুনাফা' : 'Total Profit', value: `৳${formatNumber(interestRateData.totalInterest)}` }
                                        ],
                                        { label: language === 'bn' ? 'নির্ধারিত সুদের হার' : 'Interest Rate', value: `${formatNumber(interestRateData.annualRate)}%` }
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Scoped Saved History Section */}
                        {renderScopedHistorySection('interest_rate', 'সুদের হার')}
                    </motion.div>
                ) : selectedTool === 'sip' ? (
                    /* ============================================================ */
                    /* FULL-SCREEN SIP / SAVINGS CALCULATOR                         */
                    /* ============================================================ */
                    <motion.div
                        key="sip"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.15 }}
                        className="flex-1 flex flex-col justify-start w-full space-y-2.5 overflow-y-auto no-scrollbar relative px-1 pb-4"
                    >
                        {renderSubPageHeader(
                            t.sip,
                            <SipGrowthIcon size={22} />,
                            handleClearSip,
                            'sip'
                        )}

                        <div className="bg-white dark:bg-gray-800/95 rounded-3xl p-4 sm:p-5 border border-gray-200/80 dark:border-gray-700/80 shadow-sm space-y-2.5">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                                    {language === 'bn' ? 'প্রতি মাসের সঞ্চয়/বিনিয়োগ (৳)' : 'Monthly Investment ($)'}
                                </label>
                                <div className="flex items-center bg-gray-50 dark:bg-gray-900/60 rounded-2xl px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 focus-within:border-emerald-500 dark:focus-within:border-emerald-500 focus-within:bg-white dark:focus-within:bg-gray-900 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all">
                                    <span className="text-gray-400 font-bold text-sm mr-2 select-none">৳</span>
                                    <input
                                        type="number"
                                        inputMode="decimal"
                                        value={sipMonthlyAmount}
                                        onChange={(e) => setSipMonthlyAmount(e.target.value)}
                                        placeholder="বিনিয়োগের পরিমাণ লিখুন"
                                        className="w-full text-base sm:text-lg font-bold bg-transparent text-gray-900 dark:text-white outline-none placeholder:text-gray-400 dark:placeholder:text-gray-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                                    {language === 'bn' ? 'প্রত্যাশিত বার্ষিক রিটার্ন (%)' : 'Expected Return Rate (%)'}
                                </label>
                                <div className="flex items-center bg-gray-50 dark:bg-gray-900/60 rounded-2xl px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 focus-within:border-emerald-500 dark:focus-within:border-emerald-500 focus-within:bg-white dark:focus-within:bg-gray-900 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all">
                                    <input
                                        type="number"
                                        step="0.1"
                                        inputMode="decimal"
                                        value={sipExpectedReturn}
                                        onChange={(e) => setSipExpectedReturn(e.target.value)}
                                        placeholder="রিটার্ন রেট লিখুন (%)"
                                        className="w-full text-base sm:text-lg font-bold bg-transparent text-gray-900 dark:text-white outline-none placeholder:text-gray-400 dark:placeholder:text-gray-500"
                                    />
                                    <span className="text-gray-400 font-bold text-sm ml-2 select-none">%</span>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                                    {language === 'bn' ? 'বিনিয়োগের সময়কাল (বছর)' : 'Time Period (Years)'}
                                </label>
                                <div className="flex items-center bg-gray-50 dark:bg-gray-900/60 rounded-2xl px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 focus-within:border-emerald-500 dark:focus-within:border-emerald-500 focus-within:bg-white dark:focus-within:bg-gray-900 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all">
                                    <input
                                        type="number"
                                        inputMode="decimal"
                                        value={sipTenureYears}
                                        onChange={(e) => setSipTenureYears(e.target.value)}
                                        placeholder="মেয়াদ লিখুন (বছর)"
                                        className="w-full text-base sm:text-lg font-bold bg-transparent text-gray-900 dark:text-white outline-none placeholder:text-gray-400 dark:placeholder:text-gray-500"
                                    />
                                    <span className="text-gray-400 font-bold text-xs ml-2 select-none">বছর</span>
                                </div>
                            </div>

                            <div className="pt-1">
                                {renderCalculateButton()}
                            </div>
                        </div>

                        {/* Premium Result Summary Card */}
                        <div className="bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] text-white rounded-3xl p-4 sm:p-5 border border-slate-700/80 shadow-xl space-y-2.5">
                            <div className="flex items-center justify-between pb-2 border-b border-slate-700/60">
                                <div>
                                    <span className="text-xs font-bold text-slate-400 block">
                                        {language === 'bn' ? 'ভবিষ্যতের মোট মূল্য (Future Value)' : 'Total Future Value'}
                                    </span>
                                    <span className="text-2xl sm:text-3xl font-black text-emerald-400 tracking-tight">
                                        ৳{formatNumber(sipData.futureValue)}
                                    </span>
                                </div>
                                <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
                                    <TrendingUp size={20} />
                                </div>
                            </div>

                            <div className="space-y-2 text-xs sm:text-sm">
                                <div className="flex justify-between items-center text-slate-300">
                                    <span>{language === 'bn' ? 'মোট বিনিয়োগকৃত আসল' : 'Invested Amount'}</span>
                                    <span className="text-slate-100 font-bold">৳{formatNumber(sipData.totalInvested)}</span>
                                </div>
                                <div className="flex justify-between items-center text-slate-300">
                                    <span>{language === 'bn' ? 'প্রত্যাশিত মোট মুনাফা' : 'Est. Wealth Gain'}</span>
                                    <span className="text-teal-300 font-bold">৳{formatNumber(sipData.estimatedReturns)}</span>
                                </div>
                            </div>

                            {sipData.hasCalculated && (
                                <div className="pt-2 border-t border-slate-700/60">
                                    {renderSaveReceiptButton(() => openSaveReceiptModal(
                                        'sip',
                                        language === 'bn' ? 'SIP সঞ্চয় পরিকল্পনা রসিদ' : 'SIP Savings Receipt',
                                        [
                                            { label: language === 'bn' ? 'মাসিক সঞ্চয়' : 'Monthly SIP', value: `৳${formatNumber(parseFloat(sipMonthlyAmount) || 0)}` },
                                            { label: language === 'bn' ? 'রিটার্ন রেট' : 'Return Rate', value: `${sipExpectedReturn}%` },
                                            { label: language === 'bn' ? 'মেয়াদ' : 'Tenure', value: `${sipTenureYears} বছর` },
                                            { label: language === 'bn' ? 'মোট বিনিয়োগ' : 'Total Investment', value: `৳${formatNumber(sipData.totalInvested)}` },
                                            { label: language === 'bn' ? 'মোট মুনাফা' : 'Estimated Gains', value: `৳${formatNumber(sipData.estimatedReturns)}` }
                                        ],
                                        { label: language === 'bn' ? 'ভবিষ্যতের মোট মূল্য' : 'Total Future Value', value: `৳${formatNumber(sipData.futureValue)}` }
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Scoped Saved History Section */}
                        {renderScopedHistorySection('sip', 'SIP সঞ্চয়')}
                    </motion.div>
                ) : selectedTool === 'currency' ? (
                    /* ============================================================ */
                    /* FULL-SCREEN CURRENCY CONVERTER                               */
                    /* ============================================================ */
                    <motion.div
                        key="currency"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.15 }}
                        className="flex-1 flex flex-col justify-start w-full space-y-2.5 overflow-y-auto no-scrollbar relative px-1 pb-4"
                    >
                        {renderSubPageHeader(
                            language === 'bn' ? 'মুদ্রা রূপান্তর (Currency Converter)' : 'Currency Converter',
                            <CurrencyConvertIcon size={22} />,
                            null,
                            'currency'
                        )}

                        <div className="bg-white dark:bg-gray-800/95 rounded-3xl p-4 sm:p-5 border border-gray-200/80 dark:border-gray-700/80 shadow-sm space-y-3">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                                    {language === 'bn' ? 'রূপান্তরযোগ্য পরিমাণ' : 'Amount to Convert'}
                                </label>
                                <div className="flex items-center bg-gray-50 dark:bg-gray-900/60 rounded-2xl px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 focus-within:border-fuchsia-500 dark:focus-within:border-fuchsia-500 focus-within:bg-white dark:focus-within:bg-gray-900 focus-within:ring-2 focus-within:ring-fuchsia-500/20 transition-all">
                                    <input
                                        type="number"
                                        inputMode="decimal"
                                        value={currencyAmount}
                                        onChange={(e) => setCurrencyAmount(e.target.value)}
                                        placeholder="পরিমাণ লিখুন"
                                        className="w-full text-xl sm:text-2xl font-black bg-transparent text-gray-900 dark:text-white outline-none"
                                    />
                                </div>
                            </div>

                            {/* Currency Selection Grid with Swap Button */}
                            <div className="relative grid grid-cols-2 gap-2.5 items-center">
                                <div className="p-3 rounded-2xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 space-y-1">
                                    <label className="text-[10px] font-bold text-gray-400 uppercase">From</label>
                                    <select
                                        value={fromCurrency}
                                        onChange={(e) => { triggerHaptics(); setFromCurrency(e.target.value); }}
                                        className="w-full font-black text-sm sm:text-base bg-transparent text-gray-900 dark:text-white outline-none cursor-pointer"
                                    >
                                        {CURRENCY_LIST.map((curr) => (
                                            <option key={curr.code} value={curr.code} className="text-gray-900 dark:bg-gray-800">
                                                {curr.flag} {curr.code} ({curr.symbol})
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <button
                                    onClick={handleSwapCurrency}
                                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-fuchsia-600 text-white shadow-md flex items-center justify-center cursor-pointer active:scale-90 transition-all z-10"
                                    title="অদলবদল করুন"
                                >
                                    <ArrowDownUp size={16} />
                                </button>

                                <div className="p-3 rounded-2xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 space-y-1 text-right">
                                    <label className="text-[10px] font-bold text-gray-400 uppercase">To</label>
                                    <select
                                        value={toCurrency}
                                        onChange={(e) => { triggerHaptics(); setToCurrency(e.target.value); }}
                                        className="w-full font-black text-sm sm:text-base bg-transparent text-gray-900 dark:text-white outline-none cursor-pointer text-right"
                                    >
                                        {CURRENCY_LIST.map((curr) => (
                                            <option key={curr.code} value={curr.code} className="text-gray-900 dark:bg-gray-800">
                                                {curr.flag} {curr.code} ({curr.symbol})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Converted Output Card */}
                        <div className="bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] text-white rounded-3xl p-4 sm:p-5 border border-slate-700/80 shadow-xl space-y-2.5">
                            <div className="flex justify-between items-center text-xs text-fuchsia-300 font-bold border-b border-slate-700/60 pb-2">
                                <span>১ {fromCurrency} = {currencyData.rate} {toCurrency}</span>
                                <span>{currencyData.toObj?.name}</span>
                            </div>
                            <div className="pt-1">
                                <span className="text-xs font-bold text-slate-400 block mb-0.5">
                                    {currencyAmount} {fromCurrency} =
                                </span>
                                <div className="text-2xl sm:text-3xl font-black text-fuchsia-400 tracking-tight">
                                    {currencyData.toObj?.symbol}{formatNumber(currencyData.convertedAmount)}
                                </div>
                            </div>

                            <div className="pt-2 border-t border-slate-700/60">
                                {renderSaveReceiptButton(() => openSaveReceiptModal(
                                    'currency',
                                    `${currencyAmount} ${fromCurrency} থেকে ${toCurrency}`,
                                    [
                                        { label: language === 'bn' ? 'মূল কারেন্সি' : 'From Currency', value: `${currencyAmount} ${fromCurrency}` },
                                        { label: language === 'bn' ? 'এক্সচেঞ্জ রেট' : 'Exchange Rate', value: `১ ${fromCurrency} = ${currencyData.rate} ${toCurrency}` }
                                    ],
                                    { label: language === 'bn' ? 'রূপান্তরিত মান' : 'Converted Total', value: `${currencyData.toObj?.symbol}${formatNumber(currencyData.convertedAmount)}` }
                                ))}
                            </div>
                        </div>

                        {/* Quick Presets */}
                        <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar">
                            {[50, 100, 500, 1000, 5000].map((amt) => (
                                <button
                                    key={amt}
                                    type="button"
                                    onClick={() => { triggerHaptics(); setCurrencyAmount(String(amt)); }}
                                    className="px-3 py-1.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-fuchsia-600 hover:text-white text-xs font-bold transition-all cursor-pointer shrink-0"
                                >
                                    {amt}
                                </button>
                            ))}
                        </div>

                        {/* Scoped Saved History Section */}
                        {renderScopedHistorySection('currency', 'মুদ্রা রূপান্তর')}
                    </motion.div>
                ) : selectedTool === 'discount' ? (
                    /* ============================================================ */
                    /* FULL-SCREEN DISCOUNT CALCULATOR                              */
                    /* ============================================================ */
                    <motion.div
                        key="discount"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.15 }}
                        className="flex-1 flex flex-col justify-start w-full space-y-2.5 overflow-y-auto no-scrollbar relative px-1 pb-4"
                    >
                        {renderSubPageHeader(
                            t.discount,
                            <DiscountTagIcon size={22} />,
                            handleClearDiscount,
                            'discount'
                        )}

                        <div className="bg-white dark:bg-gray-800/95 rounded-3xl p-4 sm:p-5 border border-gray-200/80 dark:border-gray-700/80 shadow-sm space-y-2.5">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                                    {language === 'bn' ? 'মূল দাম (৳)' : 'Original Price ($)'}
                                </label>
                                <div className="flex items-center bg-gray-50 dark:bg-gray-900/60 rounded-2xl px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 focus-within:border-teal-500 dark:focus-within:border-teal-500 focus-within:bg-white dark:focus-within:bg-gray-900 focus-within:ring-2 focus-within:ring-teal-500/20 transition-all">
                                    <span className="text-gray-400 font-bold text-sm mr-2 select-none">৳</span>
                                    <input
                                        type="number"
                                        inputMode="decimal"
                                        value={originalPrice}
                                        onChange={(e) => setOriginalPrice(e.target.value)}
                                        placeholder="মূল দাম লিখুন"
                                        className="w-full text-base sm:text-lg font-bold bg-transparent text-gray-900 dark:text-white outline-none placeholder:text-gray-400 dark:placeholder:text-gray-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                                    {language === 'bn' ? 'ডিসকাউন্ট (%)' : 'Discount (%)'}
                                </label>
                                <div className="flex items-center bg-gray-50 dark:bg-gray-900/60 rounded-2xl px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 focus-within:border-teal-500 dark:focus-within:border-teal-500 focus-within:bg-white dark:focus-within:bg-gray-900 focus-within:ring-2 focus-within:ring-teal-500/20 transition-all">
                                    <input
                                        type="number"
                                        inputMode="decimal"
                                        value={discountPercent}
                                        onChange={(e) => setDiscountPercent(e.target.value)}
                                        placeholder="ডিসকাউন্ট লিখুন (%)"
                                        className="w-full text-base sm:text-lg font-bold bg-transparent text-gray-900 dark:text-white outline-none placeholder:text-gray-400 dark:placeholder:text-gray-500"
                                    />
                                    <span className="text-gray-400 font-bold text-sm ml-2 select-none">%</span>
                                </div>
                                <div className="flex items-center space-x-1.5 pt-2 overflow-x-auto no-scrollbar">
                                    {[5, 10, 15, 20, 25, 50].map((pct) => (
                                        <button
                                            key={pct}
                                            type="button"
                                            onClick={() => { triggerHaptics(); setDiscountPercent(String(pct)); }}
                                            className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                                                discountPercent === String(pct)
                                                    ? 'bg-teal-600 text-white shadow-xs'
                                                    : 'bg-gray-100 dark:bg-gray-700 hover:bg-teal-500 hover:text-white text-gray-700 dark:text-gray-300'
                                            }`}
                                        >
                                            {pct}%
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="pt-1">
                                {renderCalculateButton()}
                            </div>
                        </div>

                        {/* Premium Result Summary Card */}
                        <div className="bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] text-white rounded-3xl p-4 sm:p-5 border border-slate-700/80 shadow-xl space-y-2.5">
                            <div className="flex items-center justify-between pb-2 border-b border-slate-700/60">
                                <div>
                                    <span className="text-xs font-bold text-slate-400 block">
                                        {language === 'bn' ? 'ফাইনাল দাম (Final Price)' : 'Final Price'}
                                    </span>
                                    <span className="text-2xl sm:text-3xl font-black text-teal-400 tracking-tight">
                                        ৳{formatNumber(discountData.final)}
                                    </span>
                                </div>
                                <div className="w-10 h-10 rounded-2xl bg-teal-500/20 text-teal-400 border border-teal-500/30 flex items-center justify-center">
                                    <Tags size={20} />
                                </div>
                            </div>

                            <div className="space-y-2 text-xs sm:text-sm">
                                <div className="flex justify-between items-center text-slate-300">
                                    <span>{language === 'bn' ? 'আসল দাম' : 'Original Price'}</span>
                                    <span className="text-slate-100 font-bold">৳{formatNumber(originalPrice || 0)}</span>
                                </div>
                                <div className="flex justify-between items-center text-slate-300">
                                    <span>{language === 'bn' ? 'মোট সাশ্রয় হবে' : 'You Save'}</span>
                                    <span className="text-emerald-400 font-bold">৳{formatNumber(discountData.savings)}</span>
                                </div>
                            </div>

                            <div className="pt-2 border-t border-slate-700/60">
                                {renderSaveReceiptButton(() => openSaveReceiptModal(
                                    'discount',
                                    language === 'bn' ? 'ডিসকাউন্ট রসিদ' : 'Discount Receipt',
                                    [
                                        { label: language === 'bn' ? 'মূল দাম' : 'Original Price', value: `৳${formatNumber(originalPrice || 0)}` },
                                        { label: language === 'bn' ? 'ডিসকাউন্ট' : 'Discount Rate', value: `${discountPercent}%` },
                                        { label: language === 'bn' ? 'সাশ্রয়' : 'Savings', value: `৳${formatNumber(discountData.savings)}` }
                                    ],
                                    { label: language === 'bn' ? 'ফাইনাল দাম' : 'Final Price', value: `৳${formatNumber(discountData.final)}` }
                                ))}
                            </div>
                        </div>

                        {/* Scoped Saved History Section */}
                        {renderScopedHistorySection('discount', 'ডিসকাউন্ট')}
                    </motion.div>
                ) : (
                    /* ============================================================ */
                    /* FULL-SCREEN STANDARD CALCULATOR                              */
                    /* ============================================================ */
                    <motion.div
                        key="general"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1, transitionEnd: { transform: 'none' } }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="w-full flex-1 flex flex-col justify-between pb-0 pt-0 px-1"
                    >
                        {renderSubPageHeader(
                            t.general,
                            <StandardCalcIcon size={22} />,
                            <button
                                type="button"
                                onClick={() => { triggerHaptics(); setShowHistory(true); }}
                                style={{ touchAction: 'manipulation' }}
                                className="p-1.5 px-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl transition-transform duration-75 active:scale-95 cursor-pointer flex items-center space-x-1 text-xs font-bold"
                            >
                                <History size={15} className="text-emerald-500" />
                                <span>{language === 'bn' ? 'হিস্ট্রি' : 'History'}</span>
                            </button>
                        )}

                        {/* Large Result Display Card (Pure White Modern Themed) */}
                        <div className="w-full flex-1 px-5 py-4 sm:px-6 sm:py-5 rounded-3xl bg-white text-slate-900 border border-slate-200 shadow-md shadow-slate-200/50 flex flex-col justify-between items-end mb-2.5 relative min-h-[145px] overflow-hidden">
                            <div className="w-full flex-1 flex flex-col justify-end items-end overflow-y-auto no-scrollbar pb-1">
                                <span className="text-base sm:text-lg md:text-xl font-bold text-slate-500 tracking-wide break-all text-right leading-snug">
                                    {result !== null 
                                        ? equation 
                                        : (display.match(/[\+\-\×\÷]/) ? display : (equation || ''))
                                    }
                                </span>
                            </div>

                            <div className="w-full items-baseline justify-end overflow-x-auto no-scrollbar pt-1 flex">
                                {(() => {
                                    const bottomVal = result !== null 
                                        ? result 
                                        : (livePreview ? `= ${livePreview}` : (display.match(/[\+\-\×\÷]/) ? (livePreview || '') : display));
                                    const displayResult = bottomVal || display;
                                    return (
                                        <span className={`${getDynamicResultFontSize(displayResult)} font-black text-slate-900 tracking-tight leading-none whitespace-nowrap drop-shadow-xs`}>
                                            {displayResult}
                                        </span>
                                    );
                                })()}
                            </div>
                        </div>

                        {/* Keypad Container */}
                        <div className="w-full flex flex-col space-y-2 sm:space-y-2.5 shrink-0">
                            <div className="grid grid-cols-2 gap-2 sm:gap-2.5 w-full">
                                <button
                                    type="button"
                                    onClick={() => { triggerHaptics(); setShowHistory(true); }}
                                    style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}
                                    className="h-14 sm:h-16.5 md:h-18 rounded-2xl bg-[#1e293b] hover:bg-[#334155] text-slate-100 border border-slate-700/80 text-sm sm:text-base font-bold transition-transform duration-75 active:scale-[0.95] shadow-xs cursor-pointer flex items-center justify-center space-x-2"
                                >
                                    <History size={19} className="text-emerald-400" />
                                    <span>{language === 'bn' ? 'হিসাব হিস্ট্রি' : 'History'}</span>
                                </button>

                                <button
                                    type="button"
                                    onPointerDown={(e) => { e.preventDefault(); triggerHaptics(); clear(); }}
                                    style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}
                                    className="h-14 sm:h-16.5 md:h-18 rounded-2xl bg-rose-950/40 hover:bg-rose-900/60 text-rose-500 border border-rose-800/80 text-2xl sm:text-3xl font-black transition-transform duration-75 active:scale-[0.95] shadow-xs cursor-pointer flex items-center justify-center"
                                    title="মুছে ফেলুন (C)"
                                >
                                    <span>C</span>
                                </button>
                            </div>

                            <div className="grid grid-cols-4 gap-2 sm:gap-2.5 w-full">
                                <button type="button" onPointerDown={(e) => { e.preventDefault(); triggerHaptics(); backspace(); }} style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }} className="w-full h-14 sm:h-16.5 md:h-18 rounded-2xl flex items-center justify-center text-rose-400 font-bold text-base sm:text-lg transition-transform duration-75 active:scale-[0.94] bg-[#334155] hover:bg-[#475569] shadow-xs border border-slate-600/50 cursor-pointer">
                                    DEL
                                </button>
                                <button type="button" onPointerDown={(e) => { e.preventDefault(); triggerHaptics(); handlePercent(); }} style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }} className="w-full h-14 sm:h-16.5 md:h-18 rounded-2xl flex items-center justify-center text-slate-100 font-bold text-xl sm:text-2xl transition-transform duration-75 active:scale-[0.94] bg-[#334155] hover:bg-[#475569] shadow-xs border border-slate-600/50 cursor-pointer">
                                    %
                                </button>
                                <button type="button" onPointerDown={(e) => { e.preventDefault(); handleToggleSign(); }} style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }} className="w-full h-14 sm:h-16.5 md:h-18 rounded-2xl flex items-center justify-center text-slate-100 font-bold text-lg sm:text-xl transition-transform duration-75 active:scale-[0.94] bg-[#334155] hover:bg-[#475569] shadow-xs border border-slate-600/50 cursor-pointer">
                                    +/-
                                </button>
                                <button type="button" onPointerDown={(e) => { e.preventDefault(); triggerHaptics(); handleOperator('/'); }} style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }} className="w-full h-14 sm:h-16.5 md:h-18 rounded-2xl flex items-center justify-center text-white font-black text-2xl sm:text-3xl transition-transform duration-75 active:scale-[0.94] bg-blue-600 hover:bg-blue-500 shadow-md shadow-blue-600/30 cursor-pointer">
                                    ÷
                                </button>

                                <button type="button" onPointerDown={(e) => { e.preventDefault(); triggerHaptics(); handleNumber(7); }} style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }} className="w-full h-14 sm:h-16.5 md:h-18 rounded-2xl flex items-center justify-center text-white font-bold text-2xl sm:text-3xl transition-transform duration-75 active:scale-[0.94] bg-[#1e293b] hover:bg-[#2d3d56] shadow-xs border border-slate-700/60 cursor-pointer">
                                    7
                                </button>
                                <button type="button" onPointerDown={(e) => { e.preventDefault(); triggerHaptics(); handleNumber(8); }} style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }} className="w-full h-14 sm:h-16.5 md:h-18 rounded-2xl flex items-center justify-center text-white font-bold text-2xl sm:text-3xl transition-transform duration-75 active:scale-[0.94] bg-[#1e293b] hover:bg-[#2d3d56] shadow-xs border border-slate-700/60 cursor-pointer">
                                    8
                                </button>
                                <button type="button" onPointerDown={(e) => { e.preventDefault(); triggerHaptics(); handleNumber(9); }} style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }} className="w-full h-14 sm:h-16.5 md:h-18 rounded-2xl flex items-center justify-center text-white font-bold text-2xl sm:text-3xl transition-transform duration-75 active:scale-[0.94] bg-[#1e293b] hover:bg-[#2d3d56] shadow-xs border border-slate-700/60 cursor-pointer">
                                    9
                                </button>
                                <button type="button" onPointerDown={(e) => { e.preventDefault(); triggerHaptics(); handleOperator('*'); }} style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }} className="w-full h-14 sm:h-16.5 md:h-18 rounded-2xl flex items-center justify-center text-white font-black text-2xl sm:text-3xl transition-transform duration-75 active:scale-[0.94] bg-blue-600 hover:bg-blue-500 shadow-md shadow-blue-600/30 cursor-pointer">
                                    ×
                                </button>

                                <button type="button" onPointerDown={(e) => { e.preventDefault(); triggerHaptics(); handleNumber(4); }} style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }} className="w-full h-14 sm:h-16.5 md:h-18 rounded-2xl flex items-center justify-center text-white font-bold text-2xl sm:text-3xl transition-transform duration-75 active:scale-[0.94] bg-[#1e293b] hover:bg-[#2d3d56] shadow-xs border border-slate-700/60 cursor-pointer">
                                    4
                                </button>
                                <button type="button" onPointerDown={(e) => { e.preventDefault(); triggerHaptics(); handleNumber(5); }} style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }} className="w-full h-14 sm:h-16.5 md:h-18 rounded-2xl flex items-center justify-center text-white font-bold text-2xl sm:text-3xl transition-transform duration-75 active:scale-[0.94] bg-[#1e293b] hover:bg-[#2d3d56] shadow-xs border border-slate-700/60 cursor-pointer">
                                    5
                                </button>
                                <button type="button" onPointerDown={(e) => { e.preventDefault(); triggerHaptics(); handleNumber(6); }} style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }} className="w-full h-14 sm:h-16.5 md:h-18 rounded-2xl flex items-center justify-center text-white font-bold text-2xl sm:text-3xl transition-transform duration-75 active:scale-[0.94] bg-[#1e293b] hover:bg-[#2d3d56] shadow-xs border border-slate-700/60 cursor-pointer">
                                    6
                                </button>
                                <button type="button" onPointerDown={(e) => { e.preventDefault(); triggerHaptics(); handleOperator('-'); }} style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }} className="w-full h-14 sm:h-16.5 md:h-18 rounded-2xl flex items-center justify-center text-white font-black text-2xl sm:text-3xl transition-transform duration-75 active:scale-[0.94] bg-blue-600 hover:bg-blue-500 shadow-md shadow-blue-600/30 cursor-pointer">
                                    -
                                </button>

                                <button type="button" onPointerDown={(e) => { e.preventDefault(); triggerHaptics(); handleNumber(1); }} style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }} className="w-full h-14 sm:h-16.5 md:h-18 rounded-2xl flex items-center justify-center text-white font-bold text-2xl sm:text-3xl transition-transform duration-75 active:scale-[0.94] bg-[#1e293b] hover:bg-[#2d3d56] shadow-xs border border-slate-700/60 cursor-pointer">
                                    1
                                </button>
                                <button type="button" onPointerDown={(e) => { e.preventDefault(); triggerHaptics(); handleNumber(2); }} style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }} className="w-full h-14 sm:h-16.5 md:h-18 rounded-2xl flex items-center justify-center text-white font-bold text-2xl sm:text-3xl transition-transform duration-75 active:scale-[0.94] bg-[#1e293b] hover:bg-[#2d3d56] shadow-xs border border-slate-700/60 cursor-pointer">
                                    2
                                </button>
                                <button type="button" onPointerDown={(e) => { e.preventDefault(); triggerHaptics(); handleNumber(3); }} style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }} className="w-full h-14 sm:h-16.5 md:h-18 rounded-2xl flex items-center justify-center text-white font-bold text-2xl sm:text-3xl transition-transform duration-75 active:scale-[0.94] bg-[#1e293b] hover:bg-[#2d3d56] shadow-xs border border-slate-700/60 cursor-pointer">
                                    3
                                </button>
                                <button type="button" onPointerDown={(e) => { e.preventDefault(); triggerHaptics(); handleOperator('+'); }} style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }} className="w-full h-14 sm:h-16.5 md:h-18 rounded-2xl flex items-center justify-center text-white font-black text-2xl sm:text-3xl transition-transform duration-75 active:scale-[0.94] bg-blue-600 hover:bg-blue-500 shadow-md shadow-blue-600/30 cursor-pointer">
                                    +
                                </button>

                                <button type="button" onPointerDown={(e) => { e.preventDefault(); triggerHaptics(); handleNumber(0); }} style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }} className="w-full h-14 sm:h-16.5 md:h-18 rounded-2xl flex items-center justify-center text-white font-bold text-2xl sm:text-3xl transition-transform duration-75 active:scale-[0.94] bg-[#1e293b] hover:bg-[#2d3d56] shadow-xs border border-slate-700/60 cursor-pointer">
                                    0
                                </button>
                                <button type="button" onPointerDown={(e) => { e.preventDefault(); triggerHaptics(); handleNumber('.'); }} style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }} className="w-full h-14 sm:h-16.5 md:h-18 rounded-2xl flex items-center justify-center text-white font-bold text-2xl sm:text-3xl transition-transform duration-75 active:scale-[0.94] bg-[#1e293b] hover:bg-[#2d3d56] shadow-xs border border-slate-700/60 cursor-pointer">
                                    .
                                </button>
                                <button type="button" onPointerDown={(e) => { e.preventDefault(); triggerHaptics(); calculate(); }} style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }} className="w-full h-14 sm:h-16.5 md:h-18 col-span-2 rounded-2xl flex items-center justify-center text-white font-black text-3xl sm:text-4xl transition-transform duration-75 active:scale-[0.94] bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-600/35 cursor-pointer">
                                    =
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ============================================================ */}
            {/* SAVE RECEIPT MODAL (React Portal -> document.body)           */}
            {/* ============================================================ */}
            {typeof document !== 'undefined' && createPortal(
                <AnimatePresence>
                    {receiptModalOpen && pendingReceipt && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            onClick={() => setReceiptModalOpen(false)}
                            style={{ fontFamily: RECEIPT_BN_FONT }}
                            className="calendar-page-font fixed inset-0 w-screen h-screen h-[100dvh] bg-black/60 backdrop-blur-xs z-[10000] flex items-center justify-center p-4"
                        >
                            <motion.div
                                initial={{ scale: 0.92, y: 16, opacity: 0 }}
                                animate={{ scale: 1, y: 0, opacity: 1 }}
                                exit={{ scale: 0.92, y: 12, opacity: 0 }}
                                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                                onClick={(e) => e.stopPropagation()}
                                className="w-full max-w-sm bg-white dark:bg-gray-900 rounded-3xl p-5 shadow-2xl border border-gray-200 dark:border-gray-800 space-y-4"
                            >
                            <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-gray-800">
                                <div className="flex items-center space-x-2">
                                    <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-600 flex items-center justify-center">
                                        <Bookmark size={18} />
                                    </div>
                                    <h3 className="text-base font-black text-gray-900 dark:text-white">
                                        {language === 'bn' ? 'রসিদ হিসেবে সংরক্ষণ' : 'Save as Receipt'}
                                    </h3>
                                </div>
                                <button
                                    onClick={() => setReceiptModalOpen(false)}
                                    className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-white rounded-xl"
                                >
                                    <CloseIcon size={18} />
                                </button>
                            </div>

                            {/* Title input field */}
                            <div>
                                <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 mb-1.5">
                                    {language === 'bn' ? 'রসিদের শিরোনাম বা নাম লিখুন:' : 'Receipt Title / Name:'}
                                </label>
                                <input
                                    type="text"
                                    value={receiptTitle}
                                    onChange={(e) => setReceiptTitle(e.target.value)}
                                    placeholder={language === 'bn' ? 'যেমন: বাড়ি তৈরির লোন / মাসিক সঞ্চয়' : 'e.g. Home Loan / Monthly Savings'}
                                    className="w-full p-3 rounded-2xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white text-sm font-bold outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                                    autoFocus
                                />
                            </div>

                            {/* Mini Preview Box */}
                            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-gray-800/60 border border-slate-200/80 dark:border-gray-700/80 space-y-1.5 text-xs">
                                <div className="flex justify-between items-center text-gray-500 dark:text-gray-400 font-bold border-b border-gray-200 dark:border-gray-700 pb-1">
                                    <span>{pendingReceipt.calculatorName}</span>
                                    <span>{pendingReceipt.date}</span>
                                </div>
                                <div className="flex justify-between items-center pt-0.5">
                                    <span className="font-bold text-gray-700 dark:text-gray-300">{pendingReceipt.highlight?.label}:</span>
                                    <span className="font-black text-sm text-purple-600 dark:text-purple-400">{pendingReceipt.highlight?.value}</span>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex space-x-2 pt-1">
                                <button
                                    type="button"
                                    onClick={() => setReceiptModalOpen(false)}
                                    className="flex-1 py-3 rounded-2xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-bold text-xs active:scale-95 cursor-pointer"
                                >
                                    {language === 'bn' ? 'বাতিল' : 'Cancel'}
                                </button>
                                <button
                                    type="button"
                                    onClick={handleConfirmSaveReceipt}
                                    className="flex-1 py-3 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-black text-xs shadow-md shadow-purple-600/30 active:scale-95 cursor-pointer flex items-center justify-center space-x-1"
                                >
                                    <Check size={16} />
                                    <span>{language === 'bn' ? 'সংরক্ষণ করুন' : 'Save'}</span>
                                </button>
                            </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>,
                document.body
            )}

            {/* ============================================================ */}
            {/* FULL-SCREEN SAVED RECEIPTS LIST MODAL (React Portal)         */}
            {/* ============================================================ */}
            {typeof document !== 'undefined' && createPortal(
                <AnimatePresence>
                    {showReceiptHistory && (
                        <motion.div
                            initial={{ opacity: 0, x: 24 }}
                            animate={{ opacity: 1, x: 0, transitionEnd: { transform: 'none' } }}
                            exit={{ opacity: 0, x: 24 }}
                            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                            style={{
                                fontFamily: RECEIPT_BN_FONT,
                                paddingTop: 'env(safe-area-inset-top, 0px)',
                            }}
                            className="calendar-page-font fixed inset-0 w-screen h-screen h-[100dvh] bg-slate-50 dark:bg-gray-950 z-[9999] flex flex-col select-none"
                        >
                        {/* Topbar Header */}
                        <div className="flex items-center justify-between px-3.5 py-3 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 shadow-xs shrink-0">
                            <div className="flex items-center space-x-2 min-w-0">
                                <button
                                    type="button"
                                    onClick={() => { triggerHaptics(); setShowReceiptHistory(false); }}
                                    style={{ touchAction: 'manipulation', transition: 'transform 75ms ease-out' }}
                                    className="p-2 -ml-1 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl cursor-pointer active:scale-95 shrink-0"
                                    title="ফিরে যান"
                                >
                                    <ArrowLeft size={22} />
                                </button>
                                <div className="flex items-center space-x-2 min-w-0">
                                    <ReceiptActionIcon size={22} />
                                    <h2 className="text-lg font-black text-gray-900 dark:text-white leading-[1.45] truncate overflow-visible">
                                        {language === 'bn' ? 'সংরক্ষিত রসিদ তালিকা' : 'Saved Receipts'}
                                    </h2>
                                </div>
                            </div>

                            <div className="flex items-center space-x-1.5 shrink-0">
                                {savedReceipts.length > 0 && (
                                    <button
                                        type="button"
                                        onClick={promptClearAll}
                                        style={{ touchAction: 'manipulation', transition: 'transform 75ms ease-out' }}
                                        className="px-3 py-1.5 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/60 rounded-xl inline-flex items-center space-x-1 text-xs font-bold cursor-pointer active:scale-95 leading-[1.45] overflow-visible"
                                    >
                                        <Trash2 size={14} />
                                        <span>{language === 'bn' ? 'সব মুছুন' : 'Clear All'}</span>
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={() => { triggerHaptics(); setShowReceiptHistory(false); }}
                                    style={{ touchAction: 'manipulation', transition: 'transform 75ms ease-out' }}
                                    className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-white rounded-xl cursor-pointer active:scale-95"
                                >
                                    <CloseIcon size={20} />
                                </button>
                            </div>
                        </div>

                        {/* Filter Bar */}
                        {savedReceipts.length > 0 && (
                            <div
                                style={{ WebkitOverflowScrolling: 'touch', touchAction: 'pan-x' }}
                                className="flex items-center space-x-1.5 px-3 py-2 bg-white/80 dark:bg-gray-900/80 border-b border-gray-200 dark:border-gray-800 overflow-x-auto no-scrollbar shrink-0"
                            >
                                <button
                                    type="button"
                                    onClick={() => { triggerHaptics(); setReceiptFilter('all'); }}
                                    style={{ touchAction: 'manipulation', transition: 'transform 75ms ease-out' }}
                                    className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer shrink-0 active:scale-95 leading-[1.45] overflow-visible ${
                                        receiptFilter === 'all'
                                            ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-xs'
                                            : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
                                    }`}
                                >
                                    {language === 'bn' ? 'সবগুলো' : 'All'} ({formatNumber(savedReceipts.length)})
                                </button>
                                {['emi', 'gst', 'rd', 'fd', 'sip', 'discount', 'interest_rate'].map((type) => {
                                    const count = savedReceipts.filter(r => r.calculatorType === type).length;
                                    if (count === 0) return null;
                                    return (
                                        <button
                                            key={type}
                                            type="button"
                                            onClick={() => { triggerHaptics(); setReceiptFilter(type); }}
                                            style={{ touchAction: 'manipulation', transition: 'transform 75ms ease-out' }}
                                            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer shrink-0 active:scale-95 leading-[1.45] overflow-visible ${
                                                receiptFilter === type
                                                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-xs'
                                                    : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
                                            }`}
                                        >
                                            {getCalculatorBadgeName(type)} ({formatNumber(count)})
                                        </button>
                                    );
                                })}
                            </div>
                        )}

                        {/* Receipts List (60fps overscroll-contain + content-visibility: auto cards) */}
                        <div
                            style={{
                                WebkitOverflowScrolling: 'touch',
                                paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 24px)',
                            }}
                            className="flex-1 overflow-y-auto overscroll-contain px-3.5 py-3 space-y-3 no-scrollbar"
                        >
                            {filteredReceipts.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-24 text-center">
                                    <div className="p-4 rounded-3xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-800/50 mb-3">
                                        <ReceiptActionIcon size={40} />
                                    </div>
                                    <p className="text-gray-700 dark:text-gray-200 font-bold text-base leading-[1.5]">
                                        {language === 'bn' ? 'কোনো সংরক্ষিত রসিদ নেই' : 'No saved receipts found'}
                                    </p>
                                    <p className="text-gray-500 dark:text-gray-400 text-xs mt-1 max-w-xs leading-[1.6]">
                                        {language === 'bn' 
                                            ? 'যেকোনো ক্যালকুলেটরে হিসাব করার পর "রসিদ সংরক্ষণ করুন" বাটনে ট্যাপ করে এখানে সেভ করে রাখতে পারেন।' 
                                            : 'Save your calculations by clicking "Save as Receipt" on any calculator result.'}
                                    </p>
                                </div>
                            ) : (
                                filteredReceipts.map((receipt) => (
                                    <ReceiptHistoryCard
                                        key={receipt.id}
                                        receipt={receipt}
                                        isExpanded={expandedReceiptId === receipt.id}
                                        language={language}
                                        onToggle={handleToggleExpandReceipt}
                                        onDelete={promptDeleteSingle}
                                        onGoToCalculator={handleGoToCalculatorFromReceipt}
                                    />
                                ))
                            )}
                        </div>
                        </motion.div>
                    )}
                </AnimatePresence>,
                document.body
            )}

            {/* Full-Screen General Calculation History Modal (React Portal) */}
            {typeof document !== 'undefined' && createPortal(
                <AnimatePresence>
                    {showHistory && (
                        <motion.div
                            initial={{ opacity: 0, x: 24 }}
                            animate={{ opacity: 1, x: 0, transitionEnd: { transform: 'none' } }}
                            exit={{ opacity: 0, x: 24 }}
                            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                            style={{
                                fontFamily: RECEIPT_BN_FONT,
                                paddingTop: 'env(safe-area-inset-top, 0px)',
                            }}
                            className="calendar-page-font fixed inset-0 w-screen h-screen h-[100dvh] bg-slate-50 dark:bg-gray-950 z-[9999] flex flex-col select-none"
                        >
                        <div className="flex items-center justify-between px-3.5 py-3 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 shadow-xs safe-top">
                            <div className="flex items-center space-x-2">
                                <button
                                    onClick={() => { triggerHaptics(); setShowHistory(false); }}
                                    className="p-2 -ml-1 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all cursor-pointer active:scale-95"
                                    title="ফিরে যান"
                                >
                                    <ArrowLeft size={22} />
                                </button>
                                <div className="flex items-center space-x-2">
                                    <History className="text-emerald-600 dark:text-emerald-400" size={20} />
                                    <h2 className="text-lg font-black text-gray-900 dark:text-white">{language === 'bn' ? 'হিসাব হিস্ট্রি' : 'Calculation History'}</h2>
                                </div>
                            </div>

                            <div className="flex items-center space-x-2">
                                {history.length > 0 && (
                                    <button
                                        onClick={promptClearGeneralHistory}
                                        className="px-3 py-1.5 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/60 rounded-xl transition-all flex items-center space-x-1.5 text-xs font-black cursor-pointer active:scale-95"
                                    >
                                        <Trash2 size={15} />
                                        <span>{language === 'bn' ? 'সব মুছুন' : 'Clear All'}</span>
                                    </button>
                                )}
                                <button
                                    onClick={() => { triggerHaptics(); setShowHistory(false); }}
                                    className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-white rounded-xl transition-all cursor-pointer"
                                >
                                    <CloseIcon size={20} />
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-3 no-scrollbar">
                            {history.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-24 text-center">
                                    <div className="p-4 rounded-3xl bg-gray-100 dark:bg-gray-800 text-gray-400 mb-3">
                                        <History size={40} />
                                    </div>
                                    <p className="text-gray-600 dark:text-gray-300 font-bold text-base">
                                        {language === 'bn' ? 'কোনো হিসাব হিস্ট্রি নেই' : 'No calculation history found'}
                                    </p>
                                    <p className="text-gray-400 dark:text-gray-500 text-xs mt-1">
                                        {language === 'bn' ? 'আপনার করা সাধারণ হিসাবগুলো এখানে সংরক্ষিত থাকবে' : 'Your general calculations will be saved here'}
                                    </p>
                                </div>
                            ) : (
                                history.map((item) => (
                                    <div
                                        key={item.id}
                                        onClick={() => {
                                            restoreHistory(item);
                                            setSelectedTool('general');
                                        }}
                                        className="w-full p-4 rounded-2xl bg-white dark:bg-gray-900 hover:bg-emerald-50/60 dark:hover:bg-emerald-950/30 border border-gray-200 dark:border-gray-800 hover:border-emerald-300 dark:hover:border-emerald-700/60 transition-all cursor-pointer shadow-xs active:scale-[0.99] flex flex-col justify-between"
                                    >
                                        <div className="flex items-center justify-between text-xs text-gray-400 dark:text-gray-500 font-bold mb-1.5 border-b border-gray-100 dark:border-gray-800/80 pb-1">
                                            <span>{item.date}</span>
                                            <span>{getTimeAgo(item.timestamp, language)}</span>
                                        </div>
                                        <div className="text-gray-700 dark:text-gray-200 font-medium text-base break-all py-1">
                                            {item.equation}
                                        </div>
                                        <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1 text-right">
                                            = {item.result}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                        </motion.div>
                    )}
                </AnimatePresence>,
                document.body
            )}

            {/* ============================================================ */}
            {/* SAFETY DELETE CONFIRMATION ALERT DIALOG (React Portal)       */}
            {/* ============================================================ */}
            {typeof document !== 'undefined' && createPortal(
                <AnimatePresence>
                    {deleteTarget && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            style={{ fontFamily: RECEIPT_BN_FONT }}
                            className="calendar-page-font fixed inset-0 w-screen h-screen h-[100dvh] z-[10000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                            onClick={() => { triggerHaptics(); setDeleteTarget(null); }}
                        >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 10 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 10 }}
                            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-sm bg-white dark:bg-gray-900 rounded-3xl p-6 shadow-2xl border border-gray-100 dark:border-gray-800 space-y-4 text-center relative overflow-hidden"
                        >
                            {/* Soft Red Top Accent Glow */}
                            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-rose-500 via-red-500 to-rose-600" />

                            {/* Warning / Trash Icon with Soft Red Halo */}
                            <div className="mx-auto w-14 h-14 rounded-2xl bg-rose-100 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900/60 flex items-center justify-center text-rose-600 dark:text-rose-400 shadow-inner">
                                <Trash2 size={26} />
                            </div>

                            {/* Title and Message */}
                            <div className="space-y-1.5">
                                <h3 className="text-lg font-black text-gray-900 dark:text-white leading-tight">
                                    {deleteTarget.type === 'single'
                                        ? (language === 'bn' ? 'হিসাবটি মুছে ফেলতে চান?' : 'Delete this calculation?')
                                        : (language === 'bn' ? 'সকল হিস্ট্রি মুছে ফেলতে চান?' : 'Delete all history?')}
                                </h3>
                                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 leading-relaxed px-1">
                                    {deleteTarget.type === 'single'
                                        ? (language === 'bn' 
                                            ? 'এই সংরক্ষিত হিসাবটি স্থায়ীভাবে মুছে যাবে। আপনি কি নিশ্চিত?' 
                                            : 'This saved calculation will be permanently deleted. Are you sure?')
                                        : (language === 'bn'
                                            ? 'এই পেজের সকল সংরক্ষিত হিসাব সম্পূর্ণ মুছে যাবে। এই কাজটি আর ফিরিয়ে আনা যাবে না।'
                                            : 'All saved calculations in this category will be permanently deleted.')}
                                </p>
                            </div>

                            {/* Action Buttons: 1) Cancel (বাতিল), 2) Delete (মুছে ফেলুন) */}
                            <div className="grid grid-cols-2 gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => { triggerHaptics(); setDeleteTarget(null); }}
                                    className="w-full py-3 rounded-2xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-black text-sm transition-all cursor-pointer active:scale-95 border border-gray-200 dark:border-gray-700/60"
                                >
                                    {language === 'bn' ? 'বাতিল' : 'Cancel'}
                                </button>
                                <button
                                    type="button"
                                    onClick={handleConfirmDelete}
                                    className="w-full py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-black text-sm transition-all cursor-pointer active:scale-95 shadow-lg shadow-rose-600/30 flex items-center justify-center space-x-1.5"
                                >
                                    <Trash2 size={16} />
                                    <span>
                                        {deleteTarget.type === 'single'
                                            ? (language === 'bn' ? 'মুছে ফেলুন' : 'Delete')
                                            : (language === 'bn' ? 'সব মুছুন' : 'Clear All')}
                                    </span>
                                </button>
                            </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>,
                document.body
            )}

            {/* ============================================================ */}
            {/* DELETION SUCCESS TOAST / SNACKBAR FEEDBACK                   */}
            {/* ============================================================ */}
            {typeof document !== 'undefined' && createPortal(
                <AnimatePresence>
                    {deleteToastMsg && (
                        <motion.div
                            initial={{ opacity: 0, y: -20, scale: 0.9 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -20, scale: 0.9 }}
                            className="fixed top-12 left-1/2 -translate-x-1/2 z-[9999] px-4 py-2.5 bg-rose-600 text-white rounded-2xl shadow-xl flex items-center space-x-2 font-siliguri font-bold text-sm"
                        >
                            <Trash2 size={16} className="text-rose-200" />
                            <span>{deleteToastMsg}</span>
                        </motion.div>
                    )}
                </AnimatePresence>,
                document.body
            )}
        </div>
    );
};

export default AmarHisab;
