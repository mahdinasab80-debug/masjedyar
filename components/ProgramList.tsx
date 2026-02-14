
import React, { useState, useMemo } from 'react';
import { Program, SubTask, UserRole, TaskAssignment, Attendance } from '../types';
import { Button } from './Button';

interface ProgramListProps {
  programs: Program[];
  role: UserRole;
  knownVolunteers: string[];
  onVolunteer: (programId: string, taskId: string, volunteerName: string, scheduledTime: string, duration: number) => void;
  onAttend: (programId: string, userName: string, date: string) => void;
  onCancelVolunteer: (programId: string, taskId: string) => void;
  onDeleteProgram: (programId: string) => void;
  onToggleTaskCompletion: (programId: string, taskId: string) => void;
  onUpdateReminder: (programId: string, taskId: string, reminder: string | undefined) => void;
}

export const ProgramList: React.FC<ProgramListProps> = ({ 
  programs, 
  role, 
  onVolunteer, 
  onAttend,
  onDeleteProgram,
  onToggleTaskCompletion,
}) => {
  const [openAssignId, setOpenAssignId] = useState<string | null>(null);
  const [openAttendId, setOpenAttendId] = useState<string | null>(null);
  const [activeDatePicker, setActiveDatePicker] = useState<string | null>(null);
  const [activeAttendDatePicker, setActiveAttendDatePicker] = useState<string | null>(null);
  
  const [volunteerInputs, setVolunteerInputs] = useState<{[key: string]: {name: string, date: string, hour: string, min: string, durationHour: string, durationMin: string}}>({});
  const [attendInputs, setAttendInputs] = useState<{[key: string]: {name: string, date: string}}>({});

  const now = new Date();
  const shamsiMonthInfo = useMemo(() => {
    const monthName = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { month: 'long' }).format(now);
    const year = new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn', { year: 'numeric' }).format(now);
    const monthNum = parseInt(new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn', { month: 'numeric' }).format(now));
    const dayOfMonth = parseInt(new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn', { day: 'numeric' }).format(now));
    
    let daysCount = monthNum <= 6 ? 31 : (monthNum === 12 ? 29 : 30);
    
    // محاسبه آفست روز اول ماه
    const firstDayDate = new Date(now);
    firstDayDate.setDate(firstDayDate.getDate() - (dayOfMonth - 1));
    const jsDay = firstDayDate.getDay();
    const shamsiDayMap: Record<number, number> = { 6: 0, 0: 1, 1: 2, 2: 3, 3: 4, 4: 5, 5: 6 };
    
    return { monthName, year, daysCount, monthNum, firstDayOffset: shamsiDayMap[jsDay] };
  }, []);

  const handleInputChange = (taskId: string, field: string, value: string) => {
    setVolunteerInputs(prev => ({
      ...prev,
      [taskId]: {
        ...(prev[taskId] || { name: '', date: '', hour: '12', min: '00', durationHour: '0', durationMin: '30' }),
        [field]: value
      }
    }));
  };

  const handleAttendInputChange = (progId: string, field: string, value: string) => {
    setAttendInputs(prev => ({
      ...prev,
      [progId]: {
        ...(prev[progId] || { name: '', date: '' }),
        [field]: value
      }
    }));
  };

  const selectDate = (taskId: string, day: number) => {
    const formatted = `${shamsiMonthInfo.year}/${shamsiMonthInfo.monthNum.toString().padStart(2, '0')}/${day.toString().padStart(2, '0')}`;
    handleInputChange(taskId, 'date', formatted);
    setActiveDatePicker(null);
  };

  const selectAttendDate = (progId: string, day: number) => {
    const formatted = `${shamsiMonthInfo.year}/${shamsiMonthInfo.monthNum.toString().padStart(2, '0')}/${day.toString().padStart(2, '0')}`;
    handleAttendInputChange(progId, 'date', formatted);
    setActiveAttendDatePicker(null);
  };

  const handleVolunteerAction = (program: Program, task: SubTask) => {
    const input = volunteerInputs[task.id];
    if (!input?.name || !input?.date) {
      alert('لطفاً نام و تاریخ حضور را مشخص کنید.');
      return;
    }
    const totalDuration = (parseInt(input.durationHour) * 60) + parseInt(input.durationMin);
    const scheduledTime = `${input.date} ${input.hour}:${input.min}`;
    onVolunteer(program.id, task.id, input.name, scheduledTime, totalDuration);
    setOpenAssignId(null);
  };

  const handleAttendAction = (programId: string) => {
    const input = attendInputs[programId];
    if (!input?.name || !input?.date) {
      alert('لطفاً نام و تاریخ شرکت را مشخص کنید.');
      return;
    }
    onAttend(programId, input.name, input.date);
    setOpenAttendId(null);
  };

  const categoryLabels = {
    occasion: { label: 'مناسبتی', color: 'bg-primary-100 text-primary-700' },
    regular: { label: 'دائمی/هفتگی', color: 'bg-amber-100 text-amber-700' },
    course: { label: 'آموزشی/دوره', color: 'bg-blue-100 text-blue-700' }
  };

  const weekdaysShort = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];

  return (
    <div className="space-y-6">
      {programs.length === 0 && (
        <div className="text-center py-20 bg-white rounded-3xl border border-gray-100">
          <p className="text-sm text-gray-400 font-bold italic">هنوز برنامه‌ای تعریف نشده است.</p>
        </div>
      )}
      {programs.map((program) => (
        <div key={program.id} className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden animate-fade-in group hover:border-primary-100 transition-colors">
          <div className="p-6 border-b border-gray-100 bg-gray-50/30">
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <span className={`text-[8px] font-black px-2 py-0.5 rounded-full ${categoryLabels[program.category].color}`}>
                    {categoryLabels[program.category].label}
                  </span>
                  <h2 className="text-lg font-black text-gray-900 leading-none">{program.title}</h2>
                </div>
                <div className="flex gap-4 text-[10px] text-gray-500 font-black">
                   <span className="flex items-center gap-1">📅 {program.date}</span>
                   {program.endDate && <span className="flex items-center gap-1">🔚 {program.endDate}</span>}
                   <span className="flex items-center gap-1">⏰ {program.time}</span>
                </div>
              </div>
              {role === UserRole.ADMIN && (
                <button onClick={() => onDeleteProgram(program.id)} className="text-gray-200 hover:text-red-500 p-2 transition-all hover:bg-red-50 rounded-xl"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg></button>
              )}
            </div>
          </div>

          <div className="p-6 space-y-4">
             {(role === UserRole.ADMIN || role === UserRole.VOLUNTEER) && program.subTasks.map(task => {
                const isAssignOpen = openAssignId === task.id;
                const taskInput = volunteerInputs[task.id] || { name: '', date: program.date, hour: '12', min: '00', durationHour: '0', durationMin: '30' };

                return (
                  <div key={task.id} className="p-4 rounded-2xl border border-gray-50 bg-white shadow-sm hover:border-primary-100 transition-all">
                     <div className="flex items-start gap-4">
                        <input type="checkbox" disabled={role !== UserRole.ADMIN} checked={task.isCompleted} onChange={() => onToggleTaskCompletion(program.id, task.id)} className="mt-1 w-5 h-5 rounded-lg accent-primary-600 cursor-pointer" />
                        <div className="flex-1">
                           <h3 className={`text-sm font-black ${task.isCompleted ? 'text-gray-300 line-through' : 'text-gray-800'}`}>{task.title}</h3>
                           <div className="mt-2 flex flex-wrap gap-1">
                              {task.assignments.map((ass, i) => (
                                <div key={i} className="bg-primary-50 text-[9px] text-primary-700 px-2 py-1 rounded-lg border border-primary-100 font-bold">
                                  👤 {ass.user} | 🕒 {ass.scheduledTime}
                                </div>
                              ))}
                           </div>

                           {!task.isCompleted && !isAssignOpen && role === UserRole.VOLUNTEER && (
                             <button onClick={() => setOpenAssignId(task.id)} className="mt-3 text-[10px] font-black text-primary-600 flex items-center gap-1 hover:underline">🤝 قبول نوبت همکاری</button>
                           )}

                           {isAssignOpen && (
                             <div className="mt-4 p-5 bg-gray-50 rounded-2xl border border-gray-100 space-y-4 animate-scale-up relative">
                                <div className="grid grid-cols-2 gap-3">
                                   <div className="col-span-2">
                                      <label className="text-[9px] font-black text-gray-400 mb-1 block">نام داوطلب</label>
                                      <input type="text" value={taskInput.name} onChange={e => handleInputChange(task.id, 'name', e.target.value)} className="w-full px-4 py-2 text-xs rounded-xl outline-none shadow-sm border-none font-bold" placeholder="نام خود را وارد کنید" />
                                   </div>
                                   <div className="relative">
                                      <label className="text-[9px] font-black text-gray-400 mb-1 block">تاریخ حضور</label>
                                      <button type="button" onClick={() => setActiveDatePicker(activeDatePicker === task.id ? null : task.id)} className="w-full px-3 py-2 text-xs rounded-xl outline-none bg-white shadow-sm flex items-center justify-between border border-gray-50 hover:bg-gray-100 transition-colors">
                                        <span className="font-bold">{taskInput.date || 'انتخاب'}</span>
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                      </button>
                                      {activeDatePicker === task.id && (
                                        <div className="absolute top-full right-0 left-0 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 p-4 z-50 animate-scale-up w-[240px]">
                                           <div className="grid grid-cols-7 gap-1 text-center mb-2">
                                              {weekdaysShort.map(w => <div key={w} className="text-[8px] font-black text-gray-300">{w}</div>)}
                                           </div>
                                           <div className="grid grid-cols-7 gap-1">
                                              {Array.from({ length: shamsiMonthInfo.firstDayOffset }).map((_, i) => <div key={i} />)}
                                              {Array.from({ length: shamsiMonthInfo.daysCount }, (_, i) => i + 1).map(d => (
                                                <button key={d} onClick={() => selectDate(task.id, d)} className="aspect-square flex items-center justify-center text-[10px] font-black rounded-lg hover:bg-primary-500 hover:text-white transition-all border border-gray-50">{new Intl.NumberFormat('fa-IR').format(d)}</button>
                                              ))}
                                           </div>
                                        </div>
                                      )}
                                   </div>
                                   <div className="flex gap-1">
                                      <div className="flex-1"><label className="text-[9px] font-black text-gray-400 mb-1 block">ساعت</label><select value={taskInput.hour} onChange={e => handleInputChange(task.id, 'hour', e.target.value)} className="w-full px-1 py-2 text-xs rounded-xl outline-none bg-white shadow-sm border-none font-bold">{Array.from({length: 24}, (_, i) => <option key={i} value={i.toString().padStart(2, '0')}>{i}</option>)}</select></div>
                                      <div className="flex-1"><label className="text-[9px] font-black text-gray-400 mb-1 block">دقیقه</label><select value={taskInput.min} onChange={e => handleInputChange(task.id, 'min', e.target.value)} className="w-full px-1 py-2 text-xs rounded-xl outline-none bg-white shadow-sm border-none font-bold">{['00', '15', '30', '45'].map(m => <option key={m} value={m}>{m}</option>)}</select></div>
                                   </div>
                                </div>
                                <div className="flex gap-2 pt-2">
                                   <Button className="flex-1 !py-2.5 !text-[10px] shadow-md" onClick={() => handleVolunteerAction(program, task)}>تایید همکاری</Button>
                                   <Button variant="ghost" className="flex-1 !py-2.5 !text-[10px]" onClick={() => setOpenAssignId(null)}>لغو</Button>
                                </div>
                             </div>
                           )}
                        </div>
                     </div>
                  </div>
                );
             })}

             {(role === UserRole.ADMIN || role === UserRole.PARTICIPANT) && (
               <div className="pt-4 border-t border-gray-50">
                  <div className="flex items-center justify-between mb-4 px-1">
                    <span className="text-[11px] font-black text-gray-500">شرکت‌کنندگان ({program.attendees.length} نفر)</span>
                    {role === UserRole.PARTICIPANT && !openAttendId && (
                      <button onClick={() => setOpenAttendId(program.id)} className="text-[11px] font-black text-blue-600 flex items-center gap-1.5 hover:bg-blue-50 px-3 py-1.5 rounded-full transition-colors">🙋 اعلام حضور در برنامه</button>
                    )}
                  </div>

                  {openAttendId === program.id && (
                    <div className="mb-6 p-5 bg-blue-50 rounded-2xl border border-blue-100 space-y-4 animate-scale-up relative shadow-inner">
                       <div className="grid grid-cols-2 gap-3">
                          <div className="col-span-2">
                             <label className="text-[9px] font-black text-blue-700 mb-1 block">نام کامل شما</label>
                             <input type="text" value={attendInputs[program.id]?.name || ''} onChange={e => handleAttendInputChange(program.id, 'name', e.target.value)} className="w-full px-4 py-2.5 text-xs rounded-xl outline-none border-none shadow-sm font-black" placeholder="مثلاً: محمد حسینی" />
                          </div>
                          <div className="col-span-2 relative">
                             <label className="text-[9px] font-black text-blue-700 mb-1 block">تاریخ حضور</label>
                             <button type="button" onClick={() => setActiveAttendDatePicker(activeAttendDatePicker === program.id ? null : program.id)} className="w-full px-4 py-2.5 text-xs rounded-xl outline-none bg-white shadow-sm flex items-center justify-between border border-blue-100 hover:bg-gray-50">
                                <span className="font-black">{attendInputs[program.id]?.date || 'انتخاب تاریخ'}</span>
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                             </button>
                             {activeAttendDatePicker === program.id && (
                               <div className="absolute top-full right-0 left-0 mt-2 bg-white rounded-2xl shadow-2xl border border-blue-100 p-4 z-50 animate-scale-up w-[240px]">
                                  <div className="grid grid-cols-7 gap-1 text-center mb-2">
                                     {weekdaysShort.map(w => <div key={w} className="text-[8px] font-black text-gray-300">{w}</div>)}
                                  </div>
                                  <div className="grid grid-cols-7 gap-1">
                                     {Array.from({ length: shamsiMonthInfo.firstDayOffset }).map((_, i) => <div key={i} />)}
                                     {Array.from({ length: shamsiMonthInfo.daysCount }, (_, i) => i + 1).map(d => (
                                       <button key={d} onClick={() => selectAttendDate(program.id, d)} className="aspect-square flex items-center justify-center text-[10px] font-black rounded-lg hover:bg-blue-600 hover:text-white transition-all border border-gray-50">{new Intl.NumberFormat('fa-IR').format(d)}</button>
                                     ))}
                                  </div>
                               </div>
                             )}
                          </div>
                       </div>
                       <div className="flex gap-2">
                          <Button className="flex-1 !py-3 !text-[11px] !bg-blue-600 shadow-lg shadow-blue-100" onClick={() => handleAttendAction(program.id)}>ثبت نهایی حضور</Button>
                          <Button variant="ghost" className="flex-1 !py-3 !text-[11px] !text-blue-500" onClick={() => setOpenAttendId(null)}>لغو</Button>
                       </div>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {program.attendees.map((at, i) => (
                      <span key={i} className="bg-blue-50 text-[9px] text-blue-700 px-3 py-1.5 rounded-full border border-blue-100 font-black shadow-sm">
                        📍 {at.user} ({at.date})
                      </span>
                    ))}
                    {!program.attendees.length && <span className="text-[10px] text-gray-300 font-black italic px-1">هنوز کسی اعلام حضور نکرده است.</span>}
                  </div>
               </div>
             )}
          </div>
        </div>
      ))}
    </div>
  );
};
