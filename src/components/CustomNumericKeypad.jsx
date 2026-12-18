import React, { useEffect, useRef, useState, memo } from 'react';
import { ChevronDown } from 'lucide-react';

const KEYPAD_FONT_FAMILY = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
const LABEL_FONT_FAMILY = "'Hind Siliguri', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
const BRAND_FONT_FAMILY = "'AlinurTotsomo', 'Alinur Totsomo', 'Hind Siliguri', sans-serif";

const DIGIT_ROWS = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
];

const KeypadKey = memo(({ label, ariaLabel, onPress, onLongPress, children }) => {
    const [pressed, setPressed] = useState(false);
    const isPressedRef = useRef(false);
    const longPressTimerRef = useRef(null);
    const didLongPressRef = useRef(false);

    const clearTimer = () => {
        if (longPressTimerRef.current !== null) {
            clearTimeout(longPressTimerRef.current);
            longPressTimerRef.current = null;
        }
    };

    useEffect(() => clearTimer, []);

    const handlePointerDown = (e) => {
        e.preventDefault();
        e.stopPropagation();
        isPressedRef.current = true;
        setPressed(true);
        didLongPressRef.current = false;

        if (onLongPress) {
            clearTimer();
            longPressTimerRef.current = setTimeout(() => {
                didLongPressRef.current = true;
                onLongPress();
            }, 450);
        }

        if (onPress && !onLongPress) {
            onPress();
        }
    };

    const handlePointerUp = (e) => {
        e.stopPropagation();
        clearTimer();
        if (isPressedRef.current && onLongPress && !didLongPressRef.current && onPress) {
            onPress();
        }
        isPressedRef.current = false;
        setPressed(false);
    };

    const handlePointerLeaveOrCancel = () => {
        clearTimer();
        isPressedRef.current = false;
        setPressed(false);
    };

    return (
        <button
            type="button"
            aria-label={ariaLabel || label}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerLeaveOrCancel}
            onPointerLeave={handlePointerLeaveOrCancel}
            onContextMenu={(e) => e.preventDefault()}
            style={{
                fontFamily: KEYPAD_FONT_FAMILY,
                backgroundColor: pressed ? '#E8EBF0' : '#FFFFFF',
                transform: pressed ? 'scale(0.965)' : 'scale(1)',
                transition: 'transform 70ms ease-out, background-color 70ms ease-out',
                boxShadow: '0 1px 2px rgba(0, 0, 0, 0.12)',
                touchAction: 'manipulation',
                WebkitTapHighlightColor: 'transparent',
            }}
            className="h-[54px] w-full rounded-[9px] flex items-center justify-center text-[25px] font-medium text-[#1F2937] leading-none select-none cursor-pointer focus:outline-none tabular-nums"
        >
            {children || label}
        </button>
    );
});

const CustomNumericKeypad = memo(({
    isOpen,
    activeLabel,
    language = 'bn',
    onDigit,
    onBackspace,
    onClear,
    onArrowUp,
    onClose,
}) => {
    const pushedHistoryRef = useRef(false);

    // Handle Android hardware Back button (Capacitor/Cordova backbutton + popstate) & Escape key
    useEffect(() => {
        if (!isOpen) return;

        const handleBackButton = (e) => {
            if (e && typeof e.preventDefault === 'function') {
                e.preventDefault();
            }
            onClose();
        };

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };

        const handlePopState = () => {
            if (pushedHistoryRef.current) {
                pushedHistoryRef.current = false;
                onClose();
            }
        };

        try {
            window.history.pushState({ hisabnamaKeypadOpen: true }, '');
            pushedHistoryRef.current = true;
        } catch {
            // ignore history API errors in restricted WebViews
        }

        document.addEventListener('backbutton', handleBackButton, false);
        window.addEventListener('popstate', handlePopState);
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('backbutton', handleBackButton, false);
            window.removeEventListener('popstate', handlePopState);
            window.removeEventListener('keydown', handleKeyDown);

            if (pushedHistoryRef.current) {
                pushedHistoryRef.current = false;
                try {
                    if (window.history.state && window.history.state.hisabnamaKeypadOpen) {
                        window.history.back();
                    }
                } catch {
                    // ignore
                }
            }
        };
    }, [isOpen, onClose]);

    return (
        <div
            role="dialog"
            aria-label={language === 'bn' ? 'সংখ্যা কিবোর্ড' : 'Numeric Keypad'}
            aria-hidden={!isOpen}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            style={{
                backgroundColor: '#DDE0E5',
                borderTopLeftRadius: '16px',
                borderTopRightRadius: '16px',
                boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.08)',
                paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 8px)',
                transform: isOpen ? 'translate3d(0, 0, 0)' : 'translate3d(0, 105%, 0)',
                transition: isOpen
                    ? 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)'
                    : 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)',
                willChange: 'transform',
                pointerEvents: isOpen ? 'auto' : 'none',
                touchAction: 'manipulation',
            }}
            className="fixed inset-x-0 bottom-0 z-[60] w-full max-w-2xl mx-auto select-none"
        >
            {/* Top Strip: Active Field Label & Clean Dismiss Button */}
            <div className="flex items-center justify-between px-3.5 pt-2.5 pb-1.5">
                <span
                    style={{ fontFamily: LABEL_FONT_FAMILY }}
                    className="text-[13px] font-semibold text-[#374151] truncate pr-2"
                >
                    {activeLabel || (language === 'bn' ? 'সংখ্যা লিখুন' : 'Enter amount')}
                </span>

                <button
                    type="button"
                    onPointerDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onClose();
                    }}
                    style={{
                        fontFamily: LABEL_FONT_FAMILY,
                        touchAction: 'manipulation',
                        WebkitTapHighlightColor: 'transparent',
                    }}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/80 active:bg-[#E8EBF0] text-[#1F2937] text-xs font-semibold shadow-2xs cursor-pointer transition-transform active:scale-95 focus:outline-none"
                    aria-label={language === 'bn' ? 'কিবোর্ড বন্ধ করুন' : 'Hide keypad'}
                >
                    <span>{language === 'bn' ? 'সম্পন্ন' : 'Done'}</span>
                    <ChevronDown size={15} className="text-[#4B5563]" />
                </button>
            </div>

            {/* 4x3 Numeric Key Grid */}
            <div className="grid grid-cols-3 gap-[9px] px-[11px] pt-1 pb-2">
                {DIGIT_ROWS.flat().map((digit) => (
                    <KeypadKey
                        key={digit}
                        label={digit}
                        onPress={() => onDigit(digit)}
                    />
                ))}

                {/* Row 4 Left: Up Arrow (Focus Previous / Collapse) */}
                <KeypadKey
                    ariaLabel={language === 'bn' ? 'আগের ঘর' : 'Previous field'}
                    onPress={onArrowUp}
                >
                    <svg
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#1F2937"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <path d="M12 19V5" />
                        <path d="M6 11l6-6 6 6" />
                    </svg>
                </KeypadKey>

                {/* Row 4 Middle: 0 */}
                <KeypadKey
                    label="0"
                    onPress={() => onDigit('0')}
                />

                {/* Row 4 Right: Left-pointing Pentagon Backspace with X (Long-press clears field) */}
                <KeypadKey
                    ariaLabel={language === 'bn' ? 'মুছুন (চেপে ধরলে পুরো ঘর খালি হবে)' : 'Backspace (long press to clear)'}
                    onPress={onBackspace}
                    onLongPress={onClear}
                >
                    <svg
                        width="26"
                        height="22"
                        viewBox="0 0 26 22"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-hidden="true"
                    >
                        <path
                            d="M9.2 2.5H21.5C22.6046 2.5 23.5 3.39543 23.5 4.5V17.5C23.5 18.6046 22.6046 19.5 21.5 19.5H9.2C8.63 19.5 8.08 19.26 7.7 18.83L2.2 12.33C1.55 11.57 1.55 10.43 2.2 9.67L7.7 3.17C8.08 2.74 8.63 2.5 9.2 2.5Z"
                            stroke="#1F2937"
                            strokeWidth="1.9"
                            strokeLinejoin="round"
                        />
                        <path
                            d="M12.5 8L18.5 14M18.5 8L12.5 14"
                            stroke="#1F2937"
                            strokeWidth="1.9"
                            strokeLinecap="round"
                        />
                    </svg>
                </KeypadKey>
            </div>

            {/* Subtle Centered Footer Branding */}
            <div className="pt-0.5 pb-1 text-center">
                <span
                    style={{ fontFamily: BRAND_FONT_FAMILY }}
                    className="text-[13px] text-[#6B7280]/85 tracking-wide"
                >
                    হিসাবনামা
                </span>
            </div>
        </div>
    );
});

export default CustomNumericKeypad;
