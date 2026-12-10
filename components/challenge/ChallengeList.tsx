"use client";
import { useState } from "react";
import { Chip } from "@/components/ui/Chip";
import { Segmented, useQueryValue } from "@/components/ui/Segmented";
import { useJoinedIds } from "@/lib/mock-store";
import { challengeKindLabel } from "@/lib/labels";
import type { Challenge, ChallengeKind, ChallengeStatus } from "@/lib/types";
import { ChallengeCard } from "./ChallengeCard";

const STATUSES = ["open", "upcoming", "ended"] as const;
const statusLabel: Record<ChallengeStatus, string> = { open: "開催中", upcoming: "これから", ended: "終わった" };
const KINDS: ChallengeKind[] = ["grow", "record", "recipe"];

// チャレンジ一覧（ワイヤーなし・想定）：開催状況（?status=）と種類・初心者OKで絞り込む
export function ChallengeList({ challenges }: { challenges: Challenge[] }) {
  const status = useQueryValue("status", STATUSES, "open");
  const [kind, setKind] = useState<ChallengeKind | null>(null);
  const [beginner, setBeginner] = useState(false);
  const joinedIds = useJoinedIds();

  const mine = challenges.filter((c) => joinedIds.includes(c.id) && c.status === "open");
  const list = challenges.filter(
    (c) => c.status === status && (!kind || c.kind === kind) && (!beginner || c.beginnerOk),
  );

  return (
    <div className="space-y-5 px-4 pt-4">
      <p className="text-muted">
        運営が出す「問い」に、みんなで挑戦。うまくいった記録も、失敗の記録も、次に育てる人のヒントになります。
      </p>

      {mine.length > 0 && (
        <section aria-labelledby="joined" className="space-y-3">
          <h2 id="joined" className="text-lg font-bold">
            参加中のチャレンジ
          </h2>
          <ul className="space-y-3">
            {mine.map((c) => (
              <li key={c.id}>
                <ChallengeCard challenge={c} joined />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="all" className="space-y-4">
        <h2 id="all" className="sr-only">
          チャレンジを探す
        </h2>
        <Segmented
          param="status"
          label="開催状況"
          current={status}
          items={STATUSES.map((s) => ({ id: s, label: statusLabel[s] }))}
        />
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="種類で絞り込む">
          <Chip selected={kind === null} onClick={() => setKind(null)}>
            すべて
          </Chip>
          {KINDS.map((k) => (
            <Chip key={k} selected={kind === k} onClick={() => setKind(kind === k ? null : k)}>
              {challengeKindLabel[k]}
            </Chip>
          ))}
          <Chip tone="select" selected={beginner} onClick={() => setBeginner((b) => !b)}>
            初心者OK
          </Chip>
        </div>
        <p className="text-sm text-muted" aria-live="polite">
          {statusLabel[status]}のチャレンジ {list.length}件
        </p>
        <ul className="space-y-3">
          {list.map((c) => (
            <li key={c.id}>
              <ChallengeCard challenge={c} joined={joinedIds.includes(c.id)} />
            </li>
          ))}
        </ul>
        {list.length === 0 && (
          <p className="rounded-2xl bg-wash p-6 text-center text-muted">条件に合うチャレンジはありません。</p>
        )}
      </section>
    </div>
  );
}
