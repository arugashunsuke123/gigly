"use client";

import { useState } from "react";

type Props = {
  onExtract: (file: {
    mimeType: string;
    data: string;
    fileName?: string;
  }) => void;
  isExtracting: boolean;
};

const MAX_DIMENSION = 1600;
const JPEG_QUALITY = 0.82;
const OUTPUT_IMAGE_MIME_TYPE = "image/jpeg";
const PDF_MIME_TYPE = "application/pdf";
// base64化後の上限（サーバー側と同じ目安）から逆算した、PDFの生ファイルサイズの上限。
const MAX_PDF_BYTES = 4_000_000;

type SelectedFile =
  | { kind: "image"; mimeType: string; data: string; previewUrl: string }
  | { kind: "pdf"; mimeType: string; data: string; fileName: string };

function resizeImageFile(
  file: File,
): Promise<{ mimeType: string; data: string; previewUrl: string }> {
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
        const dataUrl = canvas.toDataURL(OUTPUT_IMAGE_MIME_TYPE, JPEG_QUALITY);
        const base64 = dataUrl.split(",")[1] ?? "";
        resolve({
          mimeType: OUTPUT_IMAGE_MIME_TYPE,
          data: base64,
          previewUrl: dataUrl,
        });
      };
      img.onerror = () => reject(new Error("画像を読み込めませんでした。"));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error("画像を読み込めませんでした。"));
    reader.readAsDataURL(file);
  });
}

function readPdfFile(file: File): Promise<{ mimeType: string; data: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const base64 = dataUrl.split(",")[1] ?? "";
      resolve({ mimeType: PDF_MIME_TYPE, data: base64 });
    };
    reader.onerror = () => reject(new Error("PDFを読み込めませんでした。"));
    reader.readAsDataURL(file);
  });
}

export default function FileSourceInput({ onExtract, isExtracting }: Props) {
  const [selected, setSelected] = useState<SelectedFile | null>(null);
  const [error, setError] = useState("");

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    setError("");
    setSelected(null);
    try {
      if (file.type === PDF_MIME_TYPE) {
        if (file.size > MAX_PDF_BYTES) {
          setError(
            "PDFのサイズが大きすぎます。ページ数を減らすか、画像として貼り付けてください。",
          );
          return;
        }
        const read = await readPdfFile(file);
        setSelected({
          kind: "pdf",
          mimeType: read.mimeType,
          data: read.data,
          fileName: file.name,
        });
      } else {
        const resized = await resizeImageFile(file);
        setSelected({
          kind: "image",
          mimeType: resized.mimeType,
          data: resized.data,
          previewUrl: resized.previewUrl,
        });
      }
    } catch {
      setError("ファイルを読み込めませんでした。別のファイルでお試しください。");
    }
  };

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
      <label className="block">
        <span className="text-base font-bold text-stone-900">
          企画概要書などの画像・PDFを選択してください
        </span>
        <span className="mt-1 block text-sm text-stone-500">
          ※フライヤー画像は情報が省略されがちなため、あまりおすすめしません。文章の貼り付けや企画概要書（PDF）の方が確実に読み取れます。
        </span>
        <input
          type="file"
          accept="image/*,application/pdf"
          onChange={handleFileChange}
          className="mt-3 block w-full text-base text-stone-700 file:mr-3 file:min-h-[44px] file:rounded-xl file:border-0 file:bg-stone-900 file:px-4 file:text-base file:font-bold file:text-white"
        />
      </label>
      {error !== "" && <p className="mt-2 text-sm text-red-700">{error}</p>}
      {selected?.kind === "image" && (
        // eslint-disable-next-line @next/next/no-img-element -- 端末内のプレビュー用データURLのため next/image は不要
        <img
          src={selected.previewUrl}
          alt="選択した画像のプレビュー"
          className="mt-3 max-h-64 w-full rounded-xl border border-stone-200 object-contain"
        />
      )}
      {selected?.kind === "pdf" && (
        <p className="mt-3 rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-base text-stone-700">
          選択したファイル: {selected.fileName}
        </p>
      )}
      <button
        type="button"
        onClick={() =>
          selected &&
          onExtract({
            mimeType: selected.mimeType,
            data: selected.data,
            fileName: selected.kind === "pdf" ? selected.fileName : undefined,
          })
        }
        disabled={selected === null || isExtracting}
        className="mt-4 min-h-[52px] w-full rounded-xl bg-stone-900 px-4 text-base font-bold text-white transition-colors hover:bg-stone-700 disabled:bg-stone-300"
      >
        {isExtracting ? "読み取っています…" : "内容を読み取る"}
      </button>
    </div>
  );
}
