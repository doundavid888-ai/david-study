export interface SiteProfile {
  name: string;
  school: string;
  grade: number | string;
  interests: string;
  bio: string;
  photoUrl: string;
  aboutContent: string;
  learningDirection: string;
  futureGoals: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  date: string;
  category: string;
  summary: string;
  content: string;
  challenge: string;
  solution: string;
  reflection: string;
  coverImage: string;
  videoUrl: string;
  order: number;
}

export interface ProjectImageDoc {
  id: string;
  projectId: string;
  dataUrl: string;
  caption?: string;
  order: number;
}

export interface TimelineItem {
  id: string;
  year: string;
  title: string;
  description: string;
  order: number;
}

export interface SkillItem {
  id: string;
  name: string;
  category?: string;
  order: number;
}
