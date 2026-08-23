import React, { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { Hero } from '../components/Hero';
import { About } from '../components/About';
import { Projects } from '../components/Projects';
import { Timeline } from '../components/Timeline';
import { Skills } from '../components/Skills';
import { Footer } from '../components/Footer';
import { SiteProfile, ProjectItem, TimelineItem, SkillItem } from '../types';
import { 
  db, 
  defaultProfile, 
  defaultProjects, 
  defaultTimeline, 
  defaultSkills 
} from '../firebase';
import { doc, getDoc, collection, getDocs } from 'firebase/firestore';

export const PublicHome: React.FC = () => {
  const [profile, setProfile] = useState<SiteProfile>(defaultProfile);
  const [projects, setProjects] = useState<ProjectItem[]>(defaultProjects);
  const [timeline, setTimeline] = useState<TimelineItem[]>(defaultTimeline);
  const [skills, setSkills] = useState<SkillItem[]>(defaultSkills);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const loadSiteData = async () => {
      try {
        // 1. 基本資料 (Profile)
        const profileSnap = await getDoc(doc(db, 'siteProfile', 'main'));
        if (profileSnap.exists() && isMounted) {
          setProfile(profileSnap.data() as SiteProfile);
        }

        // 2. 作品資料 (Projects)
        const projSnap = await getDocs(collection(db, 'projects'));
        if (!projSnap.empty && isMounted) {
          const list: ProjectItem[] = [];
          projSnap.forEach((d) => list.push({ id: d.id, ...d.data() } as ProjectItem));
          if (list.length > 0) {
            setProjects(list);
          }
        }

        // 3. 學習歷程時間軸 (Timeline)
        const timeSnap = await getDocs(collection(db, 'timeline'));
        if (!timeSnap.empty && isMounted) {
          const list: TimelineItem[] = [];
          timeSnap.forEach((d) => list.push({ id: d.id, ...d.data() } as TimelineItem));
          if (list.length > 0) {
            setTimeline(list);
          }
        }

        // 4. 技能標籤 (Skills)
        const skillSnap = await getDocs(collection(db, 'skills'));
        if (!skillSnap.empty && isMounted) {
          const list: SkillItem[] = [];
          skillSnap.forEach((d) => list.push({ id: d.id, ...d.data() } as SkillItem));
          if (list.length > 0) {
            setSkills(list);
          }
        }
      } catch (err) {
        console.warn('載入 Firestore 即時資料中斷，自動採用初始範例資料進行展示:', err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadSiteData();

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
        <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-xs font-medium text-slate-500">正在載入學習歷程作品集...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAF9] text-slate-800 flex flex-col selection:bg-emerald-100 selection:text-emerald-900 font-sans">
      <Navbar name={profile.name} />
      <main className="flex-1">
        <Hero profile={profile} />
        <About profile={profile} />
        <Projects projects={projects} />
        <Timeline items={timeline} />
        <Skills skills={skills} />
      </main>
      <Footer name={profile.name} />
    </div>
  );
};
