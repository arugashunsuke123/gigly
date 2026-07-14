import type { GuideFigure } from "@/lib/guides";

// コラム記事内の図解。データ（lib/guides.ts の figure）の種類に応じて描画する。

function FigureFrame({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <figure className="mt-5 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
      <figcaption className="text-center text-sm font-bold text-stone-500">
        {title}
      </figcaption>
      <div className="mt-3">{children}</div>
    </figure>
  );
}

function StepsFigure({
  steps,
}: {
  steps: { label: string; text: string }[];
}) {
  return (
    <ol className="flex flex-col">
      {steps.map((step, index) => (
        <li key={step.label} className="flex flex-col">
          <div className="flex items-center gap-3 rounded-xl bg-orange-50 px-4 py-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-700 text-base font-bold text-white">
              {index + 1}
            </span>
            <span>
              <span className="block text-base font-bold text-stone-900">
                {step.label}
              </span>
              <span className="mt-0.5 block text-sm leading-relaxed text-stone-600">
                {step.text}
              </span>
            </span>
          </div>
          {index < steps.length - 1 && (
            <span
              aria-hidden="true"
              className="my-1 text-center text-lg font-bold text-orange-700"
            >
              ↓
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}

function CompareFigure({
  left,
  right,
}: {
  left: { title: string; items: string[] };
  right: { title: string; items: string[] };
}) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {[left, right].map((side) => (
        <div
          key={side.title}
          className="rounded-xl border border-stone-200 bg-stone-50 p-4"
        >
          <p className="text-center text-base font-bold text-orange-800">
            {side.title}
          </p>
          <ul className="mt-2 flex flex-col gap-1.5">
            {side.items.map((item) => (
              <li
                key={item}
                className="flex gap-2 text-sm leading-relaxed text-stone-700"
              >
                <span aria-hidden="true" className="text-orange-700">
                  ・
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function ChecklistFigure({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-col gap-2">
      {items.map((item) => (
        <li
          key={item}
          className="flex items-start gap-2.5 rounded-xl bg-stone-50 px-4 py-3 text-sm leading-relaxed text-stone-700"
        >
          <span
            aria-hidden="true"
            className="mt-0.5 font-bold text-orange-700"
          >
            ✓
          </span>
          {item}
        </li>
      ))}
    </ul>
  );
}

function BeforeAfterFigure({
  before,
  after,
}: {
  before: string;
  after: string;
}) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3">
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-stone-500">
          {before}
        </p>
      </div>
      <span aria-hidden="true" className="text-lg font-bold text-orange-700">
        ↓
      </span>
      <div className="w-full rounded-xl border-2 border-orange-700 bg-orange-50 px-4 py-3">
        <p className="whitespace-pre-wrap text-sm font-bold leading-relaxed text-stone-900">
          {after}
        </p>
      </div>
    </div>
  );
}

export default function GuideFigureView({ figure }: { figure: GuideFigure }) {
  return (
    <FigureFrame title={figure.title}>
      {figure.kind === "steps" && <StepsFigure steps={figure.steps} />}
      {figure.kind === "compare" && (
        <CompareFigure left={figure.left} right={figure.right} />
      )}
      {figure.kind === "checklist" && <ChecklistFigure items={figure.items} />}
      {figure.kind === "beforeAfter" && (
        <BeforeAfterFigure before={figure.before} after={figure.after} />
      )}
    </FigureFrame>
  );
}
