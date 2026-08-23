import React from 'react';
import { Calendar } from 'lucide-react';
import { TimelineItem } from '../types';

export const Timeline: React.FC<{ items: TimelineItem[] }> = ({ items }) => {
  const sortedItems = [...items].sort((a, b) => (a.order || 0) - (b.order || 0));

  return (
    <section id="timeline" className="py-20 sm:py-24 bg-white border-t border-emerald-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-3 border border-emerald-100">
            <span>LEARNING TIMELINE</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">學習歷程時間軸</h2>
          <p className="mt-3 text-slate-500 text-sm leading-relaxed">
            記錄每一個關鍵的探索起點、專案完成與持續推進的里程碑
          </p>
        </div>

        <div className="relative border-l-2 border-emerald-200 ml-4 md:ml-36 space-y-10">
          {sortedItems.map((item) => (
            <div key={item.id} className="relative pl-7 group">
              {/* 節點小圓圈 */}
              <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-white border-4 border-emerald-600 group-hover:scale-125 transition-transform shadow-xs"></div>

              {/* 年份/時間標籤 (桌面端移至左側對齊) */}
              <div className="md:absolute md:-left-40 md:top-0.5 md:w-32 md:text-right mb-2 md:mb-0">
                <span className="inline-flex items-center gap-1.5 text-xs font-black text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100 shadow-xs">
                  <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{item.year}</span>
                </span>
              </div>

              {/* 卡片內容 */}
              <div className="bg-white rounded-2xl p-6 border border-emerald-100/90 shadow-xs hover:shadow-lg hover:border-emerald-200 transition-all">
                <h3 className="text-base font-bold text-slate-900 mb-2">{item.title}</h3>
                <p className="text-slate-600 text-xs leading-relaxed whitespace-pre-line">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
