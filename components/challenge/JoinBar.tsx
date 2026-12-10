"use client";
import { StickyActionBar } from "@/components/layout/StickyActionBar";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { toggleIn, useJoinedIds, useMock } from "@/lib/mock-store";
import type { Challenge } from "@/lib/types";

// チャレンジ詳細の固定ボタン。参加前→「参加する」、参加後→「記録を投稿する」
export function JoinBar({ challenge: ch }: { challenge: Challenge }) {
  const { state, update } = useMock();
  const joined = useJoinedIds().includes(ch.id);
  const notify = state.notifyChallenges.includes(ch.id);
  const postHref = ch.kind === "recipe" ? `/recipe/new?challenge=${ch.id}` : `/challenge/${ch.id}/post`;

  return (
    <StickyActionBar>
      <p role="status" className="sr-only">
        {joined ? "チャレンジに参加しました" : ""}
        {notify ? "開始のお知らせを受け取ります" : ""}
      </p>
      {ch.status === "open" &&
        (joined ? (
          <>
            <span className="flex shrink-0 items-center gap-1 px-1 text-sm font-bold text-accent">
              <Icon name="check" className="size-5" />
              参加中
            </span>
            <ButtonLink href={postHref} size="lg" className="flex-1">
              {ch.kind === "recipe" ? "レシピを投稿する" : "記録を投稿する"}
            </ButtonLink>
          </>
        ) : (
          <Button size="lg" className="flex-1" onClick={() => update((s) => ({ ...s, joined: toggleIn(s.joined, ch.id) }))}>
            参加する（無料）
          </Button>
        ))}
      {ch.status === "upcoming" && (
        <Button
          size="lg"
          variant={notify ? "outline" : "primary"}
          className="flex-1"
          aria-pressed={notify}
          onClick={() => update((s) => ({ ...s, notifyChallenges: toggleIn(s.notifyChallenges, ch.id) }))}
        >
          {notify && <Icon name="check" className="size-5" />}
          {notify ? "開始日にお知らせします" : "開始をお知らせする"}
        </Button>
      )}
      {ch.status === "ended" && (
        <ButtonLink href="/challenge" variant="outline" size="lg" className="flex-1">
          開催中のチャレンジを見る
        </ButtonLink>
      )}
    </StickyActionBar>
  );
}
