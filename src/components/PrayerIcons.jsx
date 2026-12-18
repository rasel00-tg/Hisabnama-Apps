import React from 'react';

// 1. ফজর (Fajr): Dawn sky blue + warm golden-orange sunrise
export const FajrDawnIcon = ({ size = 24 }) => (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="2.5" y="3.5" width="27" height="25" rx="7" fill="#E0F2FE" />
        <path d="M2.5 21.5H29.5V21.5C29.5 25.366 26.366 28.5 22.5 28.5H9.5C5.63401 28.5 2.5 25.366 2.5 21.5V21.5Z" fill="#0EA5E9" />
        <path d="M9 21.5C9 17.634 12.134 14.5 16 14.5C19.866 14.5 23 17.634 23 21.5H9Z" fill="#FB923C" />
        <path d="M11.8 21.5C11.8 19.1804 13.6804 17.3 16 17.3C18.3196 17.3 20.2 19.1804 20.2 21.5H11.8Z" fill="#FDE047" />
        <path d="M16 8.5V11.2M9.5 11.2L11.3 13M22.5 11.2L20.7 13" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
        <path d="M5.5 21.5H26.5" stroke="#0284C7" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
);

// 2. জোহর (Dhuhr): Bright golden midday sun
export const DhuhrSunIcon = ({ size = 24 }) => (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <circle cx="16" cy="16" r="13.5" fill="#FEF3C7" />
        <circle cx="16" cy="16" r="6.8" fill="#F59E0B" />
        <circle cx="16" cy="16" r="4.4" fill="#FDE047" />
        <path d="M16 4.8V7.2M16 24.8V27.2M4.8 16H7.2M24.8 16H27.2M8.1 8.1L9.8 9.8M22.2 22.2L23.9 23.9M23.9 8.1L22.2 9.8M9.8 22.2L8.1 23.9" stroke="#EA580C" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
);

// 3. আছর (Asr): Warm afternoon orange sun + crisp white cloud
export const AsrAfternoonIcon = ({ size = 24 }) => (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="2.5" y="3.5" width="27" height="25" rx="7" fill="#FFEDD5" />
        <circle cx="20.5" cy="12" r="5.2" fill="#F97316" />
        <circle cx="20.5" cy="12" r="3.2" fill="#FDE047" />
        <path d="M9.8 23.5H21.2C23.5 23.5 25.3 21.8 25.3 19.6C25.3 17.6 23.8 16 21.8 15.8C21.1 13.4 18.9 11.7 16.3 11.7C13.2 11.7 10.6 14.1 10.4 17.2C8.3 17.5 6.8 19.2 6.8 21.2C6.8 22.5 8.1 23.5 9.8 23.5Z" fill="#FFFFFF" stroke="#FB923C" strokeWidth="1.3" />
    </svg>
);

// 4. মাগরিব (Maghrib): Sunset coral-red & deep orange horizon
export const MaghribSunsetIcon = ({ size = 24 }) => (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="2.5" y="3.5" width="27" height="25" rx="7" fill="#FFE4E6" />
        <path d="M2.5 20.5H29.5V21.5C29.5 25.366 26.366 28.5 22.5 28.5H9.5C5.63401 28.5 2.5 25.366 2.5 21.5V20.5Z" fill="#9F1239" />
        <path d="M8.5 20.5C8.5 16.3579 11.8579 13 16 13C20.1421 13 23.5 16.3579 23.5 20.5H8.5Z" fill="#F43F5E" />
        <path d="M11.5 20.5C11.5 18.0147 13.5147 16 16 16C18.4853 16 20.5 18.0147 20.5 20.5H11.5Z" fill="#FB923C" />
        <path d="M6 20.5H26" stroke="#E11D48" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M11 24.5H21" stroke="#FDA4AF" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
);

// 5. এশা (Isha): Deep indigo night sky + golden crescent moon & stars
export const IshaNightIcon = ({ size = 24 }) => (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="2.5" y="3.5" width="27" height="25" rx="7" fill="#1E1B4B" />
        <path d="M17.2 8.2C13.3 8.2 10.3 11.4 10.6 15.4C10.9 18.9 13.8 21.6 17.3 21.8C19 21.9 20.5 21.3 21.7 20.3C20 20.6 18.2 20 16.9 18.8C15.1 17 15 14 16.5 11.9C17.2 10.9 18.3 10.2 19.5 9.8C18.9 8.8 18.1 8.2 17.2 8.2Z" fill="#FBBF24" />
        <circle cx="22.8" cy="11.5" r="1.5" fill="#FDE047" />
        <circle cx="24.5" cy="16.2" r="1" fill="#93C5FD" />
        <circle cx="8.5" cy="10.2" r="1" fill="#C4B5FD" />
    </svg>
);

export const getWaqtIcon = (id, size = 24) => {
    switch (id) {
        case 'fajr': return <FajrDawnIcon size={size} />;
        case 'dhuhr': return <DhuhrSunIcon size={size} />;
        case 'asr': return <AsrAfternoonIcon size={size} />;
        case 'maghrib': return <MaghribSunsetIcon size={size} />;
        case 'isha': return <IshaNightIcon size={size} />;
        default: return <FajrDawnIcon size={size} />;
    }
};

// 6. Colorful Location Pin Icon
export const LocationPinColorIcon = ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M12 2C7.85786 2 4.5 5.35786 4.5 9.5C4.5 14.8 12 22 12 22C12 22 19.5 14.8 19.5 9.5C19.5 5.35786 16.1421 2 12 2Z" fill="#F43F5E" />
        <circle cx="12" cy="9.5" r="3.3" fill="#FFFFFF" />
        <circle cx="12" cy="9.5" r="1.4" fill="#10B981" />
    </svg>
);

// 7. Colorful Custom Prayer Settings Clock Icon
export const CustomSettingsClockIcon = ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" fill="#F59E0B" />
        <circle cx="12" cy="12" r="7.2" fill="#FFFFFF" />
        <path d="M12 7.8V12L15 13.8" stroke="#0F766E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="12" cy="12" r="1.3" fill="#EF4444" />
    </svg>
);

// 8. Colorful Rakaat Details Book Icon
export const RakaatBookIcon = ({ size = 20 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M3 5.5C3 4.4 3.9 3.5 5 3.5H10.5C11.3 3.5 12 4.2 12 5V19.5C12 18.7 11.3 18 10.5 18H5C3.9 18 3 17.1 3 16V5.5Z" fill="#10B981" />
        <path d="M21 5.5C21 4.4 20.1 3.5 19 3.5H13.5C12.7 3.5 12 4.2 12 5V19.5C12 18.7 12.7 18 13.5 18H19C20.1 18 21 17.1 21 16V5.5Z" fill="#0EA5E9" />
        <path d="M6 7.5H9.5M6 10.5H9.5M14.5 7.5H18M14.5 10.5H18" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
);

// 9. Colorful Niyat Crescent Dome Icon
export const NiyatDomeIcon = ({ size = 20 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M4 20H20V14.5C20 12.5 17 10 12 7.5C7 10 4 12.5 4 14.5V20Z" fill="#059669" />
        <path d="M10 20V16C10 14.9 10.9 14 12 14C13.1 14 14 14.9 14 16V20H10Z" fill="#FDE047" />
        <circle cx="12" cy="4.5" r="2" fill="#F59E0B" />
    </svg>
);

// 10. Colorful Meaning Lantern Badge Icon
export const MeaningBadgeIcon = ({ size = 20 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" fill="#6366F1" />
        <path d="M12 7.5V12.5M12 15.8H12.01" stroke="#FDE047" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
);
