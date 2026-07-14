import type { AdConfig } from "@/lib/ads";

// アフィリエイト広告カード。「広告」ラベルの明示はステマ規制対応のため必須。
export default function AdCard({ ad }: { ad: AdConfig }) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-stone-50 p-5">
      <span className="inline-block rounded bg-stone-200 px-2 py-0.5 text-xs font-bold text-stone-600">
        {ad.label}
      </span>
      <a
        href={ad.clickUrl}
        target="_blank"
        rel="nofollow sponsored noopener noreferrer"
        className="mt-3 flex items-center gap-4"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={ad.imageUrl}
          alt={ad.imageAlt}
          width={80}
          height={80}
          loading="lazy"
          className="h-20 w-20 shrink-0 rounded-xl border border-stone-200 bg-white object-contain"
        />
        <span className="min-w-0">
          <span className="block text-base font-bold text-stone-900">
            {ad.title}
          </span>
          <span className="mt-1 block text-sm leading-relaxed text-stone-600">
            {ad.description}
          </span>
          <span className="mt-1.5 inline-flex items-center text-sm font-bold text-orange-800 underline underline-offset-4">
            {ad.linkText} →
          </span>
        </span>
      </a>
      {/* もしもの表示回数計測ピクセル */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={ad.impressionUrl}
        width={1}
        height={1}
        alt=""
        loading="lazy"
        className="border-none"
      />
    </div>
  );
}
