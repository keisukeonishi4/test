import Link from "next/link";
import { Illust } from "@/components/illust/Illust";
import { challengeStatusText } from "@/lib/format";
import { challengeKindLabel } from "@/lib/labels";
import type { Challenge } from "@/lib/types";

// チャレンジ一覧のカード（全体がリンク）
export function ChallengeCard({ challenge: ch, joined = false }: { challenge: Challenge; joined?: boolean }) {
  return (
    <Link
      href={`/challenge/${ch.id}`}
      className="flex gap-4 rounded-2xl border-2 border-line bg-paper p-3 transition hover:bg-wash"
    >
      <Illust kind="veg" veg={ch.art} label={ch.title} className="size-24 shrink-0" />
      <span className="min-w-0 flex-1 space-y-1">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
          <span className={`whitespace-nowrap ${ch.status === "ended" ? "text-muted" : "font-bold text-accent"}`}>{challengeStatusText(ch)}</span>
          <span className="text-muted">{challengeKindLabel[ch.kind]}</span>
          {ch.beginnerOk && <span className="whitespace-nowrap text-muted">初心者OK</span>}
          {joined && <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-white">参加中</span>}
        </span>
        <span className="block leading-snug font-bold">{ch.title}</span>
        <span className="block text-sm">問い：{ch.question}</span>
        <span className="block text-sm text-muted">
          {ch.status === "upcoming"
            ? `${ch.period.start} 開始`
            : `参加 ${ch.participants}人・${ch.kind === "recipe" ? "レシピ" : "記録"} ${ch.postsCount}件`}
        </span>
      </span>
    </Link>
  );
}
