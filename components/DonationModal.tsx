import React, { useState } from 'react';

interface DonationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DonationModal: React.FC<DonationModalProps> = ({ isOpen, onClose }) => {
  const [amount, setAmount] = useState<number | string>(10);
  const [step, setStep] = useState<'select' | 'qr' | 'success'>('select');
  const [customAmount, setCustomAmount] = useState('');

  if (!isOpen) return null;

  const handleSelectAmount = (val: number) => {
    setAmount(val);
    setCustomAmount('');
  };

  const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCustomAmount(e.target.value);
    setAmount(Number(e.target.value));
  };

  const handleNext = () => {
    if (!amount || Number(amount) <= 0) return;
    setStep('qr');
    // Simulate payment success after 3 seconds
    setTimeout(() => {
      setStep('success');
    }, 3000);
  };

  const handleClose = () => {
    onClose();
    // Reset state after transition
    setTimeout(() => {
      setStep('select');
      setAmount(10);
      setCustomAmount('');
    }, 300);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={handleClose}
      />

      {/* Modal Content */}
      <div className="relative bg-white dark:bg-[#1a1a1a] rounded-[2.5rem] p-8 w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200 overflow-hidden border-4 border-[#FFD93D]/20">
        <button 
          onClick={handleClose}
          className="absolute top-4 right-4 p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-colors z-10"
        >
          <span className="material-symbols-outlined text-gray-400">close</span>
        </button>

        {step === 'select' && (
          <div className="space-y-6 text-center animate-in fade-in slide-in-from-right-8 duration-300">
            <div className="size-20 bg-[#FFD93D]/20 rounded-full flex items-center justify-center mx-auto mb-2">
              <span className="material-symbols-outlined text-[#FFD93D] text-4xl fill-icon">volunteer_activism</span>
            </div>
            
            <div>
              <h3 className="text-2xl font-black font-display text-[#2D3436] dark:text-white mb-2">爱心捐助</h3>
              <p className="text-gray-500 font-medium">您的每一分支持，都将用于流浪动物的食物与医疗。</p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[10, 20, 50, 100, 200, 500].map((val) => (
                <button
                  key={val}
                  onClick={() => handleSelectAmount(val)}
                  className={`py-3 rounded-xl font-black text-lg transition-all border-2 ${
                    amount === val 
                      ? 'bg-[#FFD93D] border-[#FFD93D] text-[#2D3436] shadow-lg shadow-[#FFD93D]/20 scale-105' 
                      : 'bg-transparent border-gray-100 dark:border-white/10 text-gray-500 hover:border-[#FFD93D]/50'
                  }`}
                >
                  ¥{val}
                </button>
              ))}
            </div>

            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-gray-400">¥</span>
              <input
                type="number"
                placeholder="自定义金额"
                value={customAmount}
                onChange={handleCustomChange}
                className="w-full bg-gray-50 dark:bg-white/5 border-2 border-transparent focus:border-[#FFD93D] rounded-xl py-3 pl-8 pr-4 font-bold outline-none transition-all"
              />
            </div>

            <button 
              onClick={handleNext}
              disabled={!amount || Number(amount) <= 0}
              className="w-full bg-[#FFD93D] hover:bg-[#FFD93D]/90 text-[#2D3436] font-black py-4 rounded-2xl transition-all shadow-xl shadow-[#FFD93D]/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              立即支付 ¥{amount || 0}
            </button>
          </div>
        )}

        {step === 'qr' && (
          <div className="space-y-8 text-center animate-in fade-in slide-in-from-right-8 duration-300">
            <div>
              <h3 className="text-xl font-black font-display text-[#2D3436] dark:text-white mb-2">正在支付...</h3>
              <p className="text-gray-500 font-medium">请使用微信或支付宝扫码</p>
            </div>

            <div className="relative mx-auto size-48 bg-white p-4 rounded-2xl shadow-inner border border-gray-100 flex items-center justify-center">
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#FFD93D]/20 to-transparent h-1/2 w-full animate-scan" style={{ animationDuration: '2s', animationIterationCount: 'infinite' }}></div>
              <span className="material-symbols-outlined text-8xl text-gray-800">qr_code_2</span>
            </div>

            <div className="flex items-center justify-center gap-2 text-gray-400 text-sm font-bold">
              <span className="size-2 bg-[#FFD93D] rounded-full animate-bounce"></span>
              正在等待支付结果...
            </div>
          </div>
        )}

        {step === 'success' && (
          <div className="space-y-6 text-center animate-in zoom-in duration-300 py-4">
            <div className="size-24 bg-[#4e974e]/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-[#4e974e] text-5xl">check_circle</span>
            </div>
            
            <div>
              <h3 className="text-3xl font-black font-display text-[#2D3436] dark:text-white mb-2">感谢您的爱心！</h3>
              <p className="text-gray-500 font-medium">捐赠已成功，毛孩子们会感谢您的！</p>
            </div>

            <div className="bg-gray-50 dark:bg-white/5 rounded-2xl p-4">
              <p className="text-sm text-gray-400 font-bold uppercase tracking-wider mb-1">捐赠金额</p>
              <p className="text-3xl font-black text-[#2D3436] dark:text-white">¥{amount}</p>
            </div>

            <button 
              onClick={handleClose}
              className="w-full bg-[#4e974e] hover:bg-[#4e974e]/90 text-white font-black py-4 rounded-2xl transition-all shadow-xl shadow-[#4e974e]/20 active:scale-95"
            >
              完成
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default DonationModal;
