import React, { useState, useEffect, useContext, useCallback, useMemo } from 'react';
import { Cloud, CloudRain, CloudSnow, Sun, Wind, Droplets, MapPin, RefreshCw, CloudLightning, Thermometer, Navigation, Umbrella, AlertTriangle, ChevronRight, Clock } from 'lucide-react';
import { Geolocation } from '@capacitor/geolocation';
import { Capacitor } from '@capacitor/core';
import { AppContext } from '../context/AppContext';
import { toBengaliNumber } from '../utils/bengaliUtils';
import { motion, AnimatePresence } from 'framer-motion';

const Weather = () => {
    const { language, theme } = useContext(AppContext);
    const [loading, setLoading] = useState(true);
    const [weather, setWeather] = useState({
        temp: '--',
        condition: language === 'bn' ? 'লোড হচ্ছে...' : 'Loading...',
        wind: '--',
        humidity: '--',
        rain: '--',
        district: language === 'bn' ? 'ঢাকা' : 'Dhaka',
        code: 0,
        hourly: []
    });

    const weatherConditionsBn = {
        'Clear': 'পরিষ্কার আকাশ',
        'Mainly Clear': 'অধিকাংশ পরিষ্কার',
        'Partly Cloudy': 'আংশিক মেঘলা',
        'Overcast': 'মেঘলা আকাশ',
        'Fog': 'কুয়াশাচ্ছন্ন',
        'Drizzle': 'ঝিরঝিরে বৃষ্টি',
        'Rain': 'বৃষ্টি হচ্ছে',
        'Snow': 'তুষারপাত',
        'Thunderstorm': 'বজ্রসহ বৃষ্টি',
    };

    const fetchWeatherData = useCallback(async (lat, lon) => {
        setLoading(true);
        try {
            // Fetch Weather Info with Hourly Forecast
            const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=temperature_2m,relativehumidity_2m,precipitation_probability,weathercode&timezone=auto`);
            if (!weatherRes.ok) {
                throw new Error(`Weather fetch HTTP error: ${weatherRes.status}`);
            }
            const weatherData = await weatherRes.json();

            // Reverse Geocode for District Name
            let districtName = language === 'bn' ? 'লোকেশন' : 'Location';
            try {
                const geoRes = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10`);
                if (geoRes.ok) {
                    const geoData = await geoRes.json();
                    districtName = geoData.address?.state || geoData.address?.city || geoData.address?.district || districtName;
                }
            } catch (e) { console.warn('Geocoding failed silently:', e); }

            const interpretCode = (code) => {
                if (code === 0) return 'Clear';
                if (code <= 3) return 'Mainly Clear';
                if (code <= 48) return 'Fog';
                if (code <= 55) return 'Drizzle';
                if (code <= 65) return 'Rain';
                if (code <= 77) return 'Snow';
                return 'Thunderstorm';
            };

            const wCode = weatherData.current_weather?.weathercode ?? 0;
            const condition = interpretCode(wCode);

            // Process hourly data (take every 3 hours for the next 24 hours)
            const hourlyForecast = [];
            const currentHourIndex = new Date().getHours();
            for (let i = 0; i < 24; i += 3) {
                const idx = i;
                if (weatherData.hourly?.time?.[idx]) {
                    const time = new Date(weatherData.hourly.time[idx]);
                    hourlyForecast.push({
                        time: time.toLocaleTimeString(language === 'bn' ? 'bn-BD' : 'en-US', { hour: 'numeric', hour12: true }),
                        temp: Math.round(weatherData.hourly.temperature_2m[idx]),
                        code: weatherData.hourly.weathercode[idx],
                        prob: weatherData.hourly.precipitation_probability[idx]
                    });
                }
            }

            setWeather({
                temp: Math.round(weatherData.current_weather?.temperature ?? 0),
                condition: language === 'bn' ? (weatherConditionsBn[condition] || condition) : condition,
                wind: weatherData.current_weather?.windspeed ?? 0,
                humidity: weatherData.hourly?.relativehumidity_2m?.[currentHourIndex] ?? '--',
                rain: weatherData.hourly?.precipitation_probability?.[currentHourIndex] ?? '--',
                district: districtName,
                code: wCode,
                hourly: hourlyForecast
            });
        } catch (error) {
            console.warn('Weather data fetch error, using silent fallback:', error);
        } finally {
            setLoading(false);
        }
    }, [language]);

    const detectLocation = async () => {
        setLoading(true);
        try {
            if (Capacitor.isNativePlatform()) {
                const hasPermission = await Geolocation.checkPermissions();
                if (hasPermission.location !== 'granted') {
                    await Geolocation.requestPermissions();
                }
                const position = await Geolocation.getCurrentPosition({
                    enableHighAccuracy: true,
                    timeout: 5000
                });
                await fetchWeatherData(position.coords.latitude, position.coords.longitude);
            } else if (typeof navigator !== 'undefined' && navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    (pos) => fetchWeatherData(pos.coords.latitude, pos.coords.longitude),
                    (err) => {
                        console.warn('Web geolocation error:', err);
                        fetchWeatherData(23.8103, 90.4125);
                    },
                    { timeout: 5000 }
                );
            } else {
                await fetchWeatherData(23.8103, 90.4125);
            }
        } catch (error) {
            console.warn('Location error caught silently:', error);
            await fetchWeatherData(23.8103, 90.4125); // Dhaka Fallback
        }
    };

    useEffect(() => { detectLocation(); }, []);

    const getWeatherIcon = (code, size = 60, colorClass = "") => {
        const props = { size, className: `transition-all duration-500 ${colorClass}`, strokeWidth: 1.5 };
        if (code === 0) return <Sun {...props} className={`text-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.5)] ${colorClass}`} />;
        if (code <= 3) return <Cloud {...props} className={`text-blue-300 drop-shadow-[0_0_15px_rgba(147,197,253,0.5)] ${colorClass}`} />;
        if (code <= 48) return <Cloud {...props} className={`text-gray-400 ${colorClass}`} />;
        if (code <= 65) return <CloudRain {...props} className={`text-blue-400 drop-shadow-[0_0_15px_rgba(96,165,250,0.5)] ${colorClass}`} />;
        return <CloudLightning {...props} className={`text-yellow-300 drop-shadow-[0_0_15px_rgba(253,224,71,0.5)] ${colorClass}`} />;
    };

    const getBgStyle = useMemo(() => {
        if (weather.code === 0) return 'from-blue-400 to-blue-600 dark:from-blue-900 dark:to-slate-900';
        if (weather.code <= 3) return 'from-sky-400 to-sky-600 dark:from-sky-900 dark:to-slate-900';
        if (weather.code <= 65) return 'from-slate-400 to-slate-600 dark:from-slate-800 dark:to-slate-900';
        return 'from-indigo-600 to-slate-800 dark:from-indigo-950 dark:to-slate-950';
    }, [weather.code]);

    const isRaining = weather.rain > 30;

    const t = {
        bn: {
            hourlyUpdate: 'আজকের আবহাওয়ার আপডেট',
            precip: 'বৃষ্টির সম্ভাবনা',
            humidity: 'আর্দ্রতা',
            wind: 'বাতাস',
            rainAlert: 'আজ বৃষ্টি হতে পারে, সাথে ছাতা রাখুন!',
            loading: 'লোড হচ্ছে...',
            refresh: 'রিফ্রেশ',
            realtime: 'রিয়েল-টাইম আপডেট'
        },
        en: {
            hourlyUpdate: 'Today\'s Weather Update',
            precip: 'Precipitation',
            humidity: 'Humidity',
            wind: 'Wind',
            rainAlert: 'It might rain today, keep an umbrella!',
            loading: 'Loading...',
            refresh: 'Refresh',
            realtime: 'Real-time update'
        }
    }[language];

    return (
        <div className="max-w-md mx-auto space-y-6 pb-32 fade-in">
            {/* Current Weather Card */}
            <motion.div 
                layout
                className={`relative p-8 rounded-[3rem] overflow-hidden transition-all duration-700 border-4 border-white/20 shadow-2xl bg-gradient-to-br ${getBgStyle} text-white`}
            >
                {/* Dynamic Background Elements */}
                <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-3xl -mr-24 -mt-24"></div>
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/10 rounded-full blur-3xl -ml-24 -mb-24"></div>

                <div className="relative z-10">
                    <div className="flex justify-between items-start mb-12">
                        <div className="space-y-1">
                            <div className="flex items-center space-x-2 bg-white/20 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/20 shadow-lg">
                                <Navigation size={14} className="text-white fill-white animate-pulse" />
                                <span className="text-xs font-black uppercase tracking-widest">{weather.district}</span>
                            </div>
                            <p className="text-[10px] text-white/60 font-bold ml-1 uppercase tracking-tighter">{t.realtime}</p>
                        </div>
                        <button
                            onClick={detectLocation}
                            className="p-3 rounded-2xl bg-white/20 hover:bg-white/30 transition-all border border-white/20 backdrop-blur-md shadow-lg active:scale-95"
                        >
                            <RefreshCw size={20} className={`${loading ? 'animate-spin' : ''} text-white`} />
                        </button>
                    </div>

                    <div className="flex flex-col items-center mb-12">
                        <motion.div 
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            className="mb-6 drop-shadow-2xl"
                        >
                            {getWeatherIcon(weather.code, 140, "text-white drop-shadow-2xl")}
                        </motion.div>
                        <div className="text-center">
                            <div className="flex items-start justify-center">
                                <span className="text-9xl font-black tracking-tighter drop-shadow-2xl">
                                    {language === 'bn' ? toBengaliNumber(weather.temp) : weather.temp}
                                </span>
                                <span className="text-5xl font-bold mt-4">°</span>
                            </div>
                            <p className="text-lg font-black uppercase tracking-[0.4em] text-white/80 mt-2">{weather.condition}</p>
                        </div>
                    </div>

                    {/* Rain Alert */}
                    <AnimatePresence>
                        {isRaining && (
                            <motion.div 
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                className="mb-8 p-4 rounded-3xl bg-white/20 border border-white/30 backdrop-blur-md flex items-center space-x-4 shadow-xl"
                            >
                                <div className="p-3 bg-white/20 rounded-2xl">
                                    <Umbrella size={24} className="text-white animate-bounce" />
                                </div>
                                <p className="text-sm font-black tracking-tight">{t.rainAlert}</p>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="grid grid-cols-3 gap-3">
                        {[
                            { icon: Wind, val: weather.wind, unit: 'km/h', label: t.wind },
                            { icon: Droplets, val: weather.humidity, unit: '%', label: t.humidity },
                            { icon: CloudRain, val: weather.rain, unit: '%', label: t.precip }
                        ].map((item, idx) => (
                            <div key={idx} className="flex flex-col items-center p-5 rounded-3xl bg-white/10 border border-white/10 backdrop-blur-sm hover:bg-white/20 transition-colors">
                                <item.icon size={24} className="text-white/80 mb-2" />
                                <span className="text-base font-black">
                                    {language === 'bn' ? toBengaliNumber(item.val) : item.val}
                                    <span className="text-[10px] ml-0.5 opacity-60">{item.unit}</span>
                                </span>
                                <span className="text-[9px] uppercase tracking-wider font-bold text-white/50 mt-1 text-center">{item.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </motion.div>

            {/* Hourly Forecast Section */}
            <div className="space-y-4">
                <div className="flex items-center justify-between px-4">
                    <h3 className="text-sm font-black text-emerald-800 dark:text-emerald-400 uppercase tracking-widest flex items-center space-x-2">
                        <Clock size={16} />
                        <span>{t.hourlyUpdate}</span>
                    </h3>
                </div>
                
                <div className="flex overflow-x-auto no-scrollbar space-x-3 px-2 pb-4">
                    {weather.hourly.map((item, idx) => (
                        <div 
                            key={idx}
                            className="flex-shrink-0 w-28 p-5 rounded-[2.5rem] bg-white dark:bg-gray-800 border border-emerald-50 dark:border-gray-700 shadow-xl shadow-emerald-100/30 dark:shadow-none flex flex-col items-center space-y-3 transition-transform hover:scale-105"
                        >
                            <span className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-tighter whitespace-nowrap">
                                {item.time}
                            </span>
                            <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl">
                                {getWeatherIcon(item.code, 30)}
                            </div>
                            <div className="text-center">
                                <span className="text-xl font-black text-gray-800 dark:text-white">
                                    {language === 'bn' ? toBengaliNumber(item.temp) : item.temp}°
                                </span>
                                <div className="flex items-center justify-center space-x-1 text-[8px] font-bold text-blue-500 mt-1">
                                    <CloudRain size={8} />
                                    <span>{language === 'bn' ? toBengaliNumber(item.prob) : item.prob}%</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Weather;
