
import React, { useState, useMemo } from 'react';

export const ShamsiCalendar: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const now = new Date();

  // نمایش تاریخ امروز به حروف
  const todayText = useMemo(() => new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    weekday: 'long'
  }).format(now), []);

  // استخراج اطلاعات ماه جاری
  const { monthName, year, daysCount, currentDay, firstDayWeekday } = useMemo(() => {
    const f = (options: Intl.DateTimeFormatOptions) => 
      new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn', options).format(now);
    
    const d = parseInt(f({ day: 'numeric' }));
    const m = parseInt(f({ month: 'numeric' }));
    const y = f({ year: 'numeric' });
    const mName = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { month: 'long' }).format(now);
    
    let count = m <= 6 ? 31 : (m === 12 ? 29 : 30);
    
    // محاسبه روز اول ماه جاری
    const firstDayDate = new Date(now.getTime());
    firstDayDate.setDate(firstDayDate.getDate() - (d - 1));
    
    // تبدیل روز هفته میلادی به شمسی (شنبه = 0)
    // JS: 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
    const jsDay = firstDayDate.getDay();
    const map: Record<number, number> = { 6: 0, 0: 1, 1: 2, 2: 3, 3: 4, 4: 5, 5: 6 };
    
    return { 
      monthName: mName, 
      year: y, 
      daysCount: count, 
      currentDay: d, 
      firstDayWeekday: map[jsDay] 
    };
  }, []);

  const weekdays = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 mb-6 overflow-hidden transition-all duration-300">
      <div 
        className="p-5 flex items-center justify-between cursor-pointer hover:bg-gray-50 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex flex-col items-center justify-center border border-emerald-100">
            <span className="text-[9px] font-black text-emerald-600 leading-none">{monthName}</span>
            <span className="text-xl font-black text-emerald-700 leading-tight">{currentDay}</span>
          </div>
          <div>
            <h3 className="font-bold text-gray-900 text-sm">{todayText}</h3>
            <p className="text-[10px] text-gray-400 font-bold">نمایش تقویم ماه</p>
          </div>
        </div>
        <div className={`text-gray-300 transition-transform ${isExpanded ? 'rotate-180' : ''}`}>
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </div>
      </div>

      {isExpanded && (
        <div className="px-5 pb-6 animate-fade-in">
          <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
            <div className="grid grid-cols-7 gap-1 text-center mb-2">
              {weekdays.map(w => <div key={w} className="text-[10px] font-black text-gray-400 py-1">{w}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: firstDayWeekday }).map((_, i) => <div key={`empty-${i}`} />)}
              {Array.from({ length: daysCount }, (_, i) => i + 1).map(d => (
                <div 
                  key={d} 
                  className={`aspect-square flex items-center justify-center text-xs rounded-xl font-bold transition-all ${
                    d === currentDay 
                    ? 'bg-emerald-600 text-white shadow-lg' 
                    : 'bg-white text-gray-600 border border-transparent'
                  }`}
                >
                  {new Intl.NumberFormat('fa-IR').format(d)}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
