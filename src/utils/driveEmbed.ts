/**
 * Google Drive 影片安全解析轉換工具
 * 自動從分享連結中提取 FILE_ID，並轉成嵌入播放專用的 /preview URL
 */
export function getGoogleDriveEmbedUrl(url: string): { embedUrl: string | null; error: string | null } {
  if (!url || !url.trim()) {
    return { embedUrl: null, error: null };
  }

  const cleanUrl = url.trim();

  // 格式 1: https://drive.google.com/file/d/FILE_ID/view...
  const matchD = cleanUrl.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (matchD && matchD[1]) {
    return { 
      embedUrl: `https://drive.google.com/file/d/${matchD[1]}/preview`, 
      error: null 
    };
  }

  // 格式 2: https://drive.google.com/open?id=FILE_ID 或 uc?id=FILE_ID
  const matchId = cleanUrl.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (matchId && matchId[1]) {
    return { 
      embedUrl: `https://drive.google.com/file/d/${matchId[1]}/preview`, 
      error: null 
    };
  }

  // 格式 3: https://drive.google.com/drive/folders/... (資料夾無法作為單部影片播放)
  if (cleanUrl.includes('/drive/folders/')) {
    return {
      embedUrl: null,
      error: '您貼入的是 Google Drive 資料夾連結，請改用單一影片檔案的共用連結。'
    };
  }

  return { 
    embedUrl: null, 
    error: '無法辨識 Google Drive 影片網址，請確認分享連結是否正確。' 
  };
}
