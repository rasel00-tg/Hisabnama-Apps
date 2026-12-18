import { toBengaliNumber } from './bengaliUtils';

// Bangladesh moon-sighting adjustment (+1 Gregorian day compared to tabular civil Hijri)
const BD_GREGORIAN_OFFSET_DAYS = 1;

const WEEKDAYS_BN = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
const WEEKDAYS_SHORT_BN = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];
const WEEKDAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const MONTHS_BN = [
    'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
    'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
];
const MONTHS_SHORT_BN = [
    'জানু', 'ফেব্রু', 'মার্চ', 'এপ্রি', 'মে', 'জুন',
    'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'
];
const MONTHS_EN = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];
const MONTHS_SHORT_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Standard Gregorian <-> Julian Day Number (JDN)
const gregorianToJdn = (year, month, day) => {
    const a = Math.floor((14 - month) / 12);
    const y = year + 4800 - a;
    const m = month + 12 * a - 3;
    return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
};

const jdnToGregorian = (jdn) => {
    let a = jdn + 32044;
    let b = Math.floor((4 * a + 3) / 146097);
    let c = a - Math.floor((146097 * b) / 4);
    let d = Math.floor((4 * c + 3) / 1461);
    let e = c - Math.floor((1461 * d) / 4);
    let m = Math.floor((5 * e + 2) / 153);
    const day = e - Math.floor((153 * m + 2) / 5) + 1;
    const month = m + 3 - 12 * Math.floor(m / 10);
    const year = 100 * b + d - 4800 + Math.floor(m / 10);
    return new Date(year, month - 1, day, 0, 0, 0, 0);
};

// Tabular Islamic (Kuwayti) JDN <-> Hijri
const jdnToHijriRaw = (jdn) => {
    let l = jdn - 1948440 + 10632;
    const n = Math.floor((l - 1) / 10631);
    l = l - 10631 * n + 354;
    const j = (Math.floor((10985 - l) / 5316)) * (Math.floor((50 * l) / 17719))
        + (Math.floor(l / 5670)) * (Math.floor((43 * l) / 15238));
    l = l - (Math.floor((30 - j) / 15)) * (Math.floor((17719 * j) / 50))
        - (Math.floor(j / 16)) * (Math.floor((15238 * j) / 43)) + 29;
    const month = Math.floor((24 * l) / 709);
    const day = l - Math.floor((709 * month) / 24);
    const year = 30 * n + j - 30;
    return { year, month, day };
};

const hijriToJdnRaw = (hy, hm, hd) => {
    return Math.floor((11 * hy + 3) / 30)
        + 354 * hy
        + 30 * hm
        - Math.floor((hm - 1) / 2)
        + hd
        + 1948440
        - 385;
};

export const gregorianDateToHijri = (date = new Date()) => {
    const jdn = gregorianToJdn(date.getFullYear(), date.getMonth() + 1, date.getDate()) - BD_GREGORIAN_OFFSET_DAYS;
    return jdnToHijriRaw(jdn);
};

export const hijriToGregorianDate = (hy, hm, hd) => {
    const jdn = hijriToJdnRaw(hy, hm, hd) + BD_GREGORIAN_OFFSET_DAYS;
    return jdnToGregorian(jdn);
};

export const getBengaliOrdinal = (n) => {
    const num = Number(n);
    const special = {
        1: '১ম',
        2: '২য়',
        3: '৩য়',
        4: '৪র্থ',
        5: '৫ম',
        6: '৬ষ্ঠ',
        7: '৭ম',
        8: '৮ম',
        9: '৯ম',
        10: '১০ম',
    };
    if (special[num]) return special[num];
    return `${toBengaliNumber(num)}তম`;
};

export const getEnglishOrdinal = (n) => {
    const num = Number(n);
    const mod100 = num % 100;
    if (mod100 >= 11 && mod100 <= 13) return `${num}th`;
    const mod10 = num % 10;
    if (mod10 === 1) return `${num}st`;
    if (mod10 === 2) return `${num}nd`;
    if (mod10 === 3) return `${num}rd`;
    return `${num}th`;
};

export const formatFullEventDateWithHijri = (date, hijriYear, lang = 'bn') => {
    const weekday = lang === 'bn' ? WEEKDAYS_BN[date.getDay()] : WEEKDAYS_EN[date.getDay()];
    const day = date.getDate();
    const monthName = lang === 'bn' ? MONTHS_BN[date.getMonth()] : MONTHS_EN[date.getMonth()];
    const year = date.getFullYear();

    if (lang === 'bn') {
        return `${weekday}, ${toBengaliNumber(day)} ${monthName} ${toBengaliNumber(year)} • ${toBengaliNumber(hijriYear)} হিজরি`;
    }
    return `${weekday}, ${day} ${monthName} ${year} • ${hijriYear} AH`;
};

export const formatCompactEventDate = (date, lang = 'bn') => {
    const weekday = lang === 'bn' ? WEEKDAYS_SHORT_BN[date.getDay()] : WEEKDAYS_EN[date.getDay()].slice(0, 3);
    const day = date.getDate();
    const monthName = lang === 'bn' ? MONTHS_SHORT_BN[date.getMonth()] : MONTHS_SHORT_EN[date.getMonth()];
    const year = date.getFullYear();

    if (lang === 'bn') {
        return `${weekday}, ${toBengaliNumber(day)} ${monthName} ${toBengaliNumber(year)}`;
    }
    return `${weekday}, ${day} ${monthName} ${year}`;
};

const getWholeDaysBetween = (fromDate, toDate) => {
    const start = new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate());
    const end = new Date(toDate.getFullYear(), toDate.getMonth(), toDate.getDate());
    return Math.max(0, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
};

export const getDynamicRamadanEidState = (now = new Date()) => {
    const todayHijri = gregorianDateToHijri(now);
    const { year: hy, month: hm, day: hd } = todayHijri;

    const isRamadan = hm === 9;
    const isEidFitrToday = hm === 10 && hd === 1;
    const isEidAdhaToday = hm === 12 && hd === 10;

    // Next Ramadan (Hijri Month 9, Day 1)
    const nextRamadanHy = hm < 9 ? hy : hy + 1;
    const nextRamadanDate = hijriToGregorianDate(nextRamadanHy, 9, 1);

    // Next Eid ul-Fitr (Hijri Month 10, Day 1)
    const nextEidFitrHy = (hm < 10 || (hm === 10 && hd === 1)) ? hy : hy + 1;
    const nextEidFitrDate = hijriToGregorianDate(nextEidFitrHy, 10, 1);

    // Next Eid ul-Adha (Hijri Month 12, Day 10)
    const nextEidAdhaHy = (hm < 12 || (hm === 12 && hd <= 10)) ? hy : hy + 1;
    const nextEidAdhaDate = hijriToGregorianDate(nextEidAdhaHy, 12, 10);

    return {
        todayHijri,
        isRamadan,
        ramadanDay: isRamadan ? hd : null,
        isEidFitrToday,
        isEidAdhaToday,
        nextRamadan: {
            hijriYear: nextRamadanHy,
            date: nextRamadanDate,
            daysLeft: getWholeDaysBetween(now, nextRamadanDate),
        },
        nextEidFitr: {
            hijriYear: nextEidFitrHy,
            date: nextEidFitrDate,
            daysLeft: getWholeDaysBetween(now, nextEidFitrDate),
        },
        nextEidAdha: {
            hijriYear: nextEidAdhaHy,
            date: nextEidAdhaDate,
            daysLeft: getWholeDaysBetween(now, nextEidAdhaDate),
        },
    };
};
