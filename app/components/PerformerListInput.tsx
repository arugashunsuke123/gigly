"use client";

import { useRef } from "react";
import { MAX_PERFORMERS, type Performer } from "@/lib/types";

type Props = {
  performers: Performer[];
  onChange: (performers: Performer[]) => void;
};

const NAME_EXAMPLES = [
  "例: ザ・ミッドナイツ",
  "例: 青い彗星",
  "例: パレード楽団",
];

export default function PerformerListInput({ performers, onChange }: Props) {
  const nextIdRef = useRef(1);

  const addPerformer = () => {
    const newPerformer: Performer = {
      id: `performer-added-${nextIdRef.current}`,
      name: "",
    };
    nextIdRef.current += 1;
    onChange([...performers, newPerformer]);
  };

  const removePerformer = (id: string) => {
    onChange(performers.filter((performer) => performer.id !== id));
  };

  const updatePerformerName = (id: string, name: string) => {
    onChange(
      performers.map((performer) =>
        performer.id === id ? { ...performer, name } : performer,
      ),
    );
  };

  return (
    <div className="flex flex-col gap-2">
      {performers.map((performer, index) => (
        <div key={performer.id} className="flex items-center gap-3">
          <span className="w-6 shrink-0 text-right text-sm font-semibold text-stone-400">
            {index + 1}
          </span>
          <input
            type="text"
            value={performer.name}
            onChange={(event) =>
              updatePerformerName(performer.id, event.target.value)
            }
            placeholder={NAME_EXAMPLES[index % NAME_EXAMPLES.length]}
            className="min-h-[48px] w-full flex-1 rounded-xl border border-stone-300 bg-white px-4 py-3 text-base placeholder:text-stone-400 focus:border-orange-700 focus:outline-none"
          />
          {performers.length > 1 && (
            <button
              type="button"
              onClick={() => removePerformer(performer.id)}
              className="min-h-[44px] shrink-0 rounded-lg px-2 text-sm text-stone-500 transition-colors hover:text-red-700"
            >
              削除
            </button>
          )}
        </div>
      ))}
      {performers.length < MAX_PERFORMERS && (
        <button
          type="button"
          onClick={addPerformer}
          className="mt-1 min-h-[48px] w-full rounded-xl border border-dashed border-stone-400 text-base font-medium text-stone-600 transition-colors hover:border-orange-700 hover:text-orange-800"
        >
          ＋ 出演者を追加
        </button>
      )}
    </div>
  );
}
