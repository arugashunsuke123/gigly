"use client";

type Props = {
  value: string;
  onChange: (value: string) => void;
  onExtract: () => void;
  isExtracting: boolean;
};

const PLACEHOLDER_TEXT = `例:
9/20(土)「ネオンナイト Vol.3」
ライブハウス 月あかりホール
OPEN 17:30 / START 18:00
前売 ¥2,400 / 当日 ¥2,900
出演: ザ・ミッドナイツ / 青い彗星 / パレード楽団`;

export default function SourceTextInput({
  value,
  onChange,
  onExtract,
  isExtracting,
}: Props) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
      <label className="block">
        <span className="text-base font-bold text-stone-900">
          主催者からもらった文面を、そのまま貼り付けてください
        </span>
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          rows={7}
          placeholder={PLACEHOLDER_TEXT}
          className="mt-3 w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-3 text-base leading-relaxed placeholder:text-stone-400 focus:border-orange-700 focus:bg-white focus:outline-none"
        />
      </label>
      <button
        type="button"
        onClick={onExtract}
        disabled={value.trim() === "" || isExtracting}
        className="mt-4 min-h-[52px] w-full rounded-xl bg-stone-900 px-4 text-base font-bold text-white transition-colors hover:bg-stone-700 disabled:bg-stone-300"
      >
        {isExtracting ? "読み取っています…" : "内容を読み取る"}
      </button>
    </div>
  );
}
