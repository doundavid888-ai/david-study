import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { SkillItem } from '../types';

export const Skills: React.FC<{ skills: SkillItem[] }> = ({ skills }) => {
  const sortedSkills = [...skills].sort((a, b) => (a.order || 0) - (b.order || 0));

  return (
    <section id="skills" className="py-20 sm:py-24 bg-[#F8FAF9] border-t border-emerald-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        
        {/* Section Header */}
        <div className="max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-3 border border-emerald-100">
            <span>SKILLS & ABILITIES</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">多元技能與實作軟實力</h2>
          <p className="mt-3 text-slate-500 text-sm leading-relaxed">
            不使用主觀的百分比數值，呈現真實鍛鍊與持續精進的核心專案能力
          </p>
        </div>

        {/* Skill Pills */}
        <div className="flex flex-wrap justify-center gap-3.5">
          {sortedSkills.map((skill) => (
            <div
              key={skill.id}
              className="inline-flex items-center gap-2.5 px-5 py-3 rounded-2xl bg-white border border-emerald-100/90 text-slate-800 text-sm font-bold shadow-xs hover:border-emerald-300 hover:text-emerald-800 hover:bg-emerald-50/50 hover:shadow-md transition-all cursor-default group"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 group-hover:scale-110 transition-transform" />
              <span>{skill.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
