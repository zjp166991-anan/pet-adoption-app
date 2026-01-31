
import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../services';
import { Application, Pet } from '../types';
import { useAuth } from '../context/AuthContext';

const DashboardPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'applications' | 'my_pets'>('applications');
  
  const [applications, setApplications] = useState<Application[]>([]);
  const [myPets, setMyPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingPets, setLoadingPets] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'my_pets') {
      setActiveTab('my_pets');
    }
  }, [searchParams]);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const data = await api.getApplications();
        setApplications(data);
      } catch (error) {
        console.error('Failed to fetch applications:', error);
        setError(error instanceof Error ? error.message : '加载申请失败');
      } finally {
        setLoading(false);
      }
    };

    const fetchUnread = async () => {
      try {
        const count = await api.getUnreadCount();
        setUnreadCount(count);
      } catch (e) {
        console.error(e);
      }
    };

    const fetchMyPets = async () => {
      setLoadingPets(true);
      try {
        if (user) {
          const pets = await api.getPets(undefined, true);
          setMyPets(pets);
        } else {
          const allPets = await api.getPets();
          let myPetIds: string[] = [];
          try {
            const stored = localStorage.getItem('my_published_pets');
            if (stored) {
              myPetIds = JSON.parse(stored);
            }
          } catch (err) {
            console.error('Error parsing my_published_pets:', err);
            // If parsing fails, reset localStorage
            localStorage.setItem('my_published_pets', '[]');
          }
          
          // Ensure myPetIds is an array
          if (!Array.isArray(myPetIds)) {
              myPetIds = [];
          }

          const filtered = allPets.filter(p => myPetIds.includes(p.id));
          setMyPets(filtered);
        }
      } catch (e) {
        console.error('Failed to fetch my pets:', e);
        setError('加载宠物数据失败');
      } finally {
        setLoadingPets(false);
      }
    };

    fetchApplications();
    fetchUnread();
    fetchMyPets();
  }, [user]);

  return (
    <div className="flex h-screen overflow-hidden bg-[#f8faf8] dark:bg-background-dark">
      {/* Sidebar Navigation */}
      <aside className="w-64 border-r border-[#e7f3e7] dark:border-[#2a3a2a] bg-white dark:bg-[#152515] flex flex-col h-full z-20">
        <div className="p-6">
          <Link to="/" className="flex items-center gap-2 mb-8 group">
            <div className="p-1.5 bg-primary rounded-lg text-white shadow-md shadow-primary/20">
              <span className="material-symbols-outlined text-lg font-bold">pets</span>
            </div>
            <div>
              <h1 className="text-[#0e1b0e] dark:text-white text-lg font-black leading-none font-display">PawHome</h1>
              <p className="text-primary text-[9px] font-black mt-1 uppercase tracking-tighter">领养者控制台</p>
            </div>
          </Link>
          <nav className="flex flex-col gap-1.5">
            <NavAction icon="grid_view" label="我的申请" active />
            <NavAction icon="favorite" label="收藏夹" />
            <NavAction icon="chat_bubble" label="消息中心" badge={unreadCount > 0 ? unreadCount : undefined} to="/messages" />
            <NavAction icon="settings" label="账号设置" to="/settings" />
          </nav>
        </div>
        <div className="mt-auto p-5 border-t border-[#e7f3e7] dark:border-[#2a3a2a]">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-lg bg-cover bg-center border-2 border-primary" style={{ backgroundImage: `url("https://picsum.photos/100?random=10")` }} />
            <div className="flex flex-col">
              <p className="text-[11px] font-black text-[#0e1b0e] dark:text-white">Alex Johnson</p>
              <p className="text-[9px] text-primary font-bold uppercase">黄金会员</p>
            </div>
            <button className="ml-auto text-gray-300 hover:text-red-500 transition-colors">
              <span className="material-symbols-outlined text-lg">logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        <header className="px-8 py-4 bg-white/70 dark:bg-background-dark/70 backdrop-blur-md sticky top-0 z-10 flex flex-col gap-4 border-b border-[#eef5ee]">
          <div className="flex items-center justify-between">
            <div className="flex-1 max-w-sm">
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg">search</span>
                <input
                  className="w-full bg-[#f0f7f0] dark:bg-white/5 border-none rounded-xl pl-10 pr-4 py-2 text-xs font-medium focus:ring-1 focus:ring-primary placeholder:text-gray-400"
                  placeholder="搜索宠物、收容所或申请"
                  type="text"
                />
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button className="size-9 flex items-center justify-center rounded-xl bg-[#f0f7f0] dark:bg-white/5 text-gray-500 relative">
                <span className="material-symbols-outlined text-lg">notifications</span>
                <span className="absolute top-2.5 right-2.5 size-1.5 bg-red-500 rounded-full border border-white"></span>
              </button>
              <Link to="/" className="bg-primary hover:bg-primary/90 text-black px-5 py-2 rounded-xl text-[11px] font-black shadow-lg shadow-primary/10 transition-all">
                寻找更多宠物
              </Link>
            </div>
          </div>
          
          <div className="flex items-center justify-center gap-10">
            <TabButton label={`进行中的申请 (${applications.length})`} active />
            <TabButton label="历史领养" />
            <TabButton label="已存档" />
          </div>
        </header>

        <div className="p-8 max-w-4xl mx-auto w-full flex flex-col gap-6">
          {loading ? (
             <div className="p-20 text-center text-gray-400 font-bold">加载申请中...</div>
          ) : error ? (
            <div className="p-20 text-center text-red-500 font-bold">错误: {error}</div>
          ) : (
            applications.map((app) => (
              <ApplicationCard key={app.id} application={app} />
            ))
          )}

        </div>
      </main>
    </div>
  );
};

const NavAction: React.FC<{ icon: string; label: string; active?: boolean; badge?: number; to?: string; onClick?: () => void }> = ({ icon, label, active, badge, to, onClick }) => {
  const content = (
    <>
      <span className={`material-symbols-outlined text-lg ${active ? 'fill-icon' : ''}`}>{icon}</span>
      <span className="text-[12px]">{label}</span>
      {badge && <span className="ml-auto bg-primary text-[9px] font-black px-1.5 py-0.5 rounded-full text-black">{badge}</span>}
    </>
  );

  const className = `flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all group w-full ${active ? 'bg-primary text-black font-black shadow-md shadow-primary/10' : 'hover:bg-gray-50 dark:hover:bg-white/5 text-gray-500 font-bold'}`;

  if (to) {
    return <Link to={to} className={className}>{content}</Link>;
  }
  
  return <button onClick={onClick} className={className}>{content}</button>;
};

const TabButton: React.FC<{ label: string; active?: boolean; onClick?: () => void }> = ({ label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`px-2 py-2 border-b-2 transition-all text-[11px] font-black tracking-tight relative ${active ? 'border-primary text-primary' : 'border-transparent text-gray-400'}`}
  >
    {label}
  </button>
);

const ApplicationCard: React.FC<{ application: any }> = ({ application: app }) => (
  <div className="bg-white dark:bg-[#1a2a1a] rounded-[2.5rem] p-8 shadow-[0_10px_40px_rgba(0,0,0,0.03)] border border-[#f0f5f0] dark:border-[#2a3a2a] flex gap-8 group">
    <div className="w-44 aspect-square rounded-[1.5rem] bg-cover bg-center shrink-0 border-4 border-white shadow-md" style={{ backgroundImage: `url("${app.imageUrl}")` }} />
    <div className="flex-1 flex flex-col justify-between">
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <div className="flex items-center gap-2 mb-2">
            <span className={`px-2 py-0.5 text-[8px] font-black rounded-full uppercase ${app.status === '审核中' ? 'bg-blue-50 text-blue-500' : 'bg-primary/10 text-primary'}`}>{app.status}</span>
            <span className="text-[9px] text-gray-400 font-bold uppercase">申请编号: #{app.id}</span>
          </div>
          <h3 className="text-2xl font-black text-[#0e1b0e] dark:text-white font-display tracking-tight">{app.petName}</h3>
          <p className="text-[10px] text-gray-400 font-bold">Sunny Day 动物收容所 • <span className="text-primary">西雅图, WA</span></p>
        </div>
        <Link to="/messages" className="flex items-center gap-2 px-4 py-2 bg-primary text-black text-[10px] font-black rounded-lg shadow-md shadow-primary/10 hover:scale-105 active:scale-95 transition-all">
          <span className="material-symbols-outlined text-base">forum</span>
          联系收容所
        </Link>
      </div>
      
      {/* Redesigned Progress Tracker */}
      <div className="mt-8 relative h-10 flex items-center">
        <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-100 dark:bg-white/5 -translate-y-1/2 rounded-full">
           <div 
            className="h-full bg-primary transition-all duration-1000" 
            style={{ width: `${(app.step - 1) * 33.33}%` }}
          />
        </div>
        <div className="relative z-10 flex justify-between w-full">
          <StepNode label="已提交" step={1} currentStep={app.step} />
          <StepNode label="面试中" step={2} currentStep={app.step} />
          <StepNode label="家访中" step={3} currentStep={app.step} />
          <StepNode label="已完成" step={4} currentStep={app.step} />
        </div>
      </div>
    </div>
  </div>
);

const StepNode: React.FC<{ label: string; step: number; currentStep: number }> = ({ label, step, currentStep }) => {
  const isCompleted = step < currentStep;
  const isCurrent = step === currentStep;
  
  return (
    <div className={`flex flex-col items-center gap-1.5`}>
      <div className={`size-8 rounded-full flex items-center justify-center border-[3px] border-white dark:border-[#1a2a1a] transition-all shadow-sm ${isCompleted || isCurrent ? 'bg-primary text-black' : 'bg-gray-100 text-gray-400'} ${isCurrent ? 'scale-125 z-10' : 'scale-90 opacity-60'}`}>
        {isCompleted ? (
          <span className="material-symbols-outlined text-sm font-black">check</span>
        ) : (
          <span className="text-[11px] font-black">{step}</span>
        )}
      </div>
      <span className={`text-[9px] font-black tracking-tighter uppercase ${isCurrent ? 'text-primary' : 'text-gray-400'}`}>{label}</span>
    </div>
  );
};

export default DashboardPage;
