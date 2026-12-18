import React from 'react';

// 1. Hub Header Badge: Colorful Calculator + Gold Coin & Chart
export const HubBadgeIcon = ({ size = 26 }) => (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="3" y="4" width="19" height="24" rx="4.5" fill="#1E293B" />
        <rect x="6" y="7" width="13" height="5.5" rx="1.8" fill="#38BDF8" />
        <rect x="6" y="15" width="3.5" height="3.2" rx="1" fill="#F8FAFC" />
        <rect x="10.75" y="15" width="3.5" height="3.2" rx="1" fill="#F8FAFC" />
        <rect x="15.5" y="15" width="3.5" height="3.2" rx="1" fill="#F59E0B" />
        <rect x="6" y="20" width="3.5" height="3.2" rx="1" fill="#F8FAFC" />
        <rect x="10.75" y="20" width="3.5" height="3.2" rx="1" fill="#F8FAFC" />
        <rect x="15.5" y="20" width="3.5" height="3.2" rx="1" fill="#10B981" />
        <circle cx="23.5" cy="21.5" r="6.5" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1.4" />
        <path d="M21 23L22.8 20.8L24.3 22L26.2 19.4" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

// 2. Standard Calculator: Realistic Calculator with LCD & Colorful +, -, ×, ÷, = Buttons
export const StandardCalcIcon = ({ size = 28 }) => (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="5" y="3" width="26" height="30" rx="6" fill="#1E293B" />
        <rect x="8.5" y="6.5" width="19" height="7" rx="2.2" fill="#BAE6FD" />
        <path d="M22.5 9H25.2M23.85 7.7V10.3" stroke="#0369A1" strokeWidth="1.3" strokeLinecap="round" />
        {/* Row 1 */}
        <rect x="8.5" y="16" width="4.8" height="4.2" rx="1.3" fill="#FFFFFF" />
        <rect x="15.6" y="16" width="4.8" height="4.2" rx="1.3" fill="#FFFFFF" />
        <rect x="22.7" y="16" width="4.8" height="4.2" rx="1.3" fill="#3B82F6" />
        {/* Row 2 */}
        <rect x="8.5" y="21.8" width="4.8" height="4.2" rx="1.3" fill="#FFFFFF" />
        <rect x="15.6" y="21.8" width="4.8" height="4.2" rx="1.3" fill="#FFFFFF" />
        <rect x="22.7" y="21.8" width="4.8" height="4.2" rx="1.3" fill="#F59E0B" />
        {/* Row 3 */}
        <rect x="8.5" y="27.4" width="4.8" height="3.2" rx="1.2" fill="#E2E8F0" />
        <rect x="15.6" y="27.4" width="11.9" height="3.2" rx="1.2" fill="#10B981" />
    </svg>
);

// 3. EMI Loan: Colorful Bank/House + Installment Calendar Badge
export const EmiLoanIcon = ({ size = 28 }) => (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M4 14L17 5.5L30 14H4Z" fill="#7C3AED" />
        <rect x="6" y="14" width="22" height="14" rx="2" fill="#EDE9FE" stroke="#8B5CF6" strokeWidth="1.2" />
        <rect x="9" y="16.5" width="3" height="9" rx="1" fill="#8B5CF6" />
        <rect x="15.5" y="16.5" width="3" height="9" rx="1" fill="#8B5CF6" />
        <rect x="22" y="16.5" width="3" height="9" rx="1" fill="#8B5CF6" />
        <rect x="4" y="27.5" width="26" height="3" rx="1.5" fill="#5B21B6" />
        <rect x="20.5" y="19.5" width="12.5" height="12.5" rx="3.2" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="1.4" />
        <path d="M20.5 22.5C20.5 20.8 21.8 19.5 23.5 19.5H30C31.7 19.5 33 20.8 33 22.5V23.8H20.5V22.5Z" fill="#F59E0B" />
        <text x="26.7" y="30" textAnchor="middle" fill="#B45309" fontSize="7.2" fontWeight="900">৳</text>
    </svg>
);

// 4. GST / VAT: Colorful Tax Receipt/Invoice + % Badge
export const GstVatIcon = ({ size = 28 }) => (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M7 5C7 3.89543 7.89543 3 9 3H25C26.1046 3 27 3.89543 27 5V32L24 29.8L21 32L18 29.8L15 32L12 29.8L9 32L7 30.5V5Z" fill="#FFFFFF" stroke="#06B6D4" strokeWidth="1.5" />
        <rect x="10.5" y="8" width="13" height="2.4" rx="1.2" fill="#0891B2" />
        <rect x="10.5" y="13" width="9" height="2" rx="1" fill="#94A3B8" />
        <rect x="10.5" y="17.5" width="11" height="2" rx="1" fill="#CBD5E1" />
        <circle cx="25.5" cy="23.5" r="7" fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="1.6" />
        <path d="M23 26L28 21" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="23.3" cy="21.4" r="1.2" fill="#FDE047" />
        <circle cx="27.7" cy="25.6" r="1.2" fill="#FDE047" />
    </svg>
);

// 5. RD (Recurring Deposit): Colorful Piggy Bank + Gold Coin
export const RdSavingsIcon = ({ size = 28 }) => (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <circle cx="18" cy="7.5" r="4.2" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1.3" />
        <ellipse cx="18.5" cy="21.5" rx="11.5" ry="8.5" fill="#FB923C" />
        <path d="M27.5 18.5C29.5 18.5 31 19.8 31 21.5C31 23.2 29.5 24.5 27.5 24.5" fill="#F97316" />
        <rect x="14.5" y="14.5" width="7" height="2" rx="1" fill="#9A3412" />
        <circle cx="24" cy="19.5" r="1.4" fill="#FFFFFF" />
        <circle cx="24.3" cy="19.5" r="0.7" fill="#1E293B" />
        <rect x="11.5" y="27.5" width="3.5" height="4.5" rx="1.5" fill="#EA580C" />
        <rect x="21.5" y="27.5" width="3.5" height="4.5" rx="1.5" fill="#EA580C" />
        <path d="M7.5 20.5C5.5 20 5 18.5 6.5 17.5" stroke="#EA580C" strokeWidth="2" strokeLinecap="round" />
    </svg>
);

// 6. FD (Fixed Deposit): Colorful Safe Vault + Lock & Growth Badge
export const FdVaultIcon = ({ size = 28 }) => (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="4" y="6" width="26" height="24" rx="5.5" fill="#E11D48" />
        <rect x="7" y="9" width="20" height="18" rx="3.2" fill="#FFE4E6" />
        <circle cx="17" cy="18" r="5.5" fill="#F43F5E" />
        <circle cx="17" cy="18" r="2.2" fill="#FDE047" />
        <path d="M17 12.5V15.2M17 20.8V23.5M11.5 18H14.2M19.8 18H22.5" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="27.5" cy="26.5" r="6" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.5" />
        <path d="M24.8 27.6L26.8 25.5L28 26.7L30.2 24.3" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

// 7. Loan Comparison: Colorful Balance Scale (দাঁড়িপাল্লা)
export const LoanCompareIcon = ({ size = 28 }) => (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="16.6" y="7" width="2.8" height="21" rx="1.4" fill="#2563EB" />
        <rect x="10" y="27.5" width="16" height="3.2" rx="1.6" fill="#1D4ED8" />
        <path d="M7 11.5H29" stroke="#0EA5E9" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="18" cy="11.5" r="2.6" fill="#F59E0B" />
        {/* Left Pan */}
        <path d="M9 11.5L5.8 20H12.2L9 11.5Z" stroke="#64748B" strokeWidth="1.2" />
        <path d="M4.5 20H13.5C13.5 22.5 11.5 24 9 24C6.5 24 4.5 22.5 4.5 20Z" fill="#F59E0B" />
        {/* Right Pan */}
        <path d="M27 11.5L23.8 20H30.2L27 11.5Z" stroke="#64748B" strokeWidth="1.2" />
        <path d="M22.5 20H31.5C31.5 22.5 29.5 24 27 24C24.5 24 22.5 22.5 22.5 20Z" fill="#10B981" />
    </svg>
);

// 8. Interest Rate: Colorful % Badge + Upward Golden/Green Growth Arrow
export const InterestRateIcon = ({ size = 28 }) => (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="4" y="5" width="28" height="26" rx="6.5" fill="#4F46E5" />
        <path d="M11 23L22 12" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="12" cy="13" r="2.6" fill="#FDE047" />
        <circle cx="21" cy="22" r="2.6" fill="#34D399" />
        <circle cx="27.5" cy="10" r="6" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.5" />
        <path d="M27.5 12.8V7.4M25.2 9.5L27.5 7.2L29.8 9.5" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

// 9. SIP: Colorful Growth Chart + Sprout/Coin
export const SipGrowthIcon = ({ size = 28 }) => (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="5" y="21" width="5.5" height="10" rx="2" fill="#34D399" />
        <rect x="13" y="16" width="5.5" height="15" rx="2" fill="#10B981" />
        <rect x="21" y="11" width="5.5" height="20" rx="2" fill="#059669" />
        <path d="M6 17L15 11.5L22 13L30 6.5" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M25.8 6.5H30.2V10.8" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="29" cy="26" r="5" fill="#FBBF24" stroke="#FFFFFF" strokeWidth="1.3" />
        <text x="29" y="28.5" textAnchor="middle" fill="#92400E" fontSize="7" fontWeight="900">৳</text>
    </svg>
);

// 10. Currency Converter: Colorful ৳ and $ Coins with Exchange Arrows
export const CurrencyConvertIcon = ({ size = 28 }) => (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <circle cx="12.5" cy="13.5" r="8.2" fill="#10B981" stroke="#D1FAE5" strokeWidth="1.4" />
        <text x="12.5" y="17.2" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="900">৳</text>
        <circle cx="23.5" cy="22.5" r="8.2" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1.4" />
        <text x="23.5" y="26.2" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="900">$</text>
        <path d="M22.5 8.5H28.5L26.2 6.2" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M13.5 27.5H7.5L9.8 29.8" stroke="#E11D48" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

// 11. Discount: Colorful Red/Orange Price Tag with % Symbol
export const DiscountTagIcon = ({ size = 28 }) => (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M5.5 18.2L17.8 5.9C18.6 5.1 19.7 4.7 20.8 4.7H29.3C30.4 4.7 31.3 5.6 31.3 6.7V15.2C31.3 16.3 30.9 17.4 30.1 18.2L17.8 30.5C16.2 32.1 13.7 32.1 12.1 30.5L5.5 23.9C3.9 22.3 3.9 19.8 5.5 18.2Z" fill="#EF4444" />
        <circle cx="26" cy="10" r="2.3" fill="#FEF3C7" />
        <path d="M14 23.5L21.5 16" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="15" cy="16.5" r="1.8" fill="#FDE047" />
        <circle cx="20.5" cy="23" r="1.8" fill="#FDE047" />
    </svg>
);

// 12. Action Icons: Colorful Receipt & Calculator-Check
export const ReceiptActionIcon = ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M5 3.5C5 2.67 5.67 2 6.5 2H17.5C18.33 2 19 2.67 19 3.5V21.5L16.5 19.8L14 21.5L12 19.8L10 21.5L7.5 19.8L5 21.5V3.5Z" fill="#FFFFFF" stroke="#A855F7" strokeWidth="1.4" />
        <rect x="8" y="6.5" width="8" height="2" rx="1" fill="#7C3AED" />
        <rect x="8" y="10.5" width="6" height="1.8" rx="0.9" fill="#C4B5FD" />
        <rect x="8" y="14.2" width="7.5" height="1.8" rx="0.9" fill="#10B981" />
    </svg>
);

export const CalcCheckActionIcon = ({ size = 20 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="3" y="2.5" width="14.5" height="19" rx="3.2" fill="#FFFFFF" fillOpacity="0.95" />
        <rect x="5.3" y="5" width="9.9" height="4" rx="1.2" fill="#0D9488" />
        <rect x="5.3" y="11" width="2.7" height="2.4" rx="0.7" fill="#94A3B8" />
        <rect x="9" y="11" width="2.7" height="2.4" rx="0.7" fill="#94A3B8" />
        <rect x="5.3" y="15" width="2.7" height="2.4" rx="0.7" fill="#94A3B8" />
        <rect x="9" y="15" width="2.7" height="2.4" rx="0.7" fill="#94A3B8" />
        <circle cx="17.5" cy="17.5" r="5" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.3" />
        <path d="M15.4 17.5L16.8 18.9L19.7 16" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);
