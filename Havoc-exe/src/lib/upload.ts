import { useState } from 'react';

/** Local replacement for the platform upload: shrinks the photo and keeps it as a data URL on the device. */
export function useUpload() {
  const [isUploading, setUploading] = useState(false);
  const upload = async (file: File): Promise<{ url: string }> => {
    setUploading(true);
    try {
      const src: string = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = () => rej(new Error('read')); r.readAsDataURL(file); });
      const img: HTMLImageElement = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('img')); i.src = src; });
      const k = Math.min(1, 720 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      return { url: c.toDataURL('image/jpeg', 0.8) };
    } finally { setUploading(false); }
  };
  return { upload, isUploading };
}
