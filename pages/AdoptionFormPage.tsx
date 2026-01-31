
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../services';
import { Pet } from '../types';

const AdoptionFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [pet, setPet] = useState<Pet | null>(null);
  
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    homeType: 'apartment',
    hasFence: false,
    hasBalcony: false,
    adults: 1,
    children: 0,
    hasExperience: 'no',
    challenges: [] as string[],
    dailyExercise: 2,
    homeAlonePlan: '',
    agreement: false
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);

  useEffect(() => {
    if (id) {
      api.getPetById(id).then(setPet).catch(console.error);
    }
  }, [id]);

  const handleNext = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 4) {
      setStep(step + 1);
    } else {
      try {
        await api.createApplication({
          petId: pet?.id,
          ...formData
        });
        navigate('/dashboard');
      } catch (error) {
        console.error('Failed to submit application', error);
        alert('提交失败，请重试');
      }
    }
  };

  if (!pet) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
    else navigate(`/pet/${pet.id}`);
  };

  const toggleChallenge = (tag: string) => {
    setFormData(prev => ({
      ...prev,
      challenges: prev.challenges.includes(tag)
        ? prev.challenges.filter(t => t !== tag)
        : [...prev.challenges, tag]
    }));
  };

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-[#e7f3e7] dark:border-white/10 px-6 md:px-10 py-4 bg-white dark:bg-background-dark/50 backdrop-blur-md sticky top-0 z-50">
        <Link to="/" className="flex items-center gap-3 text-[#0e1b0e] dark:text-white">
          <div className="size-8 bg-primary rounded-lg flex items-center justify-center text-white">
            <span className="material-symbols-outlined">pets</span>
          </div>
          <h2 className="text-xl font-bold font-display">PawHome</h2>
        </Link>
        <div className="flex flex-1 justify-end gap-3 md:gap-6 items-center">
          <div className="hidden md:flex gap-8">
            <Link to="/" className="text-sm font-medium hover:text-primary transition-colors">浏览宠物</Link>
            <a href="#" className="text-sm font-medium hover:text-primary transition-colors">领养流程</a>
          </div>
          <button className="bg-primary text-black font-bold px-4 md:px-5 py-2 rounded-xl text-sm shadow-lg shadow-primary/20">保存草稿</button>
          <button onClick={() => navigate('/')} className="bg-[#e7f3e7] dark:bg-white/10 text-black dark:text-white px-4 md:px-5 py-2 rounded-xl text-sm font-bold">退出</button>
        </div>
      </header>

      <main className="max-w-[800px] mx-auto py-12 px-4">
        {/* Progress Tracker */}
        <div className="bg-white dark:bg-white/5 rounded-[2rem] p-6 md:p-8 shadow-xl border border-[#e7f3e7] dark:border-white/10 mb-10">
          <div className="flex justify-between items-center mb-4">
            <div>
              <p className="text-xs font-black text-primary uppercase tracking-widest mb-1">正在申请 {pet.name}</p>
              <p className="text-xl font-bold font-display">第 {step} 步：{getStepTitle(step)}</p>
            </div>
            <p className="text-sm font-black text-primary bg-primary/10 px-3 py-1 rounded-full">{step * 25}%</p>
          </div>
          <div className="rounded-full bg-[#d0e7d0] dark:bg-white/10 h-3 overflow-hidden">
            <div 
              className="h-full rounded-full bg-primary transition-all duration-700 ease-out" 
              style={{ width: `${step * 25}%` }}
            />
          </div>
        </div>

        <div className="bg-white dark:bg-white/5 rounded-[2.5rem] p-6 md:p-10 shadow-2xl border border-[#e7f3e7] dark:border-white/10">
          <form onSubmit={handleNext} className="space-y-12">
            {step === 1 && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-12">
                <section>
                  <h3 className="text-2xl font-black font-display mb-6">居住环境类型</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <HomeTypeCard 
                      label="公寓" 
                      value="apartment"
                      desc="室内空间有限" 
                      icon="apartment" 
                      selected={formData.homeType === 'apartment'}
                      onClick={() => setFormData({...formData, homeType: 'apartment'})}
                    />
                    <HomeTypeCard 
                      label="住宅" 
                      value="house"
                      desc="包含独立院落" 
                      icon="home" 
                      selected={formData.homeType === 'house'}
                      onClick={() => setFormData({...formData, homeType: 'house'})}
                    />
                  </div>
                </section>
                <section>
                  <h3 className="text-2xl font-black font-display mb-6">户外空间</h3>
                  <div className="grid grid-cols-1 gap-4">
                    <ToggleCard 
                      icon="fence" 
                      title="您是否有带围栏的院子？" 
                      desc="对于活泼的狗狗非常重要" 
                      checked={formData.hasFence}
                      onChange={(v) => setFormData({...formData, hasFence: v})}
                    />
                    <ToggleCard 
                      icon="balcony" 
                      title="是否有阳台或露台？" 
                      desc="确保封闭以防意外" 
                      checked={formData.hasBalcony}
                      onChange={(v) => setFormData({...formData, hasBalcony: v})}
                    />
                  </div>
                </section>
                <section>
                  <h3 className="text-2xl font-black font-display mb-6">家庭成员</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <NumberInput label="成年人数" value={formData.adults} onChange={(v) => setFormData({...formData, adults: v})} />
                    <NumberInput label="未成年人数" value={formData.children} onChange={(v) => setFormData({...formData, children: v})} />
                  </div>
                </section>
              </div>
            )}

            {step === 2 && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-12">
                <section>
                  <h3 className="text-2xl font-black font-display mb-6">养宠经历调查</h3>
                  <div className="space-y-4">
                    <SelectionCard 
                      title="我是养宠新手" 
                      desc="这是我第一次真正负责任地照顾一个小生命" 
                      icon="sentiment_satisfied" 
                      active={formData.hasExperience === 'no'}
                      onClick={() => setFormData({...formData, hasExperience: 'no'})}
                    />
                    <SelectionCard 
                      title="我有一些经验" 
                      desc="以前养过宠物，了解基础的照顾知识" 
                      icon="thumb_up" 
                      active={formData.hasExperience === 'yes'}
                      onClick={() => setFormData({...formData, hasExperience: 'yes'})}
                    />
                    <SelectionCard 
                      title="我是资深达人" 
                      desc="养过多只宠物，甚至有救助或训练经验" 
                      icon="workspace_premium" 
                      active={formData.hasExperience === 'expert'}
                      onClick={() => setFormData({...formData, hasExperience: 'expert'})}
                    />
                  </div>
                </section>
                <section>
                  <h3 className="text-2xl font-black font-display mb-6">挑战应对</h3>
                  <p className="text-sm text-gray-500 mb-4">如果 {pet.name} 出现以下情况，您是否有耐心引导？（点击可多选）</p>
                  <div className="flex flex-wrap gap-3">
                    {['半夜吠叫', '拆家行为', '乱拉乱尿', '胆小怕人', '生病开销'].map(tag => {
                      const isSelected = formData.challenges.includes(tag);
                      return (
                        <button 
                          key={tag} 
                          type="button" 
                          onClick={() => toggleChallenge(tag)}
                          className={`px-5 py-3 rounded-2xl border-2 font-bold text-sm transition-all flex items-center gap-2 ${
                            isSelected 
                            ? 'bg-primary border-primary text-black shadow-lg shadow-primary/20 scale-105' 
                            : 'bg-gray-50 dark:bg-white/5 border-transparent hover:border-primary/40 text-gray-600 dark:text-gray-300'
                          }`}
                        >
                          {isSelected && <span className="material-symbols-outlined text-sm">check</span>}
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}

            {step === 3 && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-12">
                <section>
                  <h3 className="text-2xl font-black font-display mb-6">日常生活节奏</h3>
                  <div className="space-y-8">
                    <div className="p-8 bg-background-light dark:bg-white/5 rounded-3xl border-2 border-dashed border-gray-200">
                      <p className="font-bold mb-4">平均每天能陪它户外运动的时间？</p>
                      <div className="flex items-center gap-6">
                        <input 
                          type="range" min="0" max="8" step="0.5" 
                          value={formData.dailyExercise} 
                          onChange={(e) => setFormData({...formData, dailyExercise: parseFloat(e.target.value)})}
                          className="flex-1 accent-primary h-2 bg-gray-200 rounded-full cursor-pointer"
                        />
                        <span className="text-3xl font-black text-primary min-w-[100px] text-right">{formData.dailyExercise} 小时</span>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <p className="font-bold">如果您需要长期出差或旅行，会如何安排它？</p>
                      <textarea 
                        value={formData.homeAlonePlan}
                        onChange={(e) => setFormData({...formData, homeAlonePlan: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-white/5 border-none rounded-2xl p-4 text-sm focus:ring-2 focus:ring-primary h-32"
                        placeholder="例如：送去靠谱的寄养中心、请朋友上门照顾等..."
                      ></textarea>
                    </div>
                  </div>
                </section>
              </div>
            )}

            {step === 4 && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-12">
                <section className="text-center py-6">
                  <div className="size-24 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <span className="material-symbols-outlined text-5xl text-primary fill-icon">gavel</span>
                  </div>
                  <h3 className="text-3xl font-black font-display mb-4">领养法律承诺</h3>
                  <p className="text-gray-500 font-medium">在提交申请前，请阅读并确认以下重要条款：</p>
                </section>
                <div className="space-y-4">
                  <LegalItem text="我承诺将为领养的宠物提供充足的食物、清洁的饮水、安全舒适的居住环境。" />
                  <LegalItem text="我承诺不会因任何非极端不可抗力原因（如搬家、结婚、怀孕等）遗弃或转卖宠物。" />
                  <LegalItem text="我承诺在宠物生病时提供及时的医疗救助，并按时为其接种疫苗。" />
                  <LegalItem text="我同意收容所在领养后的一年内进行不定期线上或线下回访。" />
                </div>
                <label className="flex items-center gap-4 p-6 bg-primary/5 border-2 border-primary/20 rounded-3xl cursor-pointer hover:bg-primary/10 transition-colors">
                  <input 
                    type="checkbox" 
                    checked={formData.agreement}
                    onChange={(e) => setFormData({...formData, agreement: e.target.checked})}
                    className="size-6 text-primary border-gray-300 rounded focus:ring-primary"
                  />
                  <span className="font-black text-lg">我已阅读并同意上述所有条款</span>
                </label>
              </div>
            )}

            <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-10 border-t border-dashed border-gray-100">
              <button 
                type="button" 
                onClick={handleBack}
                className="w-full md:w-auto px-10 py-5 rounded-2xl font-black text-lg bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20 transition-all active:scale-95"
              >
                {step === 1 ? '返回详情' : '上一步'}
              </button>
              <button 
                type="submit"
                disabled={step === 4 && !formData.agreement}
                className={`w-full md:flex-1 md:max-w-[400px] font-black py-5 rounded-2xl text-xl shadow-2xl transition-all active:scale-95 ${step === 4 && !formData.agreement ? 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none' : 'bg-primary text-black shadow-primary/30 hover:scale-[1.02]'}`}
              >
                {step < 4 ? `下一步：${getStepTitle(step + 1)}` : '正式提交申请'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

const getStepTitle = (s: number) => {
  switch(s) {
    case 1: return '家庭环境';
    case 2: return '养宠经验';
    case 3: return '后续计划';
    case 4: return '最后确认';
    default: return '';
  }
};

const HomeTypeCard: React.FC<{ label: string; value: string; desc: string; icon: string; selected: boolean; onClick: () => void }> = ({ label, desc, icon, selected, onClick }) => (
  <div 
    onClick={onClick}
    className={`relative flex items-center p-6 border-4 rounded-[2rem] cursor-pointer transition-all shadow-sm ${
      selected ? 'border-primary bg-primary/10' : 'border-[#e7f3e7] dark:border-white/10 hover:bg-primary/5'
    }`}
  >
    <div className="flex items-center gap-5">
      <div className={`size-14 rounded-2xl flex items-center justify-center transition-colors ${selected ? 'bg-primary text-white' : 'bg-[#e7f3e7] dark:bg-white/10 text-primary'}`}>
        <span className="material-symbols-outlined text-3xl">{icon}</span>
      </div>
      <div>
        <p className="text-xl font-black">{label}</p>
        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-1">{desc}</p>
      </div>
    </div>
    {selected && (
      <div className="absolute top-4 right-4">
        <span className="material-symbols-outlined text-primary fill-icon">check_circle</span>
      </div>
    )}
  </div>
);

const SelectionCard: React.FC<{ title: string; desc: string; icon: string; active: boolean; onClick: () => void }> = ({ title, desc, icon, active, onClick }) => (
  <div 
    onClick={onClick}
    className={`p-6 border-4 rounded-[2rem] cursor-pointer transition-all flex items-center gap-6 ${active ? 'border-primary bg-primary/5' : 'border-[#e7f3e7] dark:border-white/5 bg-white dark:bg-white/5 hover:border-primary/40'}`}
  >
    <div className={`size-14 rounded-2xl flex items-center justify-center transition-colors ${active ? 'bg-primary text-white' : 'bg-gray-100 text-gray-400'}`}>
      <span className="material-symbols-outlined text-3xl">{icon}</span>
    </div>
    <div className="flex-1">
      <p className="text-xl font-black">{title}</p>
      <p className="text-sm text-gray-500 font-medium">{desc}</p>
    </div>
    <div className={`size-6 rounded-full border-4 flex items-center justify-center ${active ? 'border-primary bg-white' : 'border-gray-200'}`}>
      {active && <div className="size-3 bg-primary rounded-full" />}
    </div>
  </div>
);

const ToggleCard: React.FC<{ icon: string; title: string; desc: string; checked: boolean; onChange: (v: boolean) => void }> = ({ icon, title, desc, checked, onChange }) => (
  <div className="flex items-center justify-between p-6 bg-gray-50 dark:bg-white/5 rounded-[2rem] border-2 border-transparent hover:border-primary/20 transition-all">
    <div className="flex items-center gap-5">
      <div className={`size-12 rounded-2xl flex items-center justify-center transition-colors ${checked ? 'bg-primary text-white' : 'bg-primary/10 text-primary'}`}>
        <span className="material-symbols-outlined text-2xl">{icon}</span>
      </div>
      <div>
        <p className="text-lg font-bold">{title}</p>
        <p className="text-xs text-gray-400 font-bold">{desc}</p>
      </div>
    </div>
    <button 
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative inline-flex items-center h-7 w-14 rounded-full transition-colors focus:outline-none ${checked ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-700'}`}
    >
      <span className={`inline-block w-5 h-5 transform bg-white rounded-full transition-transform ${checked ? 'translate-x-8' : 'translate-x-1'}`} />
    </button>
  </div>
);

const NumberInput: React.FC<{ label: string; value: number; onChange: (v: number) => void }> = ({ label, value, onChange }) => (
  <div className="space-y-3">
    <label className="text-sm font-black uppercase tracking-widest text-gray-400">{label}</label>
    <div className="flex items-center border-4 border-[#e7f3e7] dark:border-white/10 rounded-[1.5rem] overflow-hidden bg-white dark:bg-white/5 shadow-inner h-16">
      <button 
        type="button" 
        onClick={() => onChange(Math.max(0, value - 1))}
        className="w-16 h-full flex items-center justify-center hover:bg-primary/10 text-primary font-black text-3xl transition-colors"
      >
        −
      </button>
      <input 
        readOnly 
        className="w-full text-center border-none bg-transparent focus:ring-0 text-2xl font-black" 
        value={value} 
      />
      <button 
        type="button" 
        onClick={() => onChange(value + 1)}
        className="w-16 h-full flex items-center justify-center hover:bg-primary/10 text-primary font-black text-3xl transition-colors"
      >
        +
      </button>
    </div>
  </div>
);

const LegalItem: React.FC<{ text: string }> = ({ text }) => (
  <div className="flex gap-4 items-start p-4 bg-gray-50 dark:bg-white/5 rounded-2xl">
    <span className="material-symbols-outlined text-primary mt-1">verified</span>
    <p className="text-sm font-bold text-gray-700 dark:text-gray-300 leading-relaxed">{text}</p>
  </div>
);

export default AdoptionFormPage;
