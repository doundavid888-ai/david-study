import React from 'react';

export const Footer: React.FC<{ name: string }> = ({ name }) => {
  return (
    <footer className="bg-white border-t border-emerald-100 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center text-center md:text-left">
          
          {/* 左側：歷程摘要 */}
          <div>
            <span className="text-xs font-black uppercase text-emerald-800 tracking-wider">
              Learning Milestones
            </span>
            <p className="text-xs text-slate-500 mt-1">
              2025 入學南二中 • 2026 自主學習專案與科技探索
            </p>
          </div>

          {/* 中間：技能標籤小組 */}
          <div className="flex flex-wrap justify-center gap-2">
            <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-[11px] font-bold rounded-lg border border-emerald-100">
              科技專案
            </span>
            <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-[11px] font-bold rounded-lg border border-emerald-100">
              攝影後製
            </span>
            <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-[11px] font-bold rounded-lg border border-emerald-100">
              AI 應用探索
            </span>
            <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-[11px] font-bold rounded-lg border border-emerald-100">
              自主學習
            </span>
          </div>

          {/* 右側：版權與高中資訊 */}
          <div className="md:text-right">
            <p className="text-xs font-bold text-slate-800">
              Designed by <span className="text-emerald-700">{name || '蔡東庭'}</span> • © 2026 Portfolio
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              國立臺南第二高級中學 • 學生學習歷程
            </p>
          </div>

        </div>
      </div>
    </footer>
  );
};
