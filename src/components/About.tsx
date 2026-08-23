import React from 'react';
import { Target, Compass, BookOpen } from 'lucide-react';
import { SiteProfile } from '../types';

export const About: React.FC<{ profile: SiteProfile }> = ({ profile }) => {
  return (
    <section id="about" className="py-20 sm:py-24 bg-white border-t border-emerald-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-3 border border-emerald-100">
            <span>ABOUT ME</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">關於我與自主學習</h2>
          <p className="mt-3 text-slate-500 text-sm leading-relaxed">
            探索科技、記錄光影，在自主實作與專案挑戰中體會解決問題的成就感
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* 自我介紹 */}
          <div className="bg-white rounded-[28px] p-8 border border-emerald-100/90 shadow-sm hover:shadow-xl hover:border-emerald-300 transition-all duration-300 flex flex-col justify-between group">
            <div>
              <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl border border-emerald-100 flex items-center justify-center mb-6 group-hover:scale-105 transition-transform">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-3">自我介紹與興趣</h3>
              <p className="text-slate-600 leading-relaxed text-sm whitespace-pre-line">
                {profile.aboutContent || '我是蔡東庭，目前就讀南二中一年級。平時熱愛攝影與科技專案探索，喜歡記錄生活中的光影變化，並嘗試運用程式語言與人工智慧工具，將生活中的靈感轉化為實際專案。'}
              </p>
            </div>
            {profile.interests && (
              <div className="mt-8 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-emerald-800 font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span>核心興趣：{profile.interests}</span>
              </div>
            )}
          </div>

          {/* 學習方向與目前正在學習的內容 */}
          <div className="bg-white rounded-[28px] p-8 border border-emerald-100/90 shadow-sm hover:shadow-xl hover:border-emerald-300 transition-all duration-300 flex flex-col justify-between group">
            <div>
              <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl border border-emerald-100 flex items-center justify-center mb-6 group-hover:scale-105 transition-transform">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-3">學習方向與進行中探索</h3>
              <p className="text-slate-600 leading-relaxed text-sm whitespace-pre-line">
                {profile.learningDirection || '目前著重於 AI 應用探索、自主學習專題開發、影像後製與基礎前端架構設計。'}
              </p>
            </div>
            <div className="mt-8 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-emerald-800 font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>自主研習 • 跨領域整合</span>
            </div>
          </div>

          {/* 未來目標 */}
          <div className="bg-white rounded-[28px] p-8 border border-emerald-100/90 shadow-sm hover:shadow-xl hover:border-emerald-300 transition-all duration-300 flex flex-col justify-between group">
            <div>
              <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl border border-emerald-100 flex items-center justify-center mb-6 group-hover:scale-105 transition-transform">
                <Target className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-3">未來想挑戰的事情</h3>
              <p className="text-slate-600 leading-relaxed text-sm whitespace-pre-line">
                {profile.futureGoals || '期許自己在高中階段能完成跨領域的科技作品，並結合攝影美感做出對校園或社會有影響力的專題。'}
              </p>
            </div>
            <div className="mt-8 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-emerald-800 font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>持續精進 • 勇於挑戰</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
