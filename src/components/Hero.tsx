import React from 'react';
import { ArrowDown, BookOpen } from 'lucide-react';
import { SiteProfile } from '../types';

export const Hero: React.FC<{ profile: SiteProfile }> = ({ profile }) => {
  return (
    <section className="relative overflow-hidden bg-[#F8FAF9] py-14 sm:py-20 lg:py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* 左側資訊 */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left flex flex-col justify-center">
            
            {/* Live Pulsing Status Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold w-fit border border-emerald-100 mx-auto lg:mx-0 shadow-xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>
                {profile.school || '南二中'} 
                {profile.grade ? ` • ${profile.grade} 年級` : ''} 
                {profile.interests ? ` • ${profile.interests}愛好者` : ''}
              </span>
            </div>

            {/* Headline with Artistic Gradient */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-[1.12] text-slate-900 tracking-tight">
              透過科技與創作 <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500">
                {profile.name || '蔡東庭'} 的學習歷程
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-lg mx-auto lg:mx-0 font-normal">
              {profile.bio || '喜歡透過科技與創作解決生活中的問題，記錄校園微光與日常實作。'}
            </p>

            <div className="pt-2 flex flex-wrap gap-4 justify-center lg:justify-start">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 px-8 py-4 bg-emerald-600 text-white rounded-2xl font-bold shadow-xl shadow-emerald-200 hover:bg-emerald-700 hover:shadow-emerald-300 transition-all transform hover:-translate-y-0.5"
              >
                <span>瀏覽作品集</span>
                <ArrowDown className="w-4 h-4" />
              </a>
              <a
                href="#about"
                className="inline-flex items-center gap-2 px-8 py-4 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold hover:bg-slate-50 transition-all shadow-xs"
              >
                <BookOpen className="w-4 h-4 text-emerald-600" />
                <span>認識我與目標</span>
              </a>
            </div>
          </div>

          {/* 右側個人照片 - Artistic Layered Offset */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-72 h-80 sm:w-80 sm:h-96 md:w-[340px] md:h-[420px]">
              {/* Layered Decorative Backdrop */}
              <div className="absolute inset-0 bg-emerald-100 rounded-[40px] rotate-3 translate-x-3 translate-y-3 sm:translate-x-4 sm:translate-y-4"></div>
              
              {/* Main Card with Subtle Grayscale Hover */}
              <div className="relative h-full w-full bg-white rounded-[40px] border border-emerald-100 shadow-2xl overflow-hidden group">
                <img
                  src={profile.photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
                  alt={profile.name || '蔡東庭'}
                  className="w-full h-full object-cover grayscale-[15%] group-hover:grayscale-0 transition-all duration-500"
                />
                <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 bg-gradient-to-t from-black/85 via-black/40 to-transparent text-white">
                  <p className="text-emerald-400 font-bold text-xs mb-1 uppercase tracking-widest">
                    {profile.school || '南二中'} • {profile.interests || '攝影'}
                  </p>
                  <h3 className="text-2xl font-bold">{profile.name || '蔡東庭'}</h3>
                  <p className="text-xs text-slate-300 mt-1 line-clamp-1 opacity-90">
                    {profile.bio || '學生學習歷程個人作品集'}
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
