export const toBengaliNumber = (number) => {
    if (number === null || number === undefined) return '';
    const englishToBengali = {
        '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪', '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯',
        '.': '.', ',': ',', '-': '-', ':': ':'
    };
    return number.toString().split('').map(char => englishToBengali[char] || char).join('');
};

export const BENGALI_MONTHS = [
    'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
    'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
];

export const formatBengaliFullDateTime = (dateInput) => {
    const d = dateInput instanceof Date ? dateInput : new Date(dateInput || Date.now());
    if (isNaN(d.getTime())) return '';

    const day = toBengaliNumber(d.getDate());
    const month = BENGALI_MONTHS[d.getMonth()];
    const year = toBengaliNumber(d.getFullYear());

    const hours = d.getHours();
    const minutes = d.getMinutes();

    let period = 'রাত';
    if (hours >= 0 && hours < 6) {
        period = 'রাত';
    } else if (hours >= 6 && hours < 12) {
        period = 'সকাল';
    } else if (hours >= 12 && hours < 16) {
        period = 'দুপুর';
    } else if (hours >= 16 && hours < 19) {
        period = 'বিকাল';
    } else {
        period = 'রাত';
    }

    const displayHour12 = hours % 12 === 0 ? 12 : hours % 12;
    const formattedHour = toBengaliNumber(displayHour12 < 10 ? `0${displayHour12}` : displayHour12);
    const formattedMinute = toBengaliNumber(minutes < 10 ? `0${minutes}` : minutes);

    return `${day} ${month}, ${year} | ${period} ${formattedHour}:${formattedMinute}`;
};

export const getBanglaDate = () => {
    const today = new Date();
    const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' };
    return new Intl.DateTimeFormat('bn-BD', options).format(today);
};

export const getRamadanInfo = () => {
    // Ramadan 2026 started approx Feb 19, 2026
    const startDate = new Date('2026-02-19T00:00:00');
    const now = new Date();
    const diff = now - startDate;

    if (diff < 0) return null;

    const day = Math.floor(diff / (1000 * 60 * 60 * 24)) + 1;
    if (day > 30) return null;

    let phase = '';
    if (day <= 10) phase = 'রহমত';
    else if (day <= 20) phase = 'মাগফিরাত';
    else phase = 'নাজাত';

    const dayNames = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
    const currentDayName = dayNames[now.getDay()];

    return { day, phase, dayName: currentDayName };
};

export const getNextEidCountdown = () => {
    const now = new Date();
    // Eid-ul-Fitr 2026: March 20
    // Eid-ul-Adha 2026: May 27
    const eidFitr = new Date('2026-03-20T00:00:00');
    const eidAdha = new Date('2026-05-27T00:00:00');

    let target = eidFitr;
    let name = 'ঈদুল ফিতর';

    if (now > eidFitr) {
        target = eidAdha;
        name = 'ঈদুল আযহা';
    }

    const diff = target - now;
    if (diff < 0) return null;

    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((diff % (1000 * 60)) / 1000);

    return { name, d, h, m, s };
};

export const getRamadanCountdown = () => {
    const ramadanDate = new Date('2026-02-19T00:00:00');
    const now = new Date();
    const diff = ramadanDate - now;

    if (diff < 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, isStarted: true };

    return {
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((diff % (1000 * 60)) / 1000),
        isStarted: false
    };
};

const BENGALI_DIGITS = [
    'শূন্য', 'এক', 'দুই', 'তিন', 'চার', 'পাঁচ', 'ছয়', 'সাত', 'আট', 'নয়', 'দশ',
    'এগারো', 'বারো', 'তেরো', 'চৌদ্দ', 'পনেরো', 'ষোলো', 'সতেরো', 'আঠারো', 'উনিশ', 'বিশ',
    'একুশ', 'বাইশ', 'তেইশ', 'চব্বিশ', 'পঁচিশ', 'ছাব্বিশ', 'সাতাশ', 'আঠাশ', 'উনত্রিশ', 'ত্রিশ',
    'একত্রিশ', 'বত্রিশ', 'তেত্রিশ', 'চৌত্রিশ', 'পঁয়ত্রিশ', 'ছত্রিশ', 'সাইত্রিশ', 'আটত্রিশ', 'উনচল্লিশ', 'চল্লিশ',
    'একচল্লিশ', 'বিয়াল্লিশ', 'তেতাল্লিশ', 'চুয়াল্লিশ', 'পঁয়তাল্লিশ', 'ছেচল্লিশ', 'সাতচল্লিশ', 'আটচল্লিশ', 'উনপঞ্চাশ', 'পঞ্চাশ',
    'একান্ন', 'বায়ান্ন', 'তিপ্পান্ন', 'চুয়ান্ন', 'পঞ্চান্ন', 'ছাপ্পান্ন', 'সাতান্ন', 'আটান্ন', 'উনষাট', 'ষাট',
    'একষট্টি', 'বাষট্টি', 'তেষট্টি', 'চৌষট্টি', 'পঁয়ষট্টি', 'ছেষট্টি', 'সাতষট্টি', 'আটষট্টি', 'উনসত্তর', 'সত্তর',
    'একাত্তর', 'বাহাত্তর', 'তিয়াত্তর', 'চুয়াত্তর', 'পঁচাত্তর', 'ছিয়াত্তর', 'সাতাত্তর', 'আটাত্তর', 'উনআশি', 'আশি',
    'একাশি', 'বিরাশি', 'তিরাশি', 'চুরাশি', 'পঁচাশি', 'ছিয়াশি', 'সাতাশি', 'আটাশি', 'উননব্বই', 'নব্বই',
    'একানব্বই', 'বিরানব্বই', 'তিরানব্বই', 'চুরানব্বই', 'পঁচানব্বই', 'ছিয়ানব্বই', 'সাতানব্বই', 'আটানব্বই', 'নিরানব্বই'
];

const BENGALI_HUNDREDS = [
    '', 'একশত', 'দুইশত', 'তিনশত', 'চারশত', 'পাঁচশত', 'ছয়শত', 'সাতশত', 'আটশত', 'নয়শত'
];

export const numberToBengaliWords = (number) => {
    const num = Math.floor(Math.abs(Number(number) || 0));
    if (num === 0) return 'শূন্য টাকা মাত্র';

    const convertChunk = (n) => {
        let result = [];

        // কোটি (Crore = 10,000,000)
        const crore = Math.floor(n / 10000000);
        let rem = n % 10000000;
        if (crore > 0) {
            result.push(`${convertChunk(crore)} কোটি`);
        }

        // লক্ষ (Lakh = 100,000)
        const lakh = Math.floor(rem / 100000);
        rem = rem % 100000;
        if (lakh > 0) {
            result.push(`${BENGALI_DIGITS[lakh]} লক্ষ`);
        }

        // হাজার (Thousand = 1,000)
        const thousand = Math.floor(rem / 1000);
        rem = rem % 1000;
        if (thousand > 0) {
            result.push(`${BENGALI_DIGITS[thousand]} হাজার`);
        }

        // শত (Hundred = 100)
        const hundred = Math.floor(rem / 100);
        rem = rem % 100;
        if (hundred > 0) {
            result.push(BENGALI_HUNDREDS[hundred] || `${BENGALI_DIGITS[hundred]} শত`);
        }

        // 1-99
        if (rem > 0) {
            result.push(BENGALI_DIGITS[rem]);
        }

        return result.join(' ').trim();
    };

    const words = convertChunk(num);
    return `${words} টাকা মাত্র`;
};

const EN_ONES = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'
];

const EN_TENS = [
    '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'
];

export const numberToEnglishWords = (number) => {
    const num = Math.floor(Math.abs(Number(number) || 0));
    if (num === 0) return 'Zero Taka only';

    const convertLessThanThousand = (n) => {
        let str = '';
        if (n >= 100) {
            str += `${EN_ONES[Math.floor(n / 100)]} Hundred `;
            n %= 100;
        }
        if (n >= 20) {
            str += `${EN_TENS[Math.floor(n / 10)]} `;
            n %= 10;
        }
        if (n > 0) {
            str += `${EN_ONES[n]} `;
        }
        return str.trim();
    };

    const convertChunk = (n) => {
        let result = [];

        // Crore (10,000,000)
        const crore = Math.floor(n / 10000000);
        let rem = n % 10000000;
        if (crore > 0) {
            result.push(`${convertChunk(crore)} Crore`);
        }

        // Lakh (100,000)
        const lakh = Math.floor(rem / 100000);
        rem = rem % 100000;
        if (lakh > 0) {
            result.push(`${convertLessThanThousand(lakh)} Lakh`);
        }

        // Thousand (1,000)
        const thousand = Math.floor(rem / 1000);
        rem = rem % 1000;
        if (thousand > 0) {
            result.push(`${convertLessThanThousand(thousand)} Thousand`);
        }

        // Hundreds and rest (< 1000)
        if (rem > 0) {
            result.push(convertLessThanThousand(rem));
        }

        return result.join(' ').trim();
    };

    const words = convertChunk(num);
    return `${words} Taka only`;
};

export const amountInWords = (amount, language = 'bn') => {
    if (language === 'en') {
        return numberToEnglishWords(amount);
    }
    return numberToBengaliWords(amount);
};
