import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-background-dark/80 backdrop-blur-md border-b border-solid border-[#e7f3e7] dark:border-white/10 px-4 md:px-20 lg:px-40 py-3">
      <div className="flex items-center justify-between whitespace-nowrap">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-3 text-[#0e1b0e] dark:text-white group">
            <div className="size-8 bg-primary rounded-lg flex items-center justify-center text-white rotate-0 group-hover:rotate-12 transition-transform shadow-lg shadow-primary/20">
              <span className="material-symbols-outlined text-xl font-bold">pets</span>
            </div>
            <h2 className="text-xl font-bold leading-tight tracking-[-0.015em] font-display">PawHome</h2>
          </Link>
          <label className="hidden md:flex flex-col min-w-40 !h-10 max-w-64">
            <div className="flex w-full flex-1 items-stretch rounded-xl h-full">
              <div className="text-[#4e974e] flex border-none bg-[#e7f3e7] dark:bg-white/5 items-center justify-center pl-4 rounded-l-xl">
                <span className="material-symbols-outlined text-xl">search</span>
              </div>
              <input
                className="form-input flex w-full min-w-0 flex-1 border-none bg-[#e7f3e7] dark:bg-white/5 focus:outline-0 focus:ring-0 text-[#0e1b0e] dark:text-white placeholder:text-[#4e974e] px-4 rounded-r-xl text-base font-normal"
                placeholder="搜索宠物、机构..."
              />
            </div>
          </label>
        </div>
        <div className="flex flex-1 justify-end gap-6 items-center">
          <nav className="hidden lg:flex items-center gap-8">
            <Link to="/publish-pet" className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-1">
              <span className="material-symbols-outlined text-lg">add_circle</span>
              发布送养
            </Link>
            <Link to="/" className="text-sm font-medium hover:text-primary transition-colors">浏览宠物</Link>
            {user && (
              <Link to="/dashboard?tab=my_pets" className="text-sm font-medium hover:text-primary transition-colors">我发布的</Link>
            )}
            <Link to="/dashboard" className="text-sm font-medium hover:text-primary transition-colors">我的控制台</Link>
          </nav>
          
          {user ? (
            <div className="flex items-center gap-3 pl-4 border-l border-gray-100 dark:border-white/10">
              <Link to="/dashboard" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-bold text-[#0e1b0e] dark:text-white leading-none">{user.username}</p>
                  <p className="text-[10px] text-primary font-bold uppercase mt-0.5">普通会员</p>
                </div>
                <div className="size-9 rounded-full bg-cover bg-center border-2 border-primary bg-gray-200 flex items-center justify-center text-primary font-bold">
                  {user.username.charAt(0).toUpperCase()}
                </div>
              </Link>
              <button onClick={handleLogout} className="text-gray-500 hover:text-red-500 transition-colors" title="退出登录">
                <span className="material-symbols-outlined">logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-4 pl-4 border-l border-gray-100 dark:border-white/10">
              <Link to="/login" className="text-sm font-bold text-gray-700 hover:text-primary transition-colors">
                登录
              </Link>
              <Link to="/register" className="px-4 py-2 bg-primary text-white text-sm font-bold rounded-lg hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20">
                注册
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
