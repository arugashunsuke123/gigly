"use client";

import { useState } from "react";

type Props = {
  onExtract: (image: { mimeType: string; data: string }) => void;
  isExtracting: boolean;
};

const MAX_DIMENSION = 1600;
const JPEG_QUALITY = 0.82;
const OUTPUT_MIME_TYPE = "image/jpeg";

type ResizedImage = {
  mimeType: string;
  data: string;
  previewUrl: string;
};

function resizeImageFile(file: File): Promise<ResizedImage> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(
          1,
          MAX_DIMENSION / Math.max(img.width, img.height),
        );
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d");
        if (!context) {
          reject(new Error("画像の処理に失敗しました。"));
          return;
        }
        context.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL(OUTPUT_MIME_TYPE, JPEG_QUALITY);
        const base64 = dataUrl.split(",")[1] ?? "";
        resolve({ mimeType: OUTPUT_MIME_TYPE, data: base64, previewUrl: dataUrl });
      };
      img.onerror = () => reject(new Error("画像を読み込めませんでした。"));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error("画像を読み込めませんでした。"));
    reader.readAsDataURL(file);
  });
}

export default function ImageSourceInput({ onExtract, isExtracting }: Props) {
  const [preview, setPreview] = useState("");
  const [image, setImage] = useState<{ mimeType: string; data: string } | null>(
    null,
  );
  const [error, setError] = useState("");

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    setError("");
    try {
      const resized = await resizeImageFile(file);
      setPreview(resized.previewUrl);
      setImage({ mimeType: resized.mimeType, data: resized.data });
    } catch {
      setError("画像を読み込めませんでした。別の画像でお試しください。");
      setPreview("");
      setImage(null);
    }
  };

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
      <label className="block">
        <span className="text-base font-bold text-stone-900">
          フライヤーなどの画像を選んでください
        </span>
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="mt-3 block w-full text-base text-stone-700 file:mr-3 file:min-h-[44px] file:rounded-xl file:border-0 file:bg-stone-900 file:px-4 file:text-base file:font-bold file:text-white"
        />
      </label>
      {error !== "" && <p className="mt-2 text-sm text-red-700">{error}</p>}
      {preview !== "" && (
        // eslint-disable-next-line @next/next/no-img-element -- 端末内のプレビュー用データURLのため next/image は不要
        <img
          src={preview}
          alt="選択した画像のプレビュー"
          className="mt-3 max-h-64 w-full rounded-xl border border-stone-200 object-contain"
        />
      )}
      <button
        type="button"
        onClick={() => image && onExtract(image)}
        disabled={image === null || isExtracting}
        className="mt-4 min-h-[52px] w-full rounded-xl bg-stone-900 px-4 text-base font-bold text-white transition-colors hover:bg-stone-700 disabled:bg-stone-300"
      >
        {isExtracting ? "読み取っています…" : "内容を読み取る"}
      </button>
    </div>
  );
}
