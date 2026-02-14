
import React, { useState, useMemo } from 'react';
import { SubTask, Program, ProgramCategory } from '../types';
import { Button } from './Button';
import { breakDownProgramWithAI } from '../services/geminiService';

interface CreateProgramFormProps {
  mosqueId: string;
  onClose: () => void;
  onSubmit: (program: Program) => void;
}

export const CreateProgramForm: React.FC<CreateProgramFormProps> = ({ mosqueId, onClose, onSubmit }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ProgramCategory>('occasion');
  const [date, setDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([]);
  const [hour, setHour] = useState('18');
  const [minute, setMinute] = useState('00');
  const [tasks, setTasks] = useState<(Omit<SubTask, 'id' | 'isCompleted' | 'assignments' | 'history'>)[]>([]);
  
  const [mTitle, setMTitle] = useState('');
  const [mHour, setMHour] = useState(0);
  const [mMin, setMMin] = useState(30);
  const [mDaysBefore, setMDaysBefore] = useState(0);
  
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState<'start' | 'end' | null>(null);
  const [viewDate, setViewDate] = useState(new Date());

  const handleAddTask = () => {
    if (!mTitle) return;
    const totalMinutes = (mHour * 60) + mMin;
    setTasks([...tasks, { 
      title: mTitle, 
      description: '', 
      totalMinutesRequired: totalMinutes,
      startDate: mDaysBefore > 0 ? `بازه ${mDaysBefore} روزه قبل` : undefined
    }]);
    setMTitle(''); setMHour(0); setMMin(30); setMDaysBefore(0);
  };

  const handleAiBreakdown = async () => {
    if (!title || !description) {
      alert('لطفاً ابتدا عنوان و توضیحات را وارد کنید.');
      return;
    }
    setIsAiLoading(true);
    try {
      const suggestedTasks = await breakDownProgramWithAI(title, description);
      const formattedTasks = suggestedTasks.map(st => ({
        title: st.title,
        description: st.description,
        totalMinutesRequired: parseInt(st.estimatedDuration) || 30
      }));
      setTasks(prev => [...prev, ...formattedTasks]);
    } catch (error) {
      alert('خطایی در هوش مصنوعی رخ داد.');
    } finally {
      setIsAiLoading(false);
    }
  };

  const toggleDay = (day: number) => {
    setDaysOfWeek(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) { alert('تاریخ شروع را انتخاب کنید.'); return; }
    
    const newProgram: Program = {
      id: crypto.randomUUID(),
      title,
      description,
      category,
      date,
      endDate: category === 'course' ? endDate : undefined,
      daysOfWeek: category === 'regular' ? daysOfWeek : undefined,
      time: `${hour}:${minute}`,
      mosqueId,
      attendees: [],
      subTasks: tasks.map(t => ({
        ...t,
        id: crypto.randomUUID(),
        description: t.description || '',
        isCompleted: false,
        assignments: [],
        history: [{ type: 'created', user: 'مدیر', timestamp: new Date().toISOString() }]
      }))
    };
    onSubmit(newProgram);
  };

  const shamsiMonthInfo = useMemo(() => {
    const monthName = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { month: 'long' }).format(viewDate);
    const year = new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn', { year: 'numeric' }).format(viewDate);
    const monthNum = parseInt(new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn', { month: 'numeric' }).format(viewDate));
    
    let daysCount = monthNum <= 6 ? 31 : (monthNum === 12 ? 29 : 30);
    
    // محاسبه آفست روز اول ماه برای تراز کردن تقویم
    const firstDayDate = new Date(viewDate.getTime());
    const currentDay = parseInt(new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn', { day: 'numeric' }).format(viewDate));
    firstDayDate.setDate(firstDayDate.getDate() - (currentDay - 1));
    const jsDay = firstDayDate.getDay();
    const map: Record<number, number> = { 6: 0, 0: 1, 1: 2, 2: 3, 3: 4, 4: 5, 5: 6 };

    return { monthName, year, daysCount, monthNum, firstDayOffset: map[jsDay] };
  }, [viewDate]);

  const changeMonth = (offset: number) => {
    const d = new Date(viewDate);
    d.setMonth(d.getMonth() + offset);
    setViewDate(d);
  };

  const selectDate = (day: number) => {
    const formatted = `${shamsiMonthInfo.year}/${shamsiMonthInfo.monthNum.toString().padStart(2, '0')}/${day.toString().padStart(2, '0')}`;
    if (isDatePickerOpen === 'start') setDate(formatted);
    else if (isDatePickerOpen === 'end') setEndDate(formatted);
    setIsDatePickerOpen(null);
  };

  const formatDateDisplay = (dateStr: string) => {
    if (!dateStr) return 'انتخاب تاریخ...';
    const parts = dateStr.split('/');
    // تبدیل تاریخ عددی به متنی برای زیبایی بیشتر
    const d = new Date(); // فقط برای تبدیل
    // توجه: تبدیل دقیق رشته شمسی به متن شمسی با Intl
    // چون فرمت ذخیره سازی YYYY/MM/DD است، مستقیم نمایش می‌دهیم یا از پارت‌ها استفاده می‌کنیم
    const months = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
    return `${parseInt(parts[2])} ${months[parseInt(parts[1]) - 1]} ${parts[0]}`;
  };

  const weekDaysFarsi = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-2xl max-h-[95vh] flex flex-col overflow-hidden animate-scale-up border border-gray-100">
        <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/30">
          <div>
            <h2 className="text-xl font-black text-gray-900">تعریف مراسم جدید</h2>
            <p className="text-[10px] text-gray-400 font-bold mt-1">اطلاعات زمان‌بندی و وظایف اجرایی</p>
          </div>
          <button onClick={onClose} className="text-gray-400 p-2.5 hover:bg-white rounded-2xl transition-all shadow-sm">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        
        <div className="p-8 overflow-y-auto space-y-8 flex-1 custom-scrollbar">
           <div className="flex gap-2 p-1.5 bg-gray-100/50 rounded-2xl border border-gray-100">
              {(['occasion', 'regular', 'course'] as ProgramCategory[]).map(cat => (
                <button 
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`flex-1 py-3 text-[10px] font-black rounded-xl transition-all ${category === cat ? 'bg-white text-emerald-600 shadow-md' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  {cat === 'occasion' ? 'مناسبتی' : cat === 'regular' ? 'دائمی/هفتگی' : 'آموزشی/دوره'}
                </button>
              ))}
           </div>

           <div className="space-y-6">
              <div>
                <label className="block text-[11px] font-black text-gray-500 mb-2 mr-1">عنوان برنامه</label>
                <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-emerald-50 outline-none text-sm font-black placeholder-gray-300 transition-all" placeholder="مثلاً: جشن میلاد نور یا کلاس نهج‌البلاغه" />
              </div>

              <div className={`grid gap-4 ${category === 'course' ? 'grid-cols-2' : 'grid-cols-1 md:grid-cols-2'}`}>
                <div className="relative flex flex-col">
                  <label className="block text-[11px] font-black text-gray-500 mb-2 mr-1">
                    {category === 'course' ? 'تاریخ شروع' : 'تاریخ برگزاری'}
                  </label>
                  <div 
                    onClick={() => setIsDatePickerOpen('start')} 
                    className="w-full px-5 py-4 bg-gray-50 rounded-2xl flex items-center justify-between cursor-pointer hover:bg-gray-100 transition-all group min-h-[56px]"
                  >
                    <span className="text-xs font-black text-gray-700">{formatDateDisplay(date)}</span>
                    <span className="text-emerald-500 group-hover:scale-110 transition-transform">📅</span>
                  </div>
                </div>

                {category === 'course' ? (
                  <div className="relative flex flex-col">
                    <label className="block text-[11px] font-black text-gray-500 mb-2 mr-1">تاریخ پایان</label>
                    <div 
                      onClick={() => setIsDatePickerOpen('end')} 
                      className="w-full px-5 py-4 bg-gray-50 rounded-2xl flex items-center justify-between cursor-pointer hover:bg-gray-100 transition-all group min-h-[56px]"
                    >
                      <span className="text-xs font-black text-gray-700">{formatDateDisplay(endDate)}</span>
                      <span className="text-emerald-500 group-hover:scale-110 transition-transform">🏁</span>
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-[11px] font-black text-gray-500 mb-2 mr-1">ساعت شروع</label>
                    <div className="flex gap-2">
                       <select value={hour} onChange={e => setHour(e.target.value)} className="flex-1 px-4 py-4 bg-gray-50 border-none rounded-2xl outline-none text-xs font-black cursor-pointer hover:bg-gray-100 transition-all">
                          {Array.from({length: 24}, (_, i) => i.toString().padStart(2, '0')).map(h => <option key={h} value={h}>{h}</option>)}
                       </select>
                       <span className="flex items-center text-gray-300">:</span>
                       <select value={minute} onChange={e => setMinute(e.target.value)} className="flex-1 px-4 py-4 bg-gray-50 border-none rounded-2xl outline-none text-xs font-black cursor-pointer hover:bg-gray-100 transition-all">
                          {['00', '15', '30', '45'].map(m => <option key={m} value={m}>{m}</option>)}
                       </select>
                    </div>
                  </div>
                )}
              </div>

              {category === 'regular' && (
                <div className="p-5 bg-gray-50 rounded-3xl border border-gray-100">
                   <label className="block text-[11px] font-black text-gray-500 mb-4 text-center">روزهای تکرار در هفته</label>
                   <div className="flex justify-between gap-1">
                      {weekDaysFarsi.map((day, idx) => (
                        <button key={idx} type="button" onClick={() => toggleDay(idx)} className={`w-10 h-10 rounded-xl text-[10px] font-black transition-all ${daysOfWeek.includes(idx) ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-100' : 'bg-white text-gray-300 border border-gray-100 hover:border-emerald-200'}`}>
                          {day}
                        </button>
                      ))}
                   </div>
                </div>
              )}
           </div>

           <div className="pt-8 border-t border-gray-100 space-y-6">
              <div className="flex justify-between items-center px-1">
                <h3 className="text-sm font-black text-gray-900">📋 چک‌لیست وظایف اجرایی</h3>
                <button type="button" onClick={handleAiBreakdown} disabled={isAiLoading} className="text-[10px] font-black px-4 py-2 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-100 hover:bg-emerald-100 transition-all flex items-center gap-2">
                  {isAiLoading ? 'در حال پردازش...' : '✨ پیشنهاد هوشمند وظایف'}
                </button>
              </div>

              <div className="bg-emerald-50/50 p-6 rounded-[2rem] space-y-4 border border-emerald-100 shadow-inner">
                 <input type="text" value={mTitle} onChange={e => setMTitle(e.target.value)} placeholder="مثلاً: هماهنگی سخنران یا خرید پذیرایی" className="w-full px-5 py-3.5 text-xs bg-white border-none rounded-2xl outline-none font-black shadow-sm placeholder-gray-300" />
                 <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col">
                       <span className="text-[9px] font-black text-emerald-700 mb-2 mr-1">زمان تخمینی</span>
                       <div className="flex gap-1">
                          <select value={mHour} onChange={e => setMHour(parseInt(e.target.value))} className="flex-1 px-3 py-2 text-[10px] border-none rounded-xl outline-none bg-white font-black shadow-sm">
                             {Array.from({length: 10}, (_, i) => <option key={i} value={i}>{i} ساعت</option>)}
                          </select>
                          <select value={mMin} onChange={e => setMMin(parseInt(e.target.value))} className="flex-1 px-3 py-2 text-[10px] border-none rounded-xl outline-none bg-white font-black shadow-sm">
                             {[0, 15, 30, 45].map(m => <option key={m} value={m}>{m} دقیقه</option>)}
                          </select>
                       </div>
                    </div>
                    <div className="flex flex-col">
                       <span className="text-[9px] font-black text-emerald-700 mb-2 mr-1">زمان شروع کار</span>
                       <select value={mDaysBefore} onChange={e => setMDaysBefore(parseInt(e.target.value))} className="w-full px-3 py-2 text-[10px] border-none rounded-xl outline-none bg-white font-black shadow-sm h-full">
                          {[0, 1, 2, 3, 5, 7, 14].map(d => <option key={d} value={d}>{d === 0 ? 'روز مراسم' : `${d} روز قبل`}</option>)}
                       </select>
                    </div>
                 </div>
                 <Button className="w-full !py-4 !text-[11px] !rounded-2xl shadow-lg shadow-emerald-100" onClick={handleAddTask}>+ افزودن وظیفه به لیست</Button>
              </div>
              
              <div className="space-y-3">
                {tasks.length === 0 && <p className="text-center py-6 text-[10px] text-gray-300 font-bold italic">لیست وظایف خالی است.</p>}
                {tasks.map((t, i) => (
                  <div key={i} className="flex justify-between items-center bg-white p-4 border border-gray-100 rounded-2xl shadow-sm animate-fade-in group hover:border-emerald-200 transition-colors">
                    <div>
                      <span className="text-xs font-black text-gray-800">{t.title}</span>
                      <div className="flex gap-2 mt-1.5">
                         <span className="text-[9px] bg-gray-50 text-gray-400 px-2 py-1 rounded-lg font-black">⏱️ {Math.floor(t.totalMinutesRequired / 60)}س و {t.totalMinutesRequired % 60}د</span>
                         {t.startDate && <span className="text-[9px] bg-amber-50 text-amber-600 px-2 py-1 rounded-lg font-black">📅 {t.startDate}</span>}
                      </div>
                    </div>
                    <button type="button" onClick={() => setTasks(tasks.filter((_, idx) => idx !== i))} className="text-gray-300 hover:text-red-500 transition-colors p-2"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                  </div>
                ))}
              </div>
           </div>
        </div>

        {isDatePickerOpen && (
          <div className="fixed inset-0 bg-white z-[60] p-8 flex flex-col animate-fade-in font-sans">
             <div className="flex justify-between items-center mb-10">
                <button onClick={() => changeMonth(-1)} className="p-3 bg-gray-50 rounded-2xl text-emerald-600 hover:bg-emerald-50 transition-colors font-black text-xs">« ماه قبل</button>
                <div className="text-center">
                  <h3 className="font-black text-xl text-gray-900 leading-none">{shamsiMonthInfo.monthName}</h3>
                  <span className="text-[10px] text-gray-400 font-black mt-2 block">{shamsiMonthInfo.year}</span>
                </div>
                <button onClick={() => changeMonth(1)} className="p-3 bg-gray-50 rounded-2xl text-emerald-600 hover:bg-emerald-50 transition-colors font-black text-xs">ماه بعد »</button>
             </div>
             
             <div className="grid grid-cols-7 gap-3 text-center mb-4">
               {weekDaysFarsi.map(w => <div key={w} className="text-[11px] font-black text-gray-300">{w}</div>)}
             </div>

             <div className="grid grid-cols-7 gap-3 flex-1 overflow-y-auto content-start">
                {Array.from({ length: shamsiMonthInfo.firstDayOffset }).map((_, i) => <div key={`empty-${i}`} />)}
                {Array.from({ length: shamsiMonthInfo.daysCount }, (_, i) => i + 1).map(d => (
                  <button 
                    key={d} 
                    onClick={() => selectDate(d)} 
                    className="aspect-square bg-white border border-gray-100 hover:bg-emerald-600 hover:text-white rounded-2xl text-sm font-black transition-all shadow-sm flex items-center justify-center"
                  >
                    {new Intl.NumberFormat('fa-IR').format(d)}
                  </button>
                ))}
             </div>
             
             <div className="pt-8 mt-auto border-t border-gray-100">
                <Button variant="ghost" className="w-full !py-4 !rounded-2xl font-black" onClick={() => setIsDatePickerOpen(null)}>بستن و انصراف</Button>
             </div>
          </div>
        )}

        <div className="p-8 border-t bg-gray-50/30 flex justify-end gap-4">
           <Button variant="ghost" className="!px-8 !py-4 !text-xs font-black" onClick={onClose}>لغو</Button>
           <Button onClick={handleSubmit} disabled={tasks.length === 0 || !title} className="!px-10 !py-4 !text-xs font-black shadow-xl shadow-emerald-100">ثبت و انتشار برنامه</Button>
        </div>
      </div>
    </div>
  );
};
