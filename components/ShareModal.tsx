import React from 'react';
import { Button } from './Button';

interface ShareModalProps {
  url: string;
  mosqueName: string;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({ url, mosqueName, onClose }) => {
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(url)}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(url);
    alert('لینک کپی شد!');
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `اپلیکیشن ${mosqueName}`,
          text: `برای مشاهده برنامه‌ها و همکاری در کارهای ${mosqueName} به ما بپیوندید:`,
          url: url,
        });
      } catch (err) {
        console.log('Share failed', err);
      }
    } else {
      handleCopyLink();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-scale-up">
        <div className="p-6 text-center">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-800">اشتراک‌گذاری مسجد</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="bg-gray-50 p-6 rounded-2xl mb-6 inline-block border-2 border-dashed border-primary-200">
            <img src={qrUrl} alt="QR Code" className="w-48 h-48 mx-auto" />
            <p className="mt-4 text-sm text-gray-500 font-medium">اسکن کنید و وارد شوید</p>
          </div>

          <p className="text-gray-600 text-sm mb-6 leading-relaxed">
            این کد یا لینک را در تابلوی اعلانات مسجد نصب کنید تا نمازگزاران به راحتی عضو شوند.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={handleCopyLink} className="w-full">
              کپی لینک
            </Button>
            <Button onClick={handleShare} className="w-full">
              ارسال پیام
            </Button>
          </div>
        </div>
        <div className="bg-primary-50 p-4 text-center">
          <p className="text-xs text-primary-700 font-bold">یاور همیشگی مسجد شما: مسجد یار</p>
        </div>
      </div>
    </div>
  );
};