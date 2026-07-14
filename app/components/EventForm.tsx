"use client";

import type { EventFormData } from "@/lib/types";
import PerformerListInput from "./PerformerListInput";

type Props = {
  value: EventFormData;
  onChange: (value: EventFormData) => void;
  onSubmit: () => void;
  isGenerating: boolean;
  usualReservationLink: string;
  extractedReservationLink: string;
};

const inputClassName =
  "mt-1.5 w-full min-h-[48px] rounded-xl border border-stone-300 bg-white px-4 py-3 text-base placeholder:text-stone-400 focus:border-orange-700 focus:outline-none";

const labelTextClassName = "text-sm font-semibold text-stone-700";

function RequiredBadge() {
  return (
    <span className="ml-2 rounded-full bg-orange-100 px-2 py-0.5 text-xs font-bold text-orange-800">
      必須
    </span>
  );
}

function LinkSourceChip({
  label,
  isActive,
  onClick,
}: {
  label: string;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-[44px] rounded-full border px-4 text-sm font-semibold transition-colors ${
        isActive
          ? "border-orange-700 bg-orange-700 text-white"
          : "border-stone-300 bg-white text-stone-600 hover:border-orange-700 hover:text-orange-800"
      }`}
    >
      {label}
    </button>
  );
}

export default function EventForm({
  value,
  onChange,
  onSubmit,
  isGenerating,
  usualReservationLink,
  extractedReservationLink,
}: Props) {
  const setField = <K extends keyof EventFormData>(
    field: K,
    fieldValue: EventFormData[K],
  ) => {
    onChange({ ...value, [field]: fieldValue });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
    >
      <div className="flex flex-col gap-5">
        <label className="block">
          <span className={labelTextClassName}>
            イベント名
            <RequiredBadge />
          </span>
          <input
            type="text"
            value={value.eventName}
            onChange={(event) => setField("eventName", event.target.value)}
            placeholder="例: ネオンナイト Vol.3"
            className={inputClassName}
          />
        </label>

        <label className="block">
          <span className={labelTextClassName}>
            日付
            <RequiredBadge />
          </span>
          <input
            type="date"
            value={value.date}
            onChange={(event) => setField("date", event.target.value)}
            className={inputClassName}
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className={labelTextClassName}>開場時間</span>
            <input
              type="time"
              value={value.openTime}
              onChange={(event) => setField("openTime", event.target.value)}
              className={inputClassName}
            />
          </label>
          <label className="block">
            <span className={labelTextClassName}>開演時間</span>
            <input
              type="time"
              value={value.startTime}
              onChange={(event) => setField("startTime", event.target.value)}
              className={inputClassName}
            />
          </label>
        </div>

        <label className="block">
          <span className={labelTextClassName}>
            会場名
            <RequiredBadge />
          </span>
          <input
            type="text"
            value={value.venue}
            onChange={(event) => setField("venue", event.target.value)}
            placeholder="例: 月あかりホール"
            className={inputClassName}
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className={labelTextClassName}>前売チケット</span>
            <input
              type="text"
              value={value.advanceTicketPrice}
              onChange={(event) =>
                setField("advanceTicketPrice", event.target.value)
              }
              placeholder="例: ¥2,400"
              className={inputClassName}
            />
          </label>
          <label className="block">
            <span className={labelTextClassName}>当日チケット</span>
            <input
              type="text"
              value={value.doorTicketPrice}
              onChange={(event) =>
                setField("doorTicketPrice", event.target.value)
              }
              placeholder="例: ¥2,900"
              className={inputClassName}
            />
          </label>
        </div>

        <label className="block">
          <span className={labelTextClassName}>
            その他の料金（学割など・任意）
          </span>
          <textarea
            value={value.otherTicketInfo}
            onChange={(event) => setField("otherTicketInfo", event.target.value)}
            placeholder="例: 学生 ¥1,500 / U18 無料"
            rows={2}
            className={`${inputClassName} resize-none leading-relaxed [field-sizing:content]`}
          />
        </label>

        <div>
          <span className={labelTextClassName}>予約リンク</span>
          {(usualReservationLink !== "" || extractedReservationLink !== "") && (
            <div className="mt-2 flex flex-wrap gap-2">
              {usualReservationLink !== "" && (
                <LinkSourceChip
                  label="いつものリンクを使う"
                  isActive={value.reservationLink === usualReservationLink}
                  onClick={() =>
                    setField("reservationLink", usualReservationLink)
                  }
                />
              )}
              {extractedReservationLink !== "" && (
                <LinkSourceChip
                  label="文面のリンクを使う"
                  isActive={value.reservationLink === extractedReservationLink}
                  onClick={() =>
                    setField("reservationLink", extractedReservationLink)
                  }
                />
              )}
            </div>
          )}
          <textarea
            value={value.reservationLink}
            onChange={(event) =>
              // URLに改行は入らないので、貼り付け時の混入だけ取り除く
              setField(
                "reservationLink",
                event.target.value.replace(/[\r\n]/g, ""),
              )
            }
            placeholder="例: https://ticket.example.com/your-page"
            rows={2}
            inputMode="url"
            className={`${inputClassName} resize-none break-all leading-relaxed [field-sizing:content]`}
          />
          <p className="mt-1.5 text-sm text-stone-500">
            空のままなら、告知文にリンクは入りません。
          </p>
        </div>

        <div>
          <span className={labelTextClassName}>出演者（バンド名など）</span>
          <div className="mt-2">
            <PerformerListInput
              performers={value.performers}
              onChange={(performers) => setField("performers", performers)}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isGenerating}
          className="min-h-[56px] w-full rounded-xl bg-orange-700 px-4 text-lg font-bold text-white shadow-sm transition-colors hover:bg-orange-800 disabled:bg-stone-300"
        >
          {isGenerating ? "告知文をつくっています…" : "告知文をつくる"}
        </button>
      </div>
    </form>
  );
}
