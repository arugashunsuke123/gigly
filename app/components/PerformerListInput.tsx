"use client";

import { useRef } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Performer } from "@/lib/types";

type Props = {
  performers: Performer[];
  onChange: (performers: Performer[]) => void;
};

const NAME_EXAMPLES = [
  "例: ザ・ミッドナイツ",
  "例: 青い彗星",
  "例: パレード楽団",
];

type CardProps = {
  performer: Performer;
  index: number;
  canRemove: boolean;
  onNameChange: (id: string, name: string) => void;
  onRemove: (id: string) => void;
};

function SortablePerformerCard({
  performer,
  index,
  canRemove,
  onNameChange,
  onRemove,
}: CardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: performer.id });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={`flex items-center gap-2 rounded-xl border bg-white p-2 ${
        isDragging
          ? "z-10 border-orange-700 shadow-lg"
          : "border-stone-200 shadow-sm"
      }`}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`${index + 1}組目をドラッグして並び替え`}
        className="flex min-h-[48px] w-10 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg text-lg text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-600 active:cursor-grabbing"
      >
        ⠿
      </button>
      <span className="w-5 shrink-0 text-right text-sm font-semibold text-stone-400">
        {index + 1}
      </span>
      <input
        type="text"
        value={performer.name}
        onChange={(event) => onNameChange(performer.id, event.target.value)}
        placeholder={NAME_EXAMPLES[index % NAME_EXAMPLES.length]}
        className="min-h-[48px] min-w-0 flex-1 rounded-xl border border-stone-300 bg-white px-4 py-3 text-base placeholder:text-stone-400 focus:border-orange-700 focus:outline-none"
      />
      {canRemove && (
        <button
          type="button"
          onClick={() => onRemove(performer.id)}
          className="min-h-[44px] shrink-0 rounded-lg px-2 text-sm text-stone-500 transition-colors hover:text-red-700"
        >
          削除
        </button>
      )}
    </div>
  );
}

export default function PerformerListInput({ performers, onChange }: Props) {
  const nextIdRef = useRef(1);
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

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

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over === null || active.id === over.id) {
      return;
    }
    const oldIndex = performers.findIndex(
      (performer) => performer.id === active.id,
    );
    const newIndex = performers.findIndex(
      (performer) => performer.id === over.id,
    );
    if (oldIndex === -1 || newIndex === -1) {
      return;
    }
    onChange(arrayMove(performers, oldIndex, newIndex));
  };

  return (
    <div className="flex flex-col gap-2">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={performers.map((performer) => performer.id)}
          strategy={verticalListSortingStrategy}
        >
          {performers.map((performer, index) => (
            <SortablePerformerCard
              key={performer.id}
              performer={performer}
              index={index}
              canRemove={performers.length > 1}
              onNameChange={updatePerformerName}
              onRemove={removePerformer}
            />
          ))}
        </SortableContext>
      </DndContext>
      <button
        type="button"
        onClick={addPerformer}
        className="mt-1 min-h-[48px] w-full rounded-xl border border-dashed border-stone-400 text-base font-medium text-stone-600 transition-colors hover:border-orange-700 hover:text-orange-800"
      >
        ＋ 出演者を追加
      </button>
    </div>
  );
}
