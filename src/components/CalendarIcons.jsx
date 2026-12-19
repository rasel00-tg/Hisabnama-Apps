import React, { memo } from 'react';

// 1. Realistic Red-White Wall Calendar Icon (Header & Month-Year Pill)
export const ColorfulWallCalendarIcon = memo(({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <rect x="6" y="10" width="36" height="32" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
        <path d="M6 18C6 13.5817 9.58172 10 14 10H34C38.4183 10 42 13.5817 42 18V20H6V18Z" fill="#EF4444" />
        <path d="M6 18C6 13.5817 9.58172 10 14 10H34C38.4183 10 42 13.5817 42 18V19H6V18Z" fill="url(#calHeaderGrad)" />
        <rect x="14" y="5" width="4" height="9" rx="2" fill="#475569" />
        <rect x="30" y="5" width="4" height="9" rx="2" fill="#475569" />
        <rect x="12" y="25" width="6" height="5" rx="1.5" fill="#E2E8F0" />
        <rect x="21" y="25" width="6" height="5" rx="1.5" fill="#3B82F6" />
        <rect x="30" y="25" width="6" height="5" rx="1.5" fill="#E2E8F0" />
        <rect x="12" y="33" width="6" height="5" rx="1.5" fill="#E2E8F0" />
        <rect x="21" y="33" width="6" height="5" rx="1.5" fill="#10B981" />
        <rect x="30" y="33" width="6" height="5" rx="1.5" fill="#F59E0B" />
        <defs>
            <linearGradient id="calHeaderGrad" x1="6" y1="10" x2="42" y2="20" gradientUnits="userSpaceOnUse">
                <stop stopColor="#F43F5E" />
                <stop offset="1" stopColor="#DC2626" />
            </linearGradient>
        </defs>
    </svg>
));

// 2. Monthly Progress Growth Chart & Badge Icon
export const ColorfulProgressChartIcon = memo(({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <rect x="5" y="7" width="38" height="34" rx="9" fill="#EEF2FF" stroke="#C7D2FE" strokeWidth="1.8" />
        <rect x="11" y="26" width="6" height="10" rx="2.5" fill="#38BDF8" />
        <rect x="21" y="20" width="6" height="16" rx="2.5" fill="#818CF8" />
        <rect x="31" y="14" width="6" height="22" rx="2.5" fill="#10B981" />
        <path d="M12 22L21 15.5L28 18L36 10.5" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="36" cy="10.5" r="3" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.5" />
    </svg>
));

// 3. Elapsed Days Emerald Check-Calendar Icon
export const ColorfulElapsedCheckIcon = memo(({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <rect x="6" y="10" width="30" height="29" rx="7" fill="#ECFDF5" stroke="#6EE7B7" strokeWidth="1.8" />
        <path d="M6 17C6 13.134 9.13401 10 13 10H29C32.866 10 36 13.134 36 17V19H6V17Z" fill="#059669" />
        <rect x="13" y="6" width="3.5" height="7.5" rx="1.75" fill="#065F46" />
        <rect x="25.5" y="6" width="3.5" height="7.5" rx="1.75" fill="#065F46" />
        <rect x="12" y="24" width="10" height="3" rx="1.5" fill="#A7F3D0" />
        <rect x="12" y="30" width="7" height="3" rx="1.5" fill="#A7F3D0" />
        <circle cx="34" cy="34" r="10" fill="#10B981" stroke="#FFFFFF" strokeWidth="2.2" />
        <path d="M29.5 34.2L32.6 37.2L38.8 31" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
));

// 4. Remaining Days Blue-Gold Countdown Clock Icon
export const ColorfulRemainingClockIcon = memo(({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <circle cx="24" cy="25" r="17" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="2.8" />
        <circle cx="24" cy="25" r="13" fill="#DBEAFE" />
        <rect x="19" y="4" width="10" height="3.5" rx="1.75" fill="#F59E0B" />
        <rect x="22.5" y="7" width="3" height="3" fill="#D97706" />
        <path d="M35.5 11.5L39 14.5" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
        <path d="M24 25V16.5" stroke="#1D4ED8" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M24 25L30.5 28.5" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="24" cy="25" r="2.6" fill="#1E3A8A" />
    </svg>
));

// 5. Working Days Colorful Office Briefcase Icon
export const ColorfulBriefcaseIcon = memo(({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <path d="M18 14V11C18 9.34315 19.3431 8 21 8H27C28.6569 8 30 9.34315 30 11V14" stroke="#4338CA" strokeWidth="3" strokeLinecap="round" />
        <rect x="6" y="14" width="36" height="26" rx="7" fill="#6366F1" />
        <path d="M6 21C6 17.134 9.13401 14 13 14H35C38.866 14 42 17.134 42 21V24.5C42 25.6 41.2 26.5 40.1 26.7L24 29.5L7.9 26.7C6.8 26.5 6 25.6 6 24.5V21Z" fill="#4F46E5" />
        <rect x="20.5" y="24" width="7" height="6" rx="2" fill="#FBBF24" stroke="#FFFFFF" strokeWidth="1.5" />
    </svg>
));

// 6. Weekends / Holidays Warm Sun & Red Badge Icon
export const ColorfulHolidaySunIcon = memo(({ size = 24, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <circle cx="24" cy="24" r="10.5" fill="#F59E0B" />
        <circle cx="24" cy="24" r="7.5" fill="#FDE047" />
        <path d="M24 5V9.5M24 38.5V43M5 24H9.5M38.5 24H43M10.6 10.6L13.8 13.8M34.2 34.2L37.4 37.4M37.4 10.6L34.2 13.8M13.8 34.2L10.6 37.4" stroke="#F43F5E" strokeWidth="3" strokeLinecap="round" />
        <circle cx="35.5" cy="35.5" r="7.5" fill="#F43F5E" stroke="#FFFFFF" strokeWidth="2" />
        <path d="M32.5 35.5H38.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
));

// 7. Year Tracker Multi-Tone Compass/Sun-Calendar Icon
export const ColorfulYearTrackerIcon = memo(({ size = 22, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <circle cx="24" cy="24" r="18" fill="#F5F3FF" stroke="#8B5CF6" strokeWidth="2.5" />
        <path d="M24 6A18 18 0 0 1 42 24" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M42 24A18 18 0 0 1 24 42" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="24" cy="24" r="7" fill="#7C3AED" />
        <circle cx="24" cy="24" r="3" fill="#FDE047" />
    </svg>
));
