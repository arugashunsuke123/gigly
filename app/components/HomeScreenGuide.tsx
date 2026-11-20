// 「ホーム画面に追加」の手順。押すとひらく。ログイン前のトップと、ログイン後の画面の下に置く。
// 手順はスマホの標準のブラウザ（iPhone は Safari、Android は Chrome）のもの。
const DEVICE_STEPS = [
  {
    device: "iPhone（Safari）",
    steps: [
      "Safari でこのページをひらく",
      "画面の下（または上）にある共有ボタン（四角から矢印が出ている印）を押す",
      "出てきた一覧から「ホーム画面に追加」をえらぶ",
      "右上の「追加」を押す",
    ],
  },
  {
    device: "Android（Chrome）",
    steps: [
      "Chrome でこのページをひらく",
      "右上のメニュー（点が3つ縦にならんだ印）を押す",
      "「ホーム画面に追加」をえらぶ",
      "「追加」を押す",
    ],
  },
];

export default function HomeScreenGuide() {
  return (
    <details className="group rounded-2xl border border-stone-200 bg-white">
      <summary className="flex min-h-[52px] cursor-pointer list-none items-center px-4 py-3 text-base font-bold text-stone-900">
        <span className="mr-2 inline-block text-orange-700 transition-transform group-open:rotate-90">
          ▸
        </span>
        ホーム画面に追加して、すぐひらけるようにする
      </summary>
      <div className="border-t border-stone-200 px-4 py-4">
        <p className="text-sm leading-relaxed text-stone-600">
          スマホのホーム画面に Gigly
          を置いておくと、次からは1回押すだけでひらけます。
        </p>
        {DEVICE_STEPS.map((item) => (
          <div key={item.device} className="mt-4">
            <p className="text-sm font-bold text-stone-900">{item.device}</p>
            <ol className="mt-2 space-y-1.5">
              {item.steps.map((step, index) => (
                <li
                  key={step}
                  className="flex gap-2 text-sm leading-relaxed text-stone-700"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-orange-900">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        ))}
        <p className="mt-4 text-xs leading-relaxed text-stone-500">
          ボタンの場所や名前は、スマホの種類やバージョンで少し変わることがあります。X
          や Instagram の中でひらいているときは、先に Safari か Chrome
          でひらき直してください。
        </p>
      </div>
    </details>
  );
}
