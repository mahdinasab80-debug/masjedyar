
import React, { useState, useEffect } from 'react';
import { Button } from './Button';

export const PrayerTimes: React.FC = () => {
  const [location, setLocation] = useState<string>('تهران');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [loading, setLoading] = useState(false);

  // در یک نسخه کامل‌تر، اینجا می‌توان از سرویس Gemini برای گرفتن اوقات دقیق استفاده کرد
  const times = [
    { name: 'اذان صبح', time: '۰۴:۴۵', icon: '🌅' },
    { name: 'طلوع آفتاب', time: '۰۶:۱۲', icon: '☀️' },
    { name: 'اذان ظهر', time: '۱۲:۱۰', icon: '☀️' },
    { name: 'اذان مغرب', time: '۱۸:۴۵', icon: '🌙' },
    { name: 'نیمه‌شب', time: '۲۳:۲۰', icon: '🌌' },
  ];

  const handleRefreshLocation = () => {
    setLoading(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((position) => {
        // در اینجا می‌توان مختصات را به Gemini داد تا نام شهر و اوقات را برگرداند
        console.log(position.coords.latitude, position.coords.longitude);
        setTimeout(() => {
          setLocation('موقعیت فعلی شما');
          setLoading(false);
        }, 1500);
      }, () => {
        alert('دسترسی به موقعیت مکانی داده نشد.');
        setLoading(false);
      });
    }
  };

  return (
    <div className={`bg-white rounded-3xl shadow-sm border border-gray-100 mb-6 transition-all duration-300 overflow-hidden ${isCollapsed ? 'max-h-16' : 'max-h-64'}`}>
      <div className="p-4 flex justify-between items-center border-b border-gray-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center text-primary-600">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
             </svg>
          </div>
          <h3 className="font-bold text-gray-800 text-sm">اوقات شرعی</h3>
          <button 
            onClick={handleRefreshLocation}
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full transition-all ${loading ? 'bg-gray-100 text-gray-400 animate-pulse' : 'bg-primary-50 text-primary-600 hover:bg-primary-100'}`}
          >
            {loading ? 'در حال بازیابی...' : location}
          </button>
        </div>
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="text-gray-400 hover:text-gray-600 p-1"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 transition-transform ${isCollapsed ? 'rotate-180' : ''}`} viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
      
      {!isCollapsed && (
        <div className="p-4 flex gap-3 overflow-x-auto pb-4 custom-scrollbar">
          {times.map((t, i) => (
            <div key={i} className="flex-shrink-0 bg-gray-50/50 rounded-2xl p-3 w-24 text-center border border-gray-100 hover:border-primary-300 transition-all hover:shadow-md">
              <span className="text-xl mb-1 block">{t.icon}</span>
              <span className="text-[9px] text-gray-400 block mb-1 font-bold">{t.name}</span>
              <span className="text-xs font-black text-gray-900">{t.time}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
