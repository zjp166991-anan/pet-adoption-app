
import React from 'react';
import { Link } from 'react-router-dom';

const Footer: React.FC = () => {
  return (
    <footer className="bg-white dark:bg-[#122017] border-t border-[#e7f3e7] dark:border-white/10 pt-20 pb-10 px-6 md:px-20 lg:px-40 mt-20">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-20">
          {/* Brand and Description */}
          <div className="col-span-1">
            <div className="flex items-center gap-3 text-primary mb-6">
              <div className="size-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
                <span className="material-symbols-outlined text-2xl font-bold">pets</span>
              </div>
              <span className="text-2xl font-black text-[#0e1b0e] dark:text-white font-display tracking-tight">PawHome</span>
            </div>
            <p className="text-sm text-[#4e974e] dark:text-gray-400 mb-8 leading-relaxed max-w-[240px] font-medium">
              自 2024 年起，我们致力于为每一颗孤独的心寻找最温暖的肉垫。每一次领养都在改变生命。
            </p>
            <div className="flex gap-4">
              <a className="size-11 flex items-center justify-center rounded-2xl bg-[#e7f3e7] dark:bg-white/5 text-[#4e974e] hover:bg-primary hover:text-white transition-all shadow-sm group" href="javascript:void(0)">
                <span className="material-symbols-outlined text-2xl group-hover:scale-110 transition-transform">public</span>
              </a>
              <a className="size-11 flex items-center justify-center rounded-2xl bg-[#e7f3e7] dark:bg-white/5 text-[#4e974e] hover:bg-primary hover:text-white transition-all shadow-sm group" href="javascript:void(0)">
                <span className="material-symbols-outlined text-2xl group-hover:scale-110 transition-transform">forum</span>
              </a>
            </div>
          </div>

          {/* Adoption Links */}
          <div className="md:pl-10">
            <h5 className="font-black mb-8 text-lg text-[#0e1b0e] dark:text-white font-display">领养</h5>
            <ul className="space-y-5 text-sm text-[#4e974e] dark:text-gray-400 font-bold">
              <li>
                <Link className="hover:text-primary transition-colors inline-flex items-center gap-3 group" to="/">
                  <span className="size-2.5 bg-primary rounded-full shadow-[0_0_10px_rgba(57,224,121,0.6)] group-hover:scale-125 transition-transform"></span> 待领养狗狗
                </Link>
              </li>
              <li>
                <a className="hover:text-primary transition-colors inline-flex items-center gap-3 group" href="javascript:void(0)">
                  <span className="size-2.5 bg-primary rounded-full shadow-[0_0_10px_rgba(57,224,121,0.6)] group-hover:scale-125 transition-transform"></span> 待领养猫咪
                </a>
              </li>
              <li>
                <a className="hover:text-primary transition-colors inline-flex items-center gap-3 group" href="javascript:void(0)">
                  <span className="size-2.5 bg-primary rounded-full shadow-[0_0_10px_rgba(57,224,121,0.6)] group-hover:scale-125 transition-transform"></span> 寻找救助机构
                </a>
              </li>
            </ul>
          </div>

          {/* Resource Links */}
          <div className="md:pl-10">
            <h5 className="font-black mb-8 text-lg text-[#0e1b0e] dark:text-white font-display">资源</h5>
            <ul className="space-y-5 text-sm text-[#4e974e] dark:text-gray-400 font-bold">
              <li>
                <a className="hover:text-secondary transition-colors inline-flex items-center gap-3 group" href="javascript:void(0)">
                  <span className="size-2.5 bg-secondary rounded-full shadow-[0_0_10px_rgba(123,211,234,0.6)] group-hover:scale-125 transition-transform"></span> 新宠物指南
                </a>
              </li>
              <li>
                <a className="hover:text-secondary transition-colors inline-flex items-center gap-3 group" href="javascript:void(0)">
                  <span className="size-2.5 bg-secondary rounded-full shadow-[0_0_10px_rgba(123,211,234,0.6)] group-hover:scale-125 transition-transform"></span> 领养流程
                </a>
              </li>
              <li>
                <a className="hover:text-secondary transition-colors inline-flex items-center gap-3 group" href="javascript:void(0)">
                  <span className="size-2.5 bg-secondary rounded-full shadow-[0_0_10px_rgba(123,211,234,0.6)] group-hover:scale-125 transition-transform"></span> 宠物健康 FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h5 className="font-black mb-8 text-lg text-[#0e1b0e] dark:text-white font-display">萌宠简报</h5>
            <p className="text-sm text-[#4e974e] dark:text-gray-400 mb-6 font-medium leading-relaxed">获取最新的宠物成功领养故事和新闻。</p>
            <div className="relative group max-w-[320px]">
              <input
                className="w-full bg-[#e7f3e7] dark:bg-white/5 border-none rounded-2xl py-4.5 pl-6 pr-24 text-sm focus:ring-4 focus:ring-primary/20 placeholder:text-[#4e974e]/50 text-[#0e1b0e] dark:text-white transition-all font-bold"
                placeholder="你的邮箱地址"
                type="email"
              />
              <button className="absolute right-2 top-2 bottom-2 bg-primary text-black font-black px-6 rounded-xl text-xs hover:scale-105 active:scale-95 transition-all shadow-md shadow-primary/20">
                加入
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="pt-10 border-t border-[#e7f3e7] dark:border-white/5 flex flex-col md:flex-row justify-between items-center gap-8 text-[13px] text-[#4e974e] dark:text-gray-500 font-bold tracking-tight">
          <p className="opacity-80">© 2024 PawHome Inc. 保留所有权利。用心关爱小动物。</p>
          <div className="flex gap-12">
            <a href="javascript:void(0)" className="hover:text-primary transition-colors underline-offset-4 hover:underline">隐私权政策</a>
            <a href="javascript:void(0)" className="hover:text-primary transition-colors underline-offset-4 hover:underline">使用条款</a>
            <a href="javascript:void(0)" className="hover:text-primary transition-colors underline-offset-4 hover:underline">饼干设置</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
