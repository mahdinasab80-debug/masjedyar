
import React, { useState, useEffect, useMemo } from 'react';
import { Mosque, Program, UserRole, MosqueMember, SubTask, TaskAssignment, Announcement, Attendance } from './types';
import { MosqueCard } from './components/MosqueCard';
import { ProgramList } from './components/ProgramList';
import { CreateProgramForm } from './components/CreateProgramForm';
import { CreateMosqueForm } from './components/CreateMosqueForm';
import { EditMosqueModal } from './components/EditMosqueModal';
import { ShareModal } from './components/ShareModal';
import { AdminAuthModal } from './components/AdminAuthModal';
import { Button } from './components/Button';
import { PrayerTimes } from './components/PrayerTimes';
import { ShamsiCalendar } from './components/ShamsiCalendar';
import { AIChatAssistant } from './components/AIChatAssistant';

const INITIAL_MOSQUES: Mosque[] = [
  { 
    id: '1', 
    name: 'مسجد جامع تهران', 
    city: 'تهران', 
    image: 'https://images.unsplash.com/photo-1519817650390-64a93db51149?auto=format&fit=crop&w=800&q=80', 
    adminPassword: '123', 
    members: [{ name: 'علی علوی', role: UserRole.ADMIN }],
    announcements: [
      { id: 'a1', title: 'جشن ولادت امام رضا (ع)', content: 'امروز بعد از نماز مغرب و عشا، همراه با پذیرایی و مولودی‌خوانی.', date: '۱۴۰۳/۰۳/۱۵', type: 'event' }
    ]
  },
  { 
    id: '2', 
    name: 'مسجد النبی (ص)', 
    city: 'مشهد مقدس', 
    image: 'https://images.unsplash.com/photo-1542667593-018676646876?auto=format&fit=crop&w=800&q=80', 
    adminPassword: '123', 
    members: [
      { name: 'حاج احمد رضایی', role: UserRole.ADMIN },
      { name: 'فاطمه حسینی', role: UserRole.VOLUNTEER },
      { name: 'امیر علی مرادی', role: UserRole.VOLUNTEER }
    ],
    announcements: [
      { id: 'a-nabi-1', title: 'فراخوان خادمین افتخاری چایخانه', content: 'علاقه‌مندان جهت همکاری در چایخانه حضرت در ایام میلاد به دفتر مسجد مراجعه کنند.', date: '۱۴۰۳/۰۴/۰۱', type: 'news' }
    ]
  }
];

const INITIAL_PROGRAMS: Program[] = [
  {
    id: 'p-demo-course',
    title: 'دوره آموزش قرائت سطح ۱',
    description: 'دوره جامع آموزش تجوید و روان‌خوانی قرآن کریم ویژه نوجوانان.',
    date: '۱۴۰۳/۰۷/۰۱',
    endDate: '۱۴۰۳/۰۹/۰۱',
    time: '۱۶:۰۰',
    mosqueId: '2',
    category: 'course',
    attendees: [],
    subTasks: [
      {
        id: 'st-c1',
        title: 'ثبت‌نام و حضور و غیاب',
        description: 'مدیریت لیست دانش‌آموزان در هر جلسه.',
        isCompleted: false,
        totalMinutesRequired: 600,
        assignments: [],
        history: []
      }
    ]
  },
  {
    id: 'p-demo-regular',
    title: 'دعای توسل هفتگی',
    description: 'مراسم هفتگی دعای توسل و ذکر اهل بیت (ع).',
    date: '۱۴۰۳/۰۱/۰۱',
    time: '۱۹:۰۰',
    mosqueId: '2',
    category: 'regular',
    daysOfWeek: [3],
    attendees: [],
    subTasks: [
      {
        id: 'st-r1',
        title: 'پذیرایی و چایخانه',
        description: 'آماده‌سازی چای و پذیرایی ساده.',
        isCompleted: false,
        totalMinutesRequired: 120,
        assignments: [],
        history: []
      }
    ]
  }
];

function App() {
  const [mosques, setMosques] = useState<Mosque[]>(INITIAL_MOSQUES);
  const [currentMosque, setCurrentMosque] = useState<Mosque | null>(null);
  const [selectedMosqueForRole, setSelectedMosqueForRole] = useState<Mosque | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [programs, setPrograms] = useState<Program[]>(INITIAL_PROGRAMS);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'programs' | 'chat' | 'admin'>('dashboard');
  
  const [isProgramModalOpen, setIsProgramModalOpen] = useState(false);
  const [isMosqueModalOpen, setIsMosqueModalOpen] = useState(false);
  const [isAdminAuthModalOpen, setIsAdminAuthModalOpen] = useState(false);
  const [isEditMosqueModalOpen, setIsEditMosqueModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  // PWA Install logic
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);

  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallBanner(true);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setShowInstallBanner(false);
    }
    setDeferredPrompt(null);
  };

  const filteredPrograms = useMemo(() => {
    if (!currentMosque) return [];
    return programs.filter(p => p.mosqueId === currentMosque.id);
  }, [programs, currentMosque]);

  const handleUpdateMosque = (updatedMosque: Mosque) => {
    setMosques(prev => prev.map(m => m.id === updatedMosque.id ? updatedMosque : m));
    setCurrentMosque(updatedMosque);
    setIsEditMosqueModalOpen(false);
  };

  const handleVolunteer = (programId: string, taskId: string, volunteerName: string, scheduledTime: string, duration: number) => {
    setPrograms(prev => prev.map(prog => prog.id === programId ? {
      ...prog,
      subTasks: prog.subTasks.map(t => t.id === taskId ? {
        ...t,
        assignments: [...t.assignments, { user: volunteerName, durationMinutes: duration, scheduledTime, shiftNumber: t.assignments.length + 1 }]
      } : t)
    } : prog));
  };

  const handleAttend = (programId: string, userName: string, date: string) => {
    setPrograms(prev => prev.map(prog => prog.id === programId ? {
      ...prog,
      attendees: [...prog.attendees, { user: userName, date }]
    } : prog));
  };

  const goBack = () => {
    if (activeTab !== 'dashboard') setActiveTab('dashboard');
    else { 
      setCurrentMosque(null); 
      setRole(null); 
    }
  };

  const selectRole = (chosenRole: UserRole) => {
    if (!selectedMosqueForRole) return;
    
    if (chosenRole === UserRole.ADMIN) {
      setIsAdminAuthModalOpen(true);
    } else {
      setRole(chosenRole);
      setCurrentMosque(selectedMosqueForRole);
      setSelectedMosqueForRole(null);
      setActiveTab('dashboard');
    }
  };

  if (!currentMosque) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center p-6 font-sans">
        <div className="text-center mt-12 mb-12 animate-fade-in">
          <div className="bg-emerald-600 w-20 h-20 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-xl rotate-3">
             <span className="text-4xl">🕌</span>
          </div>
          <h1 className="text-4xl font-black text-emerald-900 mb-2">مسجد یار</h1>
          <p className="text-gray-500 text-sm font-bold">مدیریت هوشمند و یاوری مساجد</p>
        </div>
        
        <div className="w-full max-w-md space-y-6">
           <div className="flex justify-between items-center px-2">
             <h2 className="font-black text-gray-800">مساجد اطراف شما</h2>
             <Button variant="ghost" className="!text-[10px] !px-3" onClick={() => setIsMosqueModalOpen(true)}>+ ثبت مسجد</Button>
           </div>
           {mosques.map(m => (
             <MosqueCard 
               key={m.id} 
               mosque={m} 
               onSelect={() => setSelectedMosqueForRole(m)} 
             />
           ))}

           {showInstallBanner && (
             <div className="bg-emerald-50 border border-emerald-100 rounded-3xl p-6 mt-10 animate-slide-up">
                <div className="flex items-center gap-4 mb-4">
                   <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-2xl shadow-sm">📱</div>
                   <div>
                      <h4 className="font-black text-emerald-900 text-sm">نصب نسخه اپلیکیشن</h4>
                      <p className="text-[10px] text-emerald-600 font-bold">برای دسترسی سریع‌تر، مسجد یار را نصب کنید.</p>
                   </div>
                </div>
                <Button onClick={handleInstallClick} className="w-full !bg-emerald-600 !py-3 shadow-lg shadow-emerald-100">نصب مستقیم روی گوشی</Button>
             </div>
           )}
        </div>

        {/* Role Selection Modal */}
        {selectedMosqueForRole && (
          <div className={`fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 transition-all ${isAdminAuthModalOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
            <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-sm p-10 animate-scale-up text-center border border-gray-100">
              <h3 className="text-xl font-black text-gray-900 mb-2">{selectedMosqueForRole.name}</h3>
              <p className="text-xs text-gray-400 font-bold mb-10">نقش خود را انتخاب کنید</p>
              
              <div className="space-y-4">
                <button 
                  onClick={() => selectRole(UserRole.ADMIN)}
                  className="w-full p-5 bg-amber-50 hover:bg-amber-100 rounded-3xl flex items-center gap-4 transition-all group border border-amber-100"
                >
                  <div className="w-14 h-14 bg-white text-amber-600 rounded-2xl flex items-center justify-center text-3xl group-hover:scale-110 transition-transform shadow-sm">👑</div>
                  <div className="text-right">
                    <p className="font-black text-gray-800 text-sm">مدیر اصلی مسجد</p>
                    <p className="text-[10px] text-amber-600 font-bold">تعریف برنامه‌ها و مدیریت</p>
                  </div>
                </button>

                <button 
                  onClick={() => selectRole(UserRole.VOLUNTEER)}
                  className="w-full p-5 bg-emerald-50 hover:bg-emerald-100 rounded-3xl flex items-center gap-4 transition-all group border border-emerald-100"
                >
                  <div className="w-14 h-14 bg-white text-emerald-600 rounded-2xl flex items-center justify-center text-3xl group-hover:scale-110 transition-transform shadow-sm">🤝</div>
                  <div className="text-right">
                    <p className="font-black text-gray-800 text-sm">برگزارکننده / یاور</p>
                    <p className="text-[10px] text-emerald-600 font-bold">قبول مسئولیت در برنامه‌ها</p>
                  </div>
                </button>

                <button 
                  onClick={() => selectRole(UserRole.PARTICIPANT)}
                  className="w-full p-5 bg-blue-50 hover:bg-blue-100 rounded-3xl flex items-center gap-4 transition-all group border border-blue-100"
                >
                  <div className="w-14 h-14 bg-white text-blue-600 rounded-2xl flex items-center justify-center text-3xl group-hover:scale-110 transition-transform shadow-sm">🙋</div>
                  <div className="text-right">
                    <p className="font-black text-gray-800 text-sm">شرکت‌کننده / نمازگزار</p>
                    <p className="text-[10px] text-blue-600 font-bold">اطلاع از مراسم و اعلام حضور</p>
                  </div>
                </button>
              </div>

              <Button variant="ghost" className="mt-8 w-full !text-xs font-black" onClick={() => setSelectedMosqueForRole(null)}>بازگشت</Button>
            </div>
          </div>
        )}

        {isMosqueModalOpen && <CreateMosqueForm onClose={() => setIsMosqueModalOpen(false)} onSubmit={(nm) => { setMosques([...mosques, nm]); setSelectedMosqueForRole(nm); setIsMosqueModalOpen(false); }} />}
        
        {isAdminAuthModalOpen && selectedMosqueForRole && (
          <AdminAuthModal 
            mosqueName={selectedMosqueForRole.name} 
            correctPassword={selectedMosqueForRole.adminPassword} 
            onSuccess={() => { 
              setRole(UserRole.ADMIN); 
              setCurrentMosque(selectedMosqueForRole);
              setSelectedMosqueForRole(null);
              setIsAdminAuthModalOpen(false); 
              setActiveTab('admin'); 
            }} 
            onClose={() => setIsAdminAuthModalOpen(false)} 
          />
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pb-24 font-sans">
      <header className="bg-white sticky top-0 z-40 border-b border-gray-100 px-6 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={goBack} className="text-gray-400 p-2 hover:bg-gray-50 rounded-xl transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </button>
          <div className="flex flex-col">
            <h2 className="font-black text-sm text-gray-900 leading-none mb-1">{currentMosque.name}</h2>
            <div className="flex items-center gap-1">
               <span className={`text-[8px] font-black px-1.5 py-0.5 rounded-full ${role === UserRole.ADMIN ? 'bg-amber-100 text-amber-700' : role === UserRole.VOLUNTEER ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
                 {role === UserRole.ADMIN ? 'مدیریت' : role === UserRole.VOLUNTEER ? 'پنل یاوران' : 'نمازگزاران'}
               </span>
               <span className="text-[8px] text-gray-300 font-bold">{currentMosque.city}</span>
            </div>
          </div>
        </div>
        <button onClick={() => setIsShareModalOpen(true)} className="p-2.5 text-emerald-600 hover:bg-emerald-50 bg-emerald-50/50 rounded-2xl transition-all">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
          </svg>
        </button>
      </header>

      <main className="flex-1 p-6 max-w-2xl mx-auto w-full">
        {activeTab === 'dashboard' ? (
          <div className="space-y-6 animate-fade-in">
            <ShamsiCalendar />
            <PrayerTimes />

            {showInstallBanner && (
              <div className="bg-emerald-600 rounded-3xl p-5 shadow-lg shadow-emerald-100 flex items-center justify-between text-white">
                 <div className="flex items-center gap-3">
                   <span className="text-2xl">📱</span>
                   <div className="text-right">
                      <p className="text-xs font-black">نصب اپلیکیشن روی گوشی</p>
                      <p className="text-[9px] font-bold opacity-80">دسترسی آفلاین و سریع</p>
                   </div>
                 </div>
                 <button onClick={handleInstallClick} className="bg-white text-emerald-600 px-4 py-2 rounded-xl text-[10px] font-black shadow-sm">نصب کنید</button>
              </div>
            )}

            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
               <h3 className="font-black text-gray-800 mb-5 flex items-center gap-2 text-sm">📢 اخبار و اعلانات</h3>
               <div className="space-y-4">
                 {currentMosque.announcements?.map(a => (
                   <div key={a.id} className="p-5 bg-gray-50 rounded-[1.5rem] border-r-4 border-emerald-500 shadow-sm">
                     <h4 className="font-black text-xs text-gray-900">{a.title}</h4>
                     <p className="text-[10px] text-gray-500 mt-2 font-bold leading-relaxed">{a.content}</p>
                   </div>
                 ))}
                 {!currentMosque.announcements?.length && <p className="text-center py-10 text-xs text-gray-300 font-bold italic">موردی برای نمایش نیست.</p>}
               </div>
            </div>
          </div>
        ) : activeTab === 'programs' ? (
          <div className="animate-fade-in">
             <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-black text-gray-900">برنامه‌ها</h2>
                {role === UserRole.ADMIN && <Button onClick={() => setIsProgramModalOpen(true)} className="!py-2.5 !px-5 !text-[10px] !rounded-2xl shadow-lg shadow-emerald-100">+ مراسم جدید</Button>}
             </div>
             <ProgramList 
                programs={filteredPrograms} 
                role={role!} 
                knownVolunteers={[]}
                onVolunteer={handleVolunteer}
                onAttend={handleAttend}
                onCancelVolunteer={() => {}}
                onDeleteProgram={(id) => setPrograms(prev => prev.filter(p => p.id !== id))}
                onToggleTaskCompletion={(pid, tid) => setPrograms(prev => prev.map(p => p.id === pid ? {...p, subTasks: p.subTasks.map(t => t.id === tid ? {...t, isCompleted: !t.isCompleted} : t)} : p))}
                onUpdateReminder={() => {}}
              />
          </div>
        ) : activeTab === 'chat' ? (
          <AIChatAssistant />
        ) : (
          <div className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-gray-100 text-center animate-fade-in">
             <div className="bg-amber-50 w-24 h-24 rounded-3xl flex items-center justify-center mx-auto mb-8 text-amber-600 shadow-inner rotate-3 hover:rotate-0 transition-transform">
               <span className="text-4xl">⚙️</span>
             </div>
             <h3 className="font-black text-2xl text-gray-900 mb-2">پنل مدیریت</h3>
             <p className="text-xs text-gray-400 mb-10 font-bold leading-relaxed px-4">شما به تمامی بخش‌ها از جمله تایید یاوران و تعریف برنامه‌های فرهنگی دسترسی دارید.</p>
             
             <div className="grid grid-cols-1 gap-4 mb-10 text-right">
                <div className="p-5 bg-gray-50 rounded-3xl flex items-center justify-between border border-gray-100">
                   <div className="flex flex-col">
                      <span className="text-xs font-black text-gray-800">تعداد برنامه‌ها</span>
                      <span className="text-[10px] text-gray-400 font-bold">برنامه‌های تعریف شده</span>
                   </div>
                   <span className="text-xl font-black text-emerald-600">{filteredPrograms.length}</span>
                </div>
                <div className="p-5 bg-gray-50 rounded-3xl flex items-center justify-between border border-gray-100">
                   <div className="flex flex-col">
                      <span className="text-xs font-black text-gray-800">تعداد اعضا</span>
                      <span className="text-[10px] text-gray-400 font-bold">یاوران ثبت شده</span>
                   </div>
                   <span className="text-xl font-black text-emerald-600">{currentMosque.members.length}</span>
                </div>
             </div>

             <div className="grid grid-cols-2 gap-4">
                <Button variant="secondary" className="!text-[11px] !rounded-[1.2rem] py-5 font-black border-2" onClick={() => setIsEditMosqueModalOpen(true)}>تنظیمات مسجد</Button>
                <Button variant="danger" className="!text-[11px] !rounded-[1.2rem] py-5 font-black" onClick={() => { setRole(null); setCurrentMosque(null); setActiveTab('dashboard'); }}>خروج</Button>
             </div>
          </div>
        )}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-5 flex justify-around items-center z-40 shadow-[0_-10px_40px_rgba(0,0,0,0.06)]">
        {[
          { id: 'dashboard', label: 'خانه', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
          { id: 'programs', label: 'برنامه‌ها', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' },
          { id: 'chat', label: 'امین (AI)', icon: 'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z' },
          { id: 'admin', label: 'مدیریت', icon: 'M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4' }
        ].map(item => (
          <button 
            key={item.id} 
            onClick={() => setActiveTab(item.id as any)} 
            className={`flex flex-col items-center gap-2 transition-all ${activeTab === item.id ? (role === UserRole.ADMIN ? 'text-amber-600' : 'text-emerald-600') + ' scale-110 font-black' : 'text-gray-300'}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d={item.icon} /></svg>
            <span className="text-[10px] font-bold">{item.label}</span>
          </button>
        ))}
      </nav>

      {isProgramModalOpen && <CreateProgramForm mosqueId={currentMosque.id} onClose={() => setIsProgramModalOpen(false)} onSubmit={(p) => { setPrograms([...programs, p]); setIsProgramModalOpen(false); setActiveTab('programs'); }} />}
      {isShareModalOpen && <ShareModal mosqueName={currentMosque.name} url={window.location.href} onClose={() => setIsShareModalOpen(false)} />}
      {isEditMosqueModalOpen && <EditMosqueModal mosque={currentMosque} onClose={() => setIsEditMosqueModalOpen(false)} onSubmit={handleUpdateMosque} onAddMember={()=>{}} onDeleteMember={()=>{}} onUpdateMemberRole={()=>{}} />}
    </div>
  );
}

export default App;
