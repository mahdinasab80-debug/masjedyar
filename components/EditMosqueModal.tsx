
import React, { useState, useMemo } from 'react';
import { Mosque, UserRole, MosqueMember } from '../types';
import { Button } from './Button';

interface EditMosqueModalProps {
  mosque: Mosque;
  onClose: () => void;
  onSubmit: (mosque: Mosque) => void;
  onAddMember: (member: MosqueMember) => void;
  onDeleteMember: (name: string) => void;
  onUpdateMemberRole: (name: string, role: UserRole) => void;
}

export const EditMosqueModal: React.FC<EditMosqueModalProps> = ({ 
  mosque, 
  onClose, 
  onSubmit, 
  onAddMember,
  onDeleteMember, 
  onUpdateMemberRole 
}) => {
  const [name, setName] = useState(mosque.name);
  const [city, setCity] = useState(mosque.city);
  const [imageUrl, setImageUrl] = useState(mosque.image);
  const [adminPassword, setAdminPassword] = useState(mosque.adminPassword || '');
  
  const [memberSearch, setMemberSearch] = useState('');
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberRole, setNewMemberRole] = useState<UserRole>(UserRole.VOLUNTEER);
  const [isAddingMember, setIsAddingMember] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ ...mosque, name, city, image: imageUrl, adminPassword });
  };

  const filteredMembers = useMemo(() => {
    return mosque.members.filter(m => m.name.toLowerCase().includes(memberSearch.toLowerCase()));
  }, [mosque.members, memberSearch]);

  const handleAddNewMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberName.trim()) return;
    onAddMember({ name: newMemberName.trim(), role: newMemberRole });
    setNewMemberName('');
    setNewMemberRole(UserRole.VOLUNTEER);
    setIsAddingMember(false);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[80] p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-scale-up flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 z-10">
          <div>
            <h2 className="text-xl font-bold text-gray-800">تنظیمات مسجد</h2>
            <p className="text-[10px] text-gray-400 font-bold mt-1">مدیریت اطلاعات و اعضای رسمی</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-2 bg-gray-50 rounded-full transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-8 custom-scrollbar">
          <form onSubmit={handleSubmit} className="space-y-4">
             <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-[11px] font-bold text-gray-500 mb-1">نام مسجد</label>
                  <input 
                    type="text" 
                    value={name} 
                    onChange={e => setName(e.target.value)} 
                    className="w-full px-4 py-2.5 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all" 
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[11px] font-bold text-gray-500 mb-1">شهر</label>
                  <input 
                    type="text" 
                    value={city} 
                    onChange={e => setCity(e.target.value)} 
                    className="w-full px-4 py-2.5 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all" 
                  />
                </div>
             </div>
             <Button type="submit" className="w-full shadow-lg shadow-primary-100">ذخیره اطلاعات کلی</Button>
          </form>

          <section className="pt-8 border-t border-gray-100">
             <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                  <span className="w-2 h-2 bg-primary-500 rounded-full"></span>
                  مدیریت اعضا
                </h3>
                <button 
                  onClick={() => setIsAddingMember(!isAddingMember)} 
                  className={`text-xs font-black px-3 py-1.5 rounded-full transition-all ${isAddingMember ? 'bg-gray-100 text-gray-400' : 'bg-primary-50 text-primary-700 hover:bg-primary-100 border border-primary-100'}`}
                >
                  {isAddingMember ? 'لغو ثبت' : '+ عضو جدید'}
                </button>
             </div>

             {/* Add New Member Form */}
             {isAddingMember && (
               <form onSubmit={handleAddNewMember} className="mb-8 p-5 bg-primary-50 rounded-2xl border border-primary-100 animate-slide-down space-y-4 shadow-inner">
                  <div>
                    <label className="block text-[10px] font-bold text-primary-700 mb-1">نام و نام خانوادگی عضو</label>
                    <input 
                      type="text" 
                      autoFocus
                      value={newMemberName} 
                      onChange={e => setNewMemberName(e.target.value)} 
                      className="w-full px-3 py-2.5 text-sm border-none rounded-xl shadow-sm outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="مثلاً: ابراهیم احمدی"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-primary-700 mb-1">نقش در سیستم</label>
                    <select 
                      value={newMemberRole} 
                      onChange={e => setNewMemberRole(e.target.value as UserRole)}
                      className="w-full px-3 py-2.5 text-sm border-none rounded-xl shadow-sm outline-none focus:ring-2 focus:ring-primary-500 bg-white cursor-pointer"
                    >
                      <option value={UserRole.VOLUNTEER}>یاور داوطلب (Volunteer)</option>
                      <option value={UserRole.ADMIN}>مدیر مسجد (Admin)</option>
                    </select>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <Button type="submit" className="flex-1 !py-2 !text-xs shadow-md">تایید و افزودن به لیست</Button>
                    <Button type="button" variant="ghost" onClick={() => setIsAddingMember(false)} className="flex-1 !py-2 !text-xs !text-gray-500">انصراف</Button>
                  </div>
               </form>
             )}

             <div className="relative mb-4">
                <input 
                  type="text" 
                  value={memberSearch}
                  onChange={e => setMemberSearch(e.target.value)}
                  placeholder="جستجو در میان اعضا..."
                  className="w-full px-10 py-2.5 text-xs bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-primary-500"
                />
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 absolute right-3 top-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
             </div>

             <div className="space-y-3 pb-4">
                {filteredMembers.length === 0 ? (
                  <p className="text-center py-8 text-xs text-gray-400 italic">هیچ عضوی با این مشخصات یافت نشد.</p>
                ) : (
                  filteredMembers.map((member, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-white rounded-2xl border border-gray-100 group hover:border-primary-200 transition-all shadow-sm">
                      <div className="flex items-center gap-3">
                         <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${member.role === UserRole.ADMIN ? 'bg-amber-100 text-amber-600' : 'bg-red-50 text-red-500'}`}>
                           {member.role === UserRole.ADMIN ? '👑' : '❤️'}
                         </div>
                         <div>
                            <p className="text-sm font-bold text-gray-800">{member.name}</p>
                            <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-full ${member.role === UserRole.ADMIN ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'}`}>
                              {member.role === UserRole.ADMIN ? 'مدیر مسجد' : 'یاور داوطلب'}
                            </span>
                         </div>
                      </div>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                         <button 
                          onClick={() => onUpdateMemberRole(member.name, member.role === UserRole.ADMIN ? UserRole.VOLUNTEER : UserRole.ADMIN)} 
                          title="تغییر نقش"
                          className="p-2 text-gray-300 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                         >
                           <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                           </svg>
                         </button>
                         <button 
                          onClick={() => onDeleteMember(member.name)} 
                          title="حذف عضو"
                          className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                         >
                           <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                           </svg>
                         </button>
                      </div>
                    </div>
                  ))
                )}
             </div>
          </section>
        </div>
      </div>
    </div>
  );
};
