import type { Challenge } from "@/lib/types";

// 数で記録するチャレンジの分布（ダミー集計）
export function RecordBoard({ record }: { record: NonNullable<Challenge["record"]> }) {
  const max = Math.max(...record.buckets.map((b) => b.count));
  const total = record.buckets.reduce((n, b) => n + b.count, 0);
  const top = record.buckets.find((b) => b.count === max);
  return (
    <section aria-labelledby="record-board" className="rounded-2xl border-2 border-line p-4">
      <h3 id="record-board" className="font-bold">
        みんなの{record.label}
      </h3>
      <p className="text-sm text-muted">
        {total}人の記録・いちばん多いのは {top?.label}
      </p>
      <ul className="mt-3 space-y-2">
        {record.buckets.map((b) => (
          <li key={b.label} className="flex items-center gap-3">
            <span className="w-16 shrink-0 text-sm">{b.label}</span>
            <span className="h-5 flex-1 overflow-hidden rounded-md bg-ph" aria-hidden="true">
              <span className="block h-full rounded-md bg-accent" style={{ width: `${Math.round((b.count / max) * 100)}%` }} />
            </span>
            <span className="w-12 shrink-0 text-right text-sm font-bold">{b.count}人</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
