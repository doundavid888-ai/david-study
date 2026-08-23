/**
 * 瀏覽器端 WebP 圖片壓縮工具
 * 1. 顯示圖片 Preview
 * 2. 自動縮小圖片
 * 3. 保持圖片比例
 * 4. 最大寬度約 1200px (大頭貼約 800px)
 * 5. 轉換成 WebP
 * 6. 壓縮圖片
 * 7. 目標控制在約 400KB 以下
 */
export async function compressImageToWebP(
  file: File, 
  maxWidth = 1200, 
  targetSizeKB = 400
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('請選取有效的圖片檔案 (JPG, PNG, WebP 等)'));
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (e) => {
      const img = new Image();
      img.src = e.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('無法建立 Canvas 繪圖上下文'));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.85;
        let result = canvas.toDataURL('image/webp', quality);

        // 如果不支援 WebP 格式，退回 JPEG
        if (!result.startsWith('data:image/webp')) {
          result = canvas.toDataURL('image/jpeg', quality);
        }

        // 動態遞減品質直到小於目標容量 (Base64 長度 * 0.75 約等於位元組大小)
        while (result.length * 0.75 > targetSizeKB * 1024 && quality > 0.3) {
          quality -= 0.1;
          result = canvas.toDataURL('image/webp', quality);
        }

        // 嚴格檢查：不能超過 750KB，避免 Firestore Document 膨脹
        if (result.length * 0.75 > 750 * 1024) {
          reject(new Error('圖片檔案太大，請選擇較小的圖片。'));
          return;
        }

        resolve(result);
      };
      img.onerror = () => reject(new Error('無法解析圖片內容'));
    };
    reader.onerror = () => reject(new Error('讀取檔案失敗'));
  });
}
