import React, { useState, useEffect } from 'react';
import { 
  auth, 
  googleProvider, 
  db, 
  ADMIN_EMAIL, 
  defaultProfile, 
  defaultProjects, 
  defaultTimeline, 
  defaultSkills 
} from '../firebase';
import { 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  User 
} from 'firebase/auth';
import { 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where 
} from 'firebase/firestore';
import { SiteProfile, ProjectItem, TimelineItem, SkillItem, ProjectImageDoc } from '../types';
import { compressImageToWebP } from '../utils/imageCompressor';
import { getGoogleDriveEmbedUrl } from '../utils/driveEmbed';
import { 
  ShieldCheck, 
  LogOut, 
  UserCheck, 
  FolderKanban, 
  Milestone, 
  Wrench, 
  Save, 
  Plus, 
  Trash2, 
  Edit2, 
  Image as ImageIcon, 
  AlertCircle, 
  CheckCircle,
  ExternalLink,
  ChevronUp,
  ChevronDown
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'profile' | 'projects' | 'timeline' | 'skills'>('profile');

  // 資料庫狀態
  const [profile, setProfile] = useState<SiteProfile>(defaultProfile);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [timeline, setTimeline] = useState<TimelineItem[]>([]);
  const [skills, setSkills] = useState<SkillItem[]>([]);

  // 專案編輯狀態
  const [editingProject, setEditingProject] = useState<Partial<ProjectItem> | null>(null);
  const [projectImages, setProjectImages] = useState<ProjectImageDoc[]>([]);

  // 狀態通知
  const [statusMsg, setStatusMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [saving, setSaving] = useState(false);
  const [compressing, setCompressing] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      setAuthLoading(false);
      if (user && user.email === ADMIN_EMAIL) {
        await loadAllAdminData();
      }
    });
    return () => unsubscribe();
  }, []);

  const showStatus = (text: string, type: 'success' | 'error' = 'success') => {
    setStatusMsg({ text, type });
    setTimeout(() => setStatusMsg(null), 4000);
  };

  const loadAllAdminData = async () => {
    try {
      // 1. Profile
      const pSnap = await getDoc(doc(db, 'siteProfile', 'main'));
      if (pSnap.exists()) {
        setProfile(pSnap.data() as SiteProfile);
      } else {
        setProfile(defaultProfile);
      }

      // 2. Projects
      const projSnap = await getDocs(collection(db, 'projects'));
      const projList: ProjectItem[] = [];
      projSnap.forEach((d) => projList.push({ id: d.id, ...d.data() } as ProjectItem));
      setProjects(projList.length > 0 ? projList.sort((a, b) => (a.order || 0) - (b.order || 0)) : defaultProjects);

      // 3. Timeline
      const tSnap = await getDocs(collection(db, 'timeline'));
      const tList: TimelineItem[] = [];
      tSnap.forEach((d) => tList.push({ id: d.id, ...d.data() } as TimelineItem));
      setTimeline(tList.length > 0 ? tList.sort((a, b) => (a.order || 0) - (b.order || 0)) : defaultTimeline);

      // 4. Skills
      const sSnap = await getDocs(collection(db, 'skills'));
      const sList: SkillItem[] = [];
      sSnap.forEach((d) => sList.push({ id: d.id, ...d.data() } as SkillItem));
      setSkills(sList.length > 0 ? sList.sort((a, b) => (a.order || 0) - (b.order || 0)) : defaultSkills);
    } catch (err: any) {
      showStatus('從 Firestore 載入資料失敗，請確認 Firebase Rules: ' + err.message, 'error');
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      showStatus('登入失敗: ' + err.message, 'error');
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setEditingProject(null);
  };

  // 1. 儲存個人基本資料
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await setDoc(doc(db, 'siteProfile', 'main'), profile);
      showStatus('個人基本資料已成功儲存至 Firestore！');
    } catch (err: any) {
      showStatus('儲存失敗: ' + err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  // 個人大頭貼上傳壓縮
  const handleProfilePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCompressing(true);
    try {
      const base64 = await compressImageToWebP(file, 800, 250);
      setProfile({ ...profile, photoUrl: base64 });
      showStatus('大頭貼已完成 WebP 壓縮與載入！請記得點擊「儲存基本資料」');
    } catch (err: any) {
      showStatus(err.message || '圖片壓縮失敗', 'error');
    } finally {
      setCompressing(false);
    }
  };

  // 2. 專案管理
  const handleStartNewProject = () => {
    setEditingProject({
      title: '',
      date: new Date().toISOString().slice(0, 7),
      category: '專案創作',
      summary: '',
      content: '',
      challenge: '',
      solution: '',
      reflection: '',
      coverImage: '',
      videoUrl: '',
      order: projects.length + 1
    });
    setProjectImages([]);
  };

  const handleEditProject = async (p: ProjectItem) => {
    setEditingProject({ ...p });
    // 載入該專案的附加照片 (projectImages)
    try {
      const q = query(collection(db, 'projectImages'), where('projectId', '==', p.id));
      const snap = await getDocs(q);
      const imgs: ProjectImageDoc[] = [];
      snap.forEach((d) => imgs.push({ id: d.id, ...d.data() } as ProjectImageDoc));
      setProjectImages(imgs);
    } catch (err) {
      console.warn('載入專案照片中斷:', err);
    }
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject || !editingProject.title?.trim()) {
      showStatus('請填寫作品名稱', 'error');
      return;
    }
    setSaving(true);
    try {
      let currentProjectId = editingProject.id;

      if (currentProjectId && !currentProjectId.startsWith('demo-')) {
        // 更新現有專案
        const { id, ...dataToSave } = editingProject;
        await updateDoc(doc(db, 'projects', currentProjectId), dataToSave);
      } else {
        // 新增專案 (或將 demo 資料持久化成正式文件)
        const { id, ...dataToSave } = editingProject;
        const docRef = await addDoc(collection(db, 'projects'), dataToSave);
        currentProjectId = docRef.id;
      }

      await loadAllAdminData();
      setEditingProject(null);
      setProjectImages([]);
      showStatus('作品資料已成功儲存至 Firestore！');
    } catch (err: any) {
      showStatus('儲存作品失敗: ' + err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (!window.confirm('確定要刪除這個作品嗎？此操作無法復原。')) return;
    try {
      if (!id.startsWith('demo-')) {
        await deleteDoc(doc(db, 'projects', id));
      }
      setProjects(projects.filter((p) => p.id !== id));
      showStatus('作品已成功刪除');
    } catch (err: any) {
      showStatus('刪除失敗: ' + err.message, 'error');
    }
  };

  // 封面圖片壓縮上傳
  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProject) return;
    setCompressing(true);
    try {
      const base64 = await compressImageToWebP(file, 1200, 350);
      setEditingProject({ ...editingProject, coverImage: base64 });
      showStatus('封面圖片已壓縮並載入預覽！');
    } catch (err: any) {
      showStatus(err.message, 'error');
    } finally {
      setCompressing(false);
    }
  };

  // 專案附加圖片壓縮上傳 (每個專案最多 3 張，獨立文件儲存)
  const handleExtraImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProject) return;
    if (projectImages.length >= 3) {
      showStatus('每個作品最多只能上傳 3 張附加成果照片。', 'error');
      return;
    }
    setCompressing(true);
    try {
      const base64 = await compressImageToWebP(file, 1200, 350);
      const newImgDoc: ProjectImageDoc = {
        id: 'tmp-' + Date.now(),
        projectId: editingProject.id || 'pending',
        dataUrl: base64,
        order: projectImages.length + 1
      };

      if (editingProject.id && !editingProject.id.startsWith('demo-')) {
        const added = await addDoc(collection(db, 'projectImages'), {
          projectId: editingProject.id,
          dataUrl: base64,
          order: projectImages.length + 1
        });
        newImgDoc.id = added.id;
      }

      setProjectImages([...projectImages, newImgDoc]);
      showStatus('附加圖片已壓縮並加入！');
    } catch (err: any) {
      showStatus(err.message, 'error');
    } finally {
      setCompressing(false);
    }
  };

  const handleDeleteProjectImage = async (imgId: string) => {
    try {
      if (!imgId.startsWith('tmp-')) {
        await deleteDoc(doc(db, 'projectImages', imgId));
      }
      setProjectImages(projectImages.filter((img) => img.id !== imgId));
      showStatus('附加照片已移除');
    } catch (err: any) {
      showStatus('移除照片失敗: ' + err.message, 'error');
    }
  };

  // 3. 時間軸管理
  const handleAddTimeline = async () => {
    const newItem: Omit<TimelineItem, 'id'> = {
      year: new Date().getFullYear().toString(),
      title: '新學習歷程事件',
      description: '請填寫此階段的重要學習內容或競賽歷程',
      order: timeline.length + 1
    };
    try {
      const ref = await addDoc(collection(db, 'timeline'), newItem);
      setTimeline([...timeline, { id: ref.id, ...newItem }]);
      showStatus('已新增學習歷程節點');
    } catch (err: any) {
      showStatus('新增失敗: ' + err.message, 'error');
    }
  };

  const handleUpdateTimelineItem = async (id: string, updated: Partial<TimelineItem>) => {
    try {
      if (!id.startsWith('t-')) {
        await updateDoc(doc(db, 'timeline', id), updated);
      }
      setTimeline(timeline.map((t) => (t.id === id ? { ...t, ...updated } : t)));
      showStatus('已更新時間軸內容');
    } catch (err: any) {
      showStatus('更新失敗: ' + err.message, 'error');
    }
  };

  const handleDeleteTimelineItem = async (id: string) => {
    if (!window.confirm('確定要刪除這個學習歷程節點嗎？')) return;
    try {
      if (!id.startsWith('t-')) {
        await deleteDoc(doc(db, 'timeline', id));
      }
      setTimeline(timeline.filter((t) => t.id !== id));
      showStatus('已刪除歷程節點');
    } catch (err: any) {
      showStatus('刪除失敗: ' + err.message, 'error');
    }
  };

  // 4. 技能管理
  const handleAddSkill = async () => {
    const name = window.prompt('請輸入新技能名稱 (例如: Python, 攝影, 簡報設計, Arduino, AI)');
    if (!name || !name.trim()) return;
    try {
      const newSkill = { name: name.trim(), order: skills.length + 1 };
      const ref = await addDoc(collection(db, 'skills'), newSkill);
      setSkills([...skills, { id: ref.id, ...newSkill }]);
      showStatus('已新增技能標籤');
    } catch (err: any) {
      showStatus('新增失敗: ' + err.message, 'error');
    }
  };

  const handleDeleteSkill = async (id: string) => {
    try {
      if (!id.startsWith('s-')) {
        await deleteDoc(doc(db, 'skills', id));
      }
      setSkills(skills.filter((s) => s.id !== id));
      showStatus('已移除技能標籤');
    } catch (err: any) {
      showStatus('移除失敗: ' + err.message, 'error');
    }
  };

  // Loading 狀態
  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // 尚未登入
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white max-w-md w-full rounded-2xl shadow-xl border border-slate-200/80 p-8 text-center">
          <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight mb-2">學習歷程管理後台</h1>
          <p className="text-slate-500 text-xs leading-relaxed mb-6">
            請使用管理員指定的 Google 帳號 (<span className="font-semibold text-emerald-700">{ADMIN_EMAIL}</span>) 登入以管理網站內容與作品。
          </p>
          <button
            onClick={handleGoogleLogin}
            className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
          >
            <UserCheck className="w-5 h-5" />
            <span>使用 Google 帳號登入</span>
          </button>
        </div>
      </div>
    );
  }

  // 已登入但不是管理員帳號
  if (currentUser.email !== ADMIN_EMAIL) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white max-w-md w-full rounded-2xl shadow-xl border border-rose-100 p-8 text-center">
          <div className="w-14 h-14 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">權限不足</h2>
          <p className="text-slate-600 text-xs leading-relaxed mb-2">
            目前登入帳號：<span className="font-mono text-slate-700 font-semibold">{currentUser.email}</span>
          </p>
          <p className="text-rose-600 text-xs font-semibold mb-6">
            此帳號沒有網站管理權限。僅限 {ADMIN_EMAIL} 管理修改。
          </p>
          <button
            onClick={handleLogout}
            className="w-full py-3 px-4 bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            <span>登出並切換帳號</span>
          </button>
        </div>
      </div>
    );
  }

  // 管理後台主操作面板
  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 flex flex-col selection:bg-emerald-100 selection:text-emerald-900">
      {/* 頂部狀態通知列 */}
      {statusMsg && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl shadow-lg border text-xs font-semibold flex items-center gap-2 animate-in fade-in ${
          statusMsg.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
        }`}>
          {statusMsg.type === 'success' ? <CheckCircle className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-rose-600" />}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Admin 頂部列 */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-xs">
              AD
            </div>
            <div>
              <h1 className="text-sm font-bold text-slate-900 leading-tight">學習歷程管理後台</h1>
              <p className="text-[11px] text-slate-500">{currentUser.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors flex items-center gap-1"
            >
              <span>查看公開首頁</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <button
              onClick={handleLogout}
              className="text-xs px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 font-medium transition-colors flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>登出</span>
            </button>
          </div>
        </div>
      </header>

      {/* 導覽分頁 */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex gap-2 sm:gap-4 overflow-x-auto py-2">
          <button
            onClick={() => { setActiveTab('profile'); setEditingProject(null); }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'profile' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>基本資料管理</span>
          </button>
          <button
            onClick={() => setActiveTab('projects')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'projects' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FolderKanban className="w-4 h-4" />
            <span>作品專案管理 ({projects.length})</span>
          </button>
          <button
            onClick={() => { setActiveTab('timeline'); setEditingProject(null); }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'timeline' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Milestone className="w-4 h-4" />
            <span>學習歷程時間軸 ({timeline.length})</span>
          </button>
          <button
            onClick={() => { setActiveTab('skills'); setEditingProject(null); }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'skills' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Wrench className="w-4 h-4" />
            <span>技能標籤管理 ({skills.length})</span>
          </button>
        </div>
      </div>

      {/* 主工作內容區 */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex-1 w-full">
        {/* Tab 1: 基本資料 */}
        {activeTab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">個人基本資料設定</h2>
                <p className="text-xs text-slate-500">修改後的內容儲存後將同步寫入 Firestore 並更新於前台</p>
              </div>
              <button
                type="submit"
                disabled={saving || compressing}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-all flex items-center gap-2 disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? '儲存中...' : '儲存基本資料'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">姓名</label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">學校</label>
                <input
                  type="text"
                  value={profile.school}
                  onChange={(e) => setProfile({ ...profile, school: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">年級 (數字或文字)</label>
                <input
                  type="text"
                  value={profile.grade}
                  onChange={(e) => setProfile({ ...profile, grade: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">我的興趣</label>
                <input
                  type="text"
                  value={profile.interests}
                  onChange={(e) => setProfile({ ...profile, interests: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">一句自我介紹 (Hero 標語)</label>
              <input
                type="text"
                value={profile.bio}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            {/* 個人照片上傳 (WebP 壓縮) */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <label className="block text-xs font-bold text-slate-700 mb-2">個人照片 (瀏覽器端 WebP 自動壓縮)</label>
              <div className="flex items-center gap-4">
                <img
                  src={profile.photoUrl || 'https://via.placeholder.com/150'}
                  alt="Avatar Preview"
                  className="w-16 h-16 rounded-xl object-cover border border-slate-200 bg-white"
                />
                <div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleProfilePhotoUpload}
                    className="text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-emerald-100 file:text-emerald-800 hover:file:bg-emerald-200 cursor-pointer"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">選取後將自動縮小至 800px 並壓縮為 WebP 格式 (&lt; 250KB)</p>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">關於我 - 自我介紹內容</label>
              <textarea
                rows={3}
                value={profile.aboutContent}
                onChange={(e) => setProfile({ ...profile, aboutContent: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">學習方向 / 目前正在學習的內容</label>
                <textarea
                  rows={3}
                  value={profile.learningDirection}
                  onChange={(e) => setProfile({ ...profile, learningDirection: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">未來想挑戰的事情 / 目標</label>
                <textarea
                  rows={3}
                  value={profile.futureGoals}
                  onChange={(e) => setProfile({ ...profile, futureGoals: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>
            </div>
          </form>
        )}

        {/* Tab 2: 作品專案管理 */}
        {activeTab === 'projects' && (
          <div className="space-y-6">
            {!editingProject ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">作品專案列表</h2>
                    <p className="text-xs text-slate-500">管理、新增或調整作品的詳細內容與相片</p>
                  </div>
                  <button
                    onClick={handleStartNewProject}
                    className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-all flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>新增作品</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {projects.map((p) => (
                    <div key={p.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex gap-4 items-start">
                      <img
                        src={p.coverImage || 'https://via.placeholder.com/100'}
                        alt={p.title}
                        className="w-24 h-24 rounded-xl object-cover flex-shrink-0 bg-slate-100"
                      />
                      <div className="flex-1 min-w-0">
                        <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                          {p.category || '專案'} • {p.date}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900 mt-1 truncate">{p.title}</h3>
                        <p className="text-xs text-slate-500 line-clamp-2 mt-1">{p.summary}</p>
                        
                        <div className="mt-3 flex gap-2">
                          <button
                            onClick={() => handleEditProject(p)}
                            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium flex items-center gap-1"
                          >
                            <Edit2 className="w-3 h-3" />
                            <span>編輯</span>
                          </button>
                          <button
                            onClick={() => handleDeleteProject(p.id)}
                            className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-xs font-medium flex items-center gap-1"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>刪除</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              /* 作品編輯表單 */
              <form onSubmit={handleSaveProject} className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      {editingProject.id ? '編輯作品' : '新增作品'}
                    </h2>
                    <p className="text-xs text-slate-500">完整記錄作品的製作問題、解決歷程與學習心得</p>
                  </div>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setEditingProject(null)}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-medium"
                    >
                      取消
                    </button>
                    <button
                      type="submit"
                      disabled={saving || compressing}
                      className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm flex items-center gap-2 disabled:opacity-50"
                    >
                      <Save className="w-4 h-4" />
                      <span>{saving ? '儲存中...' : '儲存專案'}</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">作品名稱 (title) *</label>
                    <input
                      type="text"
                      value={editingProject.title || ''}
                      onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">完成日期 (date, 例如: 2026-03)</label>
                    <input
                      type="text"
                      value={editingProject.date || ''}
                      onChange={(e) => setEditingProject({ ...editingProject, date: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">分類 (category, 例如: 攝影創作, AI專案)</label>
                    <input
                      type="text"
                      value={editingProject.category || ''}
                      onChange={(e) => setEditingProject({ ...editingProject, category: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white outline-none"
                    />
                  </div>
                </div>

                {/* 封面照片 (coverImage) */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <label className="block text-xs font-bold text-slate-700 mb-2">封面照片 (coverImage, 瀏覽器自動壓縮)</label>
                  <div className="flex items-center gap-4">
                    {editingProject.coverImage && (
                      <img
                        src={editingProject.coverImage}
                        alt="Cover Preview"
                        className="w-20 h-20 rounded-xl object-cover border border-slate-200 bg-white"
                      />
                    )}
                    <div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleCoverUpload}
                        className="text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-100 file:text-emerald-800 hover:file:bg-emerald-200 cursor-pointer"
                      />
                      <p className="text-[11px] text-slate-400 mt-1">最大寬度 1200px，轉為 WebP 格式 (&lt; 350KB)</p>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">簡短介紹 (summary, 卡片展示)</label>
                  <input
                    type="text"
                    value={editingProject.summary || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, summary: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">完整作品內容概述 (content)</label>
                  <textarea
                    rows={3}
                    value={editingProject.content || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, content: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-amber-800 mb-1">製作過程遇到的問題 (challenge)</label>
                    <textarea
                      rows={3}
                      value={editingProject.challenge || ''}
                      onChange={(e) => setEditingProject({ ...editingProject, challenge: e.target.value })}
                      className="w-full px-3 py-2 bg-amber-50/50 border border-amber-200 rounded-xl text-xs focus:bg-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-emerald-800 mb-1">我是如何解決問題 (solution)</label>
                    <textarea
                      rows={3}
                      value={editingProject.solution || ''}
                      onChange={(e) => setEditingProject({ ...editingProject, solution: e.target.value })}
                      className="w-full px-3 py-2 bg-emerald-50/50 border border-emerald-200 rounded-xl text-xs focus:bg-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-blue-800 mb-1">學習心得與反思 (reflection)</label>
                    <textarea
                      rows={3}
                      value={editingProject.reflection || ''}
                      onChange={(e) => setEditingProject({ ...editingProject, reflection: e.target.value })}
                      className="w-full px-3 py-2 bg-blue-50/50 border border-blue-200 rounded-xl text-xs focus:bg-white outline-none"
                    />
                  </div>
                </div>

                {/* Google Drive 影片 (videoUrl) */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Google Drive 影片連結 (videoUrl, 選填)</label>
                  <input
                    type="text"
                    placeholder="https://drive.google.com/file/d/FILE_ID/view"
                    value={editingProject.videoUrl || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, videoUrl: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white outline-none"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">系統將自動提取 FILE_ID 轉為 /preview 嵌入播放器</p>
                </div>

                {/* 附加圖片 (projectImages, 上限 3 張) */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="flex justify-between items-center mb-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700">附加成果照片 (最多 3 張，獨立文件存取)</label>
                      <p className="text-[11px] text-slate-400">符合 Firestore 單一 Document 空間安全規範</p>
                    </div>
                    {projectImages.length < 3 && (
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleExtraImageUpload}
                        className="text-xs text-slate-600 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-100 file:text-emerald-800 hover:file:bg-emerald-200 cursor-pointer"
                      />
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    {projectImages.map((img) => (
                      <div key={img.id} className="relative rounded-lg overflow-hidden border border-slate-200 h-24 group bg-white">
                        <img src={img.dataUrl} alt="Extra" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => handleDeleteProjectImage(img.id)}
                          className="absolute top-1 right-1 p-1 bg-rose-600 text-white rounded-md opacity-80 hover:opacity-100 shadow-sm"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Tab 3: 學習歷程時間軸 */}
        {activeTab === 'timeline' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">學習歷程時間軸管理</h2>
                <p className="text-xs text-slate-500">記錄重要學習事件、競賽歷程與未來目標</p>
              </div>
              <button
                onClick={handleAddTimeline}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>新增歷程節點</span>
              </button>
            </div>

            <div className="space-y-4">
              {timeline.map((item) => (
                <div key={item.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-4 gap-3 w-full">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-0.5">年份/階段</label>
                      <input
                        type="text"
                        value={item.year}
                        onChange={(e) => handleUpdateTimelineItem(item.id, { year: e.target.value })}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-0.5">事件標題</label>
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) => handleUpdateTimelineItem(item.id, { title: e.target.value })}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-bold text-slate-500 mb-0.5">描述說明</label>
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) => handleUpdateTimelineItem(item.id, { description: e.target.value })}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                      />
                    </div>
                  </div>

                  <button
                    onClick={() => handleDeleteTimelineItem(item.id)}
                    className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    title="刪除"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: 技能標籤管理 */}
        {activeTab === 'skills' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">核心技能標籤管理</h2>
                <p className="text-xs text-slate-500">不設定無客觀基準的百分比，呈現真實具備的多元能力</p>
              </div>
              <button
                onClick={handleAddSkill}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>新增技能標籤</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-3">
              {skills.map((s) => (
                <div
                  key={s.id}
                  className="inline-flex items-center gap-2 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 group hover:border-emerald-300"
                >
                  <span>{s.name}</span>
                  <button
                    onClick={() => handleDeleteSkill(s.id)}
                    className="text-slate-400 hover:text-rose-600 p-0.5 rounded transition-colors"
                    title="刪除"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
