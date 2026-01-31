import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: 'Alex Johnson',
    email: 'alex.johnson@example.com',
    phone: '+1 (555) 123-4567',
    bio: '热爱动物，希望能给流浪宠物一个温暖的家。目前家里已经有一只金毛，想再领养一只伙伴。',
    notifications: {
      email: true,
      push: true,
      sms: false
    }
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleToggle = (key: keyof typeof formData.notifications) => {
    setFormData(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: !prev.notifications[key]
      }
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setLoading(false);
    alert('设置已保存！');
  };

  return (
    <div className="min-h-screen bg-[#fff9f4] dark:bg-slate-900 flex flex-col">
      {/* Header */}
      <div className="bg-white dark:bg-slate-800 shadow-sm p-4 sticky top-0 z-10 flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="text-gray-500 hover:text-[#ff812d]">
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <h1 className="text-xl font-bold text-[#8b4513] dark:text-orange-100">账号设置</h1>
      </div>

      <div className="flex-1 p-6 max-w-2xl mx-auto w-full pb-24">
        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* Profile Section */}
          <section className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
            <h2 className="text-lg font-black text-[#8b4513] dark:text-orange-200 mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined">person</span>
              个人资料
            </h2>
            
            <div className="flex flex-col items-center mb-8">
              <div className="relative">
                <div className="w-24 h-24 rounded-full bg-cover bg-center border-4 border-[#fff0e6]" style={{ backgroundImage: `url("https://picsum.photos/100?random=10")` }} />
                <button type="button" className="absolute bottom-0 right-0 bg-[#ff812d] text-white p-1.5 rounded-full shadow-lg hover:bg-[#e66a1b] transition-colors">
                  <span className="material-symbols-outlined text-sm">edit</span>
                </button>
              </div>
              <p className="mt-3 text-sm text-gray-500 font-bold">点击修改头像</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase">昵称</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-700 border-none rounded-xl focus:ring-2 focus:ring-[#ff812d] outline-none transition-all dark:text-white font-medium"
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase">邮箱</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-700 border-none rounded-xl focus:ring-2 focus:ring-[#ff812d] outline-none transition-all dark:text-white font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase">手机号</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-700 border-none rounded-xl focus:ring-2 focus:ring-[#ff812d] outline-none transition-all dark:text-white font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase">个人简介</label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  rows={3}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-700 border-none rounded-xl focus:ring-2 focus:ring-[#ff812d] outline-none transition-all dark:text-white font-medium resize-none"
                />
              </div>
            </div>
          </section>

          {/* Notifications Section */}
          <section className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
            <h2 className="text-lg font-black text-[#8b4513] dark:text-orange-200 mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined">notifications</span>
              通知设置
            </h2>
            
            <div className="space-y-4">
              <ToggleItem 
                label="邮件通知" 
                desc="接收领养申请状态更新和新宠上架通知"
                checked={formData.notifications.email} 
                onChange={() => handleToggle('email')} 
              />
              <ToggleItem 
                label="推送通知" 
                desc="在浏览器中接收实时消息提醒"
                checked={formData.notifications.push} 
                onChange={() => handleToggle('push')} 
              />
              <ToggleItem 
                label="短信通知" 
                desc="接收重要的安全验证和紧急通知"
                checked={formData.notifications.sms} 
                onChange={() => handleToggle('sms')} 
              />
            </div>
          </section>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="flex-1 py-3.5 bg-gray-100 text-gray-600 font-black rounded-xl hover:bg-gray-200 transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3.5 bg-[#ff812d] text-white font-black rounded-xl shadow-lg shadow-orange-500/20 hover:bg-[#e66a1b] disabled:opacity-50 transition-all flex justify-center items-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  保存中...
                </>
              ) : (
                '保存更改'
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

const ToggleItem: React.FC<{ label: string; desc: string; checked: boolean; onChange: () => void }> = ({ label, desc, checked, onChange }) => (
  <div className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-white/5 transition-colors cursor-pointer" onClick={onChange}>
    <div>
      <h3 className="text-sm font-bold text-gray-800 dark:text-white">{label}</h3>
      <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
    </div>
    <div className={`w-12 h-7 rounded-full p-1 transition-colors duration-300 ${checked ? 'bg-[#ff812d]' : 'bg-gray-200 dark:bg-slate-600'}`}>
      <div className={`w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-300 ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
    </div>
  </div>
);

export default SettingsPage;
