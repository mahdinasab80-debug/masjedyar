
import React, { useState, useEffect, useRef } from 'react';
import { Button } from './Button';

interface AdminAuthModalProps {
  mosqueName: string;
  correctPassword?: string;
  onSuccess: () => void;
  onClose: () => void;
}

export const AdminAuthModal: React.FC<AdminAuthModalProps> = ({ 
  mosqueName, 
  correctPassword, 
  onSuccess, 
  onClose 
}) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // فوکوس خودکار روی اینپوت به محض باز شدن
    inputRef.current?.focus();
  }, []);

  const handleAuth = () => {
    const targetPass = correctPassword || '123';
    if (password === targetPass) {
      onSuccess();
    } else {
      setError(true);
      setPassword('');
      inputRef.current?.focus();
      setTimeout(() => setError(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-[200] p-4 animate-fade-in">
      <div className={`bg-white rounded-[2.5rem] shadow-2xl w-full max-w-sm overflow-hidden border-2 transition-all duration-300 ${error ? 'border-red-500 animate-shake' : 'border-transparent'}`}>
        <div className="p-10 text-center">
          <div className="w-20 h-20 bg-amber-100 text-amber-600 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-inner text-3xl">
            🔐
          </div>
          <h3 className="text-xl font-black text-gray-900 mb-2">ورود مدیر</h3>
          <p className="text-xs text-gray-400 font-bold mb-8 leading-relaxed">رمز عبور مدیریت مسجد «{mosqueName}» را وارد کنید</p>

          <input 
            ref={inputRef}
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAuth()}
            className="w-full px-6 py-5 bg-gray-50 border-none rounded-2xl text-center text-2xl tracking-[0.5em] font-black outline-none focus:ring-4 focus:ring-amber-100 transition-all mb-4"
            placeholder="••••"
          />

          {error && <p className="text-[10px] text-red-500 font-black mb-4 animate-bounce">❌ رمز عبور اشتباه است</p>}

          <div className="grid grid-cols-2 gap-3">
            <Button variant="ghost" className="!py-4 !rounded-2xl font-black" onClick={onClose}>انصراف</Button>
            <Button className="!py-4 !rounded-2xl font-black !bg-amber-500 hover:!bg-amber-600 shadow-lg shadow-amber-100" onClick={handleAuth}>تایید و ورود</Button>
          </div>
          
          <div className="mt-6 pt-6 border-t border-gray-50">
             <p className="text-[9px] text-gray-300 font-bold">رمز پیش‌فرض سیستم برای تست: ۱۲۳</p>
          </div>
        </div>
      </div>
    </div>
  );
};
