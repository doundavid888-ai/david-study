import React, { useState, useEffect } from 'react';
import { Calendar, Tag, PlayCircle, ExternalLink, X, AlertCircle, Image as ImageIcon } from 'lucide-react';
import { ProjectItem, ProjectImageDoc } from '../types';
import { getGoogleDriveEmbedUrl } from '../utils/driveEmbed';
import { db } from '../firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

export const Projects: React.FC<{ projects: ProjectItem[] }> = ({ projects }) => {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [extraImages, setExtraImages] = useState<ProjectImageDoc[]>([]);
  const [loadingImages, setLoadingImages] = useState(false);

  useEffect(() => {
    if (!selectedProject) {
      setExtraImages([]);
      return;
    }

    const fetchImages = async () => {
      setLoadingImages(true);
      try {
        const q = query(collection(db, 'projectImages'), where('projectId', '==', selectedProject.id));
        const snap = await getDocs(q);
        const imgs: ProjectImageDoc[] = [];
        snap.forEach((doc) => imgs.push({ id: doc.id, ...doc.data() } as ProjectImageDoc));
        setExtraImages(imgs.sort((a, b) => (a.order || 0) - (b.order || 0)));
      } catch (err) {
        console.warn('載入專案附加照片中斷或未配置 Firebase:', err);
      } finally {
        setLoadingImages(false);
      }
    };

    fetchImages();
  }, [selectedProject]);

  const sortedProjects = [...projects].sort((a, b) => (a.order || 0) - (b.order || 0));

  return (
    <section id="projects" className="py-20 sm:py-24 bg-[#F8FAF9] border-t border-emerald-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-3 border border-emerald-100">
            <span>PORTFOLIO</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">精選成果與作品集</h2>
          <p className="mt-3 text-slate-500 text-sm leading-relaxed">
            點擊作品卡片即可展開完整歷程、問題挑戰、解決策略與學習反思
          </p>
        </div>

        {/* Project Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {sortedProjects.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedProject(item)}
              className="bg-white rounded-[28px] overflow-hidden border border-emerald-100/80 shadow-sm hover:shadow-2xl hover:border-emerald-300 transition-all duration-500 flex flex-col cursor-pointer group transform hover:-translate-y-2"
            >
              {/* 封面圖 */}
              <div className="relative h-52 w-full overflow-hidden bg-slate-100">
                <img
                  src={item.coverImage || 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80'}
                  alt={item.title}
                  className="w-full h-full object-cover grayscale-[15%] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
                />
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl text-xs font-bold text-emerald-700 flex items-center gap-1.5 border border-emerald-100 shadow-xs">
                  <Tag className="w-3 h-3" />
                  <span>{item.category || '專案'}</span>
                </div>
              </div>

              {/* 卡片文字摘要 */}
              <div className="p-7 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 mb-2">
                    <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{item.date}</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-emerald-700 transition-colors mb-2.5 line-clamp-1">
                    {item.title}
                  </h3>
                  <p className="text-slate-600 text-xs leading-relaxed line-clamp-3">
                    {item.summary}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-emerald-700">
                  <span>查看完整歷程與成果</span>
                  <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 詳細作品彈出視窗 (Modal) */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6">
          <div className="bg-white w-full max-w-3xl rounded-[32px] border border-emerald-100 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
            
            {/* Modal Header */}
            <div className="p-6 sm:p-8 border-b border-emerald-50 flex items-start justify-between bg-slate-50/50">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 mb-1.5">
                  <Tag className="w-3.5 h-3.5" />
                  <span>{selectedProject.category}</span>
                  <span>•</span>
                  <span>{selectedProject.date}</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900">{selectedProject.title}</h3>
              </div>
              <button
                onClick={() => setSelectedProject(null)}
                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
                aria-label="關閉"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content Body */}
            <div className="p-6 sm:p-8 overflow-y-auto space-y-6 text-sm text-slate-700">
              {/* 封面照片 */}
              {selectedProject.coverImage && (
                <div className="rounded-2xl overflow-hidden max-h-80 w-full bg-slate-100 border border-slate-100">
                  <img
                    src={selectedProject.coverImage}
                    alt={selectedProject.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* 完整作品內容 (content) */}
              <div>
                <h4 className="text-base font-bold text-slate-900 mb-2">完整作品內容</h4>
                <p className="leading-relaxed whitespace-pre-line text-slate-600">
                  {selectedProject.content || selectedProject.summary}
                </p>
              </div>

              {/* 製作過程遇到的問題 (challenge) */}
              {selectedProject.challenge && (
                <div className="bg-amber-50/80 border border-amber-200/80 rounded-2xl p-5">
                  <h4 className="text-sm font-bold text-amber-900 mb-1.5 flex items-center gap-1.5">
                    <span>製作過程遇到的問題與挑戰</span>
                  </h4>
                  <p className="text-amber-800 text-xs leading-relaxed whitespace-pre-line">
                    {selectedProject.challenge}
                  </p>
                </div>
              )}

              {/* 我是如何解決問題 (solution) */}
              {selectedProject.solution && (
                <div className="bg-emerald-50/80 border border-emerald-200/80 rounded-2xl p-5">
                  <h4 className="text-sm font-bold text-emerald-900 mb-1.5 flex items-center gap-1.5">
                    <span>我是如何解決問題</span>
                  </h4>
                  <p className="text-emerald-800 text-xs leading-relaxed whitespace-pre-line">
                    {selectedProject.solution}
                  </p>
                </div>
              )}

              {/* 學習心得與反思 (reflection) */}
              {selectedProject.reflection && (
                <div className="bg-blue-50/80 border border-blue-200/80 rounded-2xl p-5">
                  <h4 className="text-sm font-bold text-blue-900 mb-1.5 flex items-center gap-1.5">
                    <span>學習心得與反思</span>
                  </h4>
                  <p className="text-blue-800 text-xs leading-relaxed whitespace-pre-line">
                    {selectedProject.reflection}
                  </p>
                </div>
              )}

              {/* Google Drive 影片播放器 (videoUrl) */}
              {selectedProject.videoUrl && (() => {
                const { embedUrl, error } = getGoogleDriveEmbedUrl(selectedProject.videoUrl);
                if (error) {
                  return (
                    <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-2 text-rose-700 text-xs font-medium">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>{error}</span>
                    </div>
                  );
                }
                if (embedUrl) {
                  return (
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 mb-2.5 flex items-center gap-1.5">
                        <PlayCircle className="w-4 h-4 text-emerald-600" />
                        <span>專案影音展示 (Google Drive)</span>
                      </h4>
                      <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-slate-200 shadow-inner bg-black">
                        <iframe
                          src={embedUrl}
                          className="absolute inset-0 w-full h-full"
                          allow="autoplay"
                          title="Google Drive 專案影片"
                        ></iframe>
                      </div>
                    </div>
                  );
                }
                return null;
              })()}

              {/* 附加作品照片 (images, 最多 3 張) */}
              {extraImages.length > 0 && (
                <div>
                  <h4 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-emerald-600" />
                    <span>作品成果照片</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    {extraImages.map((img) => (
                      <div key={img.id} className="rounded-2xl overflow-hidden h-36 bg-slate-100 border border-slate-200 shadow-xs">
                        <img src={img.dataUrl} alt="專案成果" className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-5 border-t border-emerald-50 bg-slate-50 flex justify-end">
              <button
                onClick={() => setSelectedProject(null)}
                className="px-6 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs transition-colors"
              >
                關閉視窗
              </button>
            </div>

          </div>
        </div>
      )}
    </section>
  );
};
