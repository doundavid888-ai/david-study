import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getFirestore, 
  Firestore
} from 'firebase/firestore';
import { 
  getAuth, 
  GoogleAuthProvider
} from 'firebase/auth';
import { SiteProfile, ProjectItem, TimelineItem, SkillItem } from './types';
import appletConfig from '../firebase-applet-config.json';

const metaEnv = (import.meta as unknown as { env?: Record<string, string> }).env || {};

const firebaseConfig = {
  apiKey: appletConfig.apiKey || metaEnv.VITE_FIREBASE_API_KEY,
  authDomain: appletConfig.authDomain || metaEnv.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: appletConfig.projectId || metaEnv.VITE_FIREBASE_PROJECT_ID,
  storageBucket: appletConfig.storageBucket || metaEnv.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: appletConfig.messagingSenderId || metaEnv.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: appletConfig.appId || metaEnv.VITE_FIREBASE_APP_ID,
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

const dbId = appletConfig.firestoreDatabaseId && appletConfig.firestoreDatabaseId !== '(default)'
  ? appletConfig.firestoreDatabaseId
  : undefined;

export const db: Firestore = dbId ? getFirestore(app, dbId) : getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const ADMIN_EMAIL = 'doundavid888@gmail.com';

// 預設示範資料
export const defaultProfile: SiteProfile = {
  name: '蔡東庭',
  school: '南二中',
  grade: 1,
  interests: '攝影',
  bio: '喜歡透過科技與創作解決生活中的問題',
  photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
  aboutContent: '我是蔡東庭，目前就讀南二中一年級。平時熱愛攝影與科技專案探索，喜歡記錄生活中的光影變化，並嘗試運用程式語言與人工智慧工具，將生活中的靈感轉化為實際專案。',
  learningDirection: '目前著重於 AI 應用探索、自主學習專題開發、影像後製與基礎前端架構設計。',
  futureGoals: '期許自己在高中階段能完成跨領域的科技作品，並結合攝影美感做出對校園或社會有影響力的專題。'
};

export const defaultProjects: ProjectItem[] = [
  {
    id: 'demo-1',
    title: '我的第一個 AI 專題：校園影像智慧辨識',
    date: '2026-03',
    category: 'AI 科技專題',
    summary: '利用開源影像辨識模型與機器學習技術，探索校園垃圾分類與資源回收的智慧輔助機制。',
    content: '這項專題結合了我對攝影影像的敏銳度與資訊科技，透過訓練分類模型，辨識多種不同形狀與光源下的回收物品。從資料集建置、標註到模型推論調校，完整經歷了 AI 開發流程。',
    challenge: '在初期收集的影像資料集數量有限，且在不同逆光與角度下容易產生誤判。',
    solution: '學習使用資料擴增（Data Augmentation）技術，包含多角度旋轉、色彩增強與噪聲模擬，大幅提升模型泛化能力至 92%。',
    reflection: '體會到資料品質是 AI 專案的核心關鍵，也深刻理解「科技始終來自於解決真實生活問題」的初衷。',
    coverImage: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=800&q=80',
    videoUrl: '',
    order: 1
  },
  {
    id: 'demo-2',
    title: '機器人挑戰：自走車循跡與障礙感知系統',
    date: '2026-01',
    category: '機器人與硬體',
    summary: '以 Arduino 微控制器為核心，設計配備超音波感測器與紅外線感測模組的自主循跡避障小車。',
    content: '自主完成硬體電路焊接、馬達驅動模組除錯，並以 C++ 撰寫 PID 控制演算法，使小車能穩定在複雜路線中平順轉彎與即時煞停避障。',
    challenge: '馬達轉速與電池電壓下降時會產生左右輪轉速不對稱，導致循跡路線偏離。',
    solution: '加入編碼器回授訊號並調整 PID 比例參數，使兩輪輸出維持動態平衡。',
    reflection: '軟硬體整合過程中充滿了許多不可預期的物理變數，鍛鍊了我系統化 Debug 與耐心測試的實作能力。',
    coverImage: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=800&q=80',
    videoUrl: '',
    order: 2
  },
  {
    id: 'demo-3',
    title: '我的學習反思：南二中校園光影攝影集',
    date: '2025-12',
    category: '攝影創作與美感',
    summary: '透過單眼相機捕捉南二中紅樓四季晨昏與學生日常實作，探討光影與空間對情緒敘事的影響。',
    content: '歷時一學期的系列攝影創作，包含建築空間透視、晨間微光人像與實驗課專注神情，並將攝影作品策劃為線上迷你影展。',
    challenge: '教室內部與走廊色溫差異大，高反差場景容易造成細節丟失。',
    solution: '全面使用 RAW 檔拍攝，手動校正自訂白平衡與灰階直方圖，並利用後製曲線保護亮部細節。',
    reflection: '攝影不只是按下快門，更是靜心觀察世界、體察生活細節的敏銳度訓練，也是我未來進行科技創作時的美學基石。',
    coverImage: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
    videoUrl: '',
    order: 3
  }
];

export const defaultTimeline: TimelineItem[] = [
  { id: 't-1', year: '2025', title: '第一次學習程式設計', description: '進入南二中，開啟自主學習，從基礎語法開始建立邏輯思維。', order: 1 },
  { id: 't-2', year: '2025', title: '第一次完成專題', description: '完成校園光影攝影集與基礎硬體控制實作。', order: 2 },
  { id: 't-3', year: '2026', title: '第一次使用 AI', description: '探索機器學習模型與影像分類工具在生活問題中的應用。', order: 3 },
  { id: 't-4', year: '2026', title: '完成我的學習歷程網站', description: '結合前端技術與雲端資料庫，建置專屬自主維護的作品集平台。', order: 4 },
  { id: 't-5', year: '未來', title: '下一個學習目標', description: '跨領域整合 AI、攝影美學與硬體創作，挑戰全國性科技與創新競賽。', order: 5 }
];

export const defaultSkills: SkillItem[] = [
  { id: 's-1', name: 'AI', order: 1 },
  { id: 's-2', name: '程式設計', order: 2 },
  { id: 's-3', name: '機器人', order: 3 },
  { id: 's-4', name: '攝影', order: 4 },
  { id: 's-5', name: '簡報', order: 5 },
  { id: 's-6', name: '設計', order: 6 },
  { id: 's-7', name: '自主學習與反思', order: 7 }
];
