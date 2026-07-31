'use client';
import { useState } from 'react';
import { Upload, X, Loader2 } from 'lucide-react';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { presignUpload } from '@/lib/api';

export default function ImageUploader({ value, onChange }: { value: string[]; onChange: (urls: string[]) => void }) {
  const { token } = useAdminAuth();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFiles = async (files: FileList | null) => {
    if (!files || !token) return;
    setUploading(true);
    setError('');
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const { uploadUrl, publicUrl } = await presignUpload(token, file.name, file.type);
        // رفع مباشر إلى التخزين السحابي (S3/R2) — لا يمر عبر سيرفرنا، أسرع وأقل تكلفة
        const putRes = await fetch(uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } });
        if (!putRes.ok) throw new Error('فشل رفع الصورة إلى التخزين السحابي');
        uploaded.push(publicUrl);
      }
      onChange([...value, ...uploaded]);
    } catch (e: any) {
      setError(e.message || 'تعذّر رفع الصورة');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <div className="flex gap-2 flex-wrap mb-2">
        {value.map((url, i) => (
          <div key={i} className="relative w-16 h-16 rounded-lg overflow-hidden border border-sandDark">
            <img src={url} className="w-full h-full object-cover" alt="" />
            <button
              type="button"
              onClick={() => onChange(value.filter((_, idx) => idx !== i))}
              className="absolute top-0 left-0 bg-black/60 text-white rounded-bl-lg p-0.5"
            >
              <X size={12} />
            </button>
          </div>
        ))}
        <label className="w-16 h-16 rounded-lg border-2 border-dashed border-sandDark flex items-center justify-center cursor-pointer bg-sand/50">
          {uploading ? <Loader2 size={18} className="animate-spin text-amberDark" /> : <Upload size={18} className="text-gray-400" />}
          <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple hidden onChange={(e) => handleFiles(e.target.files)} />
        </label>
      </div>
      {error && <p className="text-xs text-seal">{error}</p>}
      <p className="text-[11px] text-gray-400">JPG / PNG / WEBP / AVIF — يمكن اختيار أكثر من صورة دفعة واحدة</p>
    </div>
  );
}
