import React, { useEffect } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export interface ToastMessage {
  id?: string;
  type: 'success' | 'error';
  message: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onClose: () => void;
}

export default function Toast({ toast, onClose }: ToastProps) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      onClose();
    }, 4000);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const isSuccess = toast.type === 'success';

  return (
    <div className="fixed top-5 right-5 z-50 max-w-md animate-fade-in">
      <div
        className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl transition-all border ${
          isSuccess
            ? 'bg-[#111111] text-white border-[#C8F542]'
            : 'bg-red-50 text-red-900 border-red-200'
        }`}
      >
        {isSuccess ? (
          <div className="w-7 h-7 rounded-full bg-[#C8F542] text-black flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4 font-bold" />
          </div>
        ) : (
          <div className="w-7 h-7 rounded-full bg-red-600 text-white flex items-center justify-center shrink-0">
            <AlertCircle className="w-4 h-4" />
          </div>
        )}

        <div className="flex-1 pr-2">
          <p className="text-xs sm:text-sm font-bold leading-snug">
            {toast.message}
          </p>
        </div>

        <button
          onClick={onClose}
          className={`p-1.5 rounded-lg transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center ${
            isSuccess
              ? 'text-white/60 hover:text-white hover:bg-white/10'
              : 'text-red-500 hover:text-red-900 hover:bg-red-100'
          }`}
          aria-label="Close notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
