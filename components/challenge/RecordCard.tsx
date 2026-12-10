"use client";
import { Illust } from "@/components/illust/Illust";
import { Icon } from "@/components/ui/Icon";
import { Avatar } from "@/components/community/Avatar";
import { toggleIn, useMock, type MyRecord } from "@/lib/mock-store";
import type { Challenge, Post } from "@/lib/types";

type Diary = Extract<Post, { type: "diary" }>;

const pill =
  "inline-flex min-h-11 items-center gap-1 rounded-full border-2 border-strong px-3 text-sm whitespace-nowrap transition hover:bg-wash aria-pressed:border-accent aria-pressed:bg-accent-wash aria-pressed:font-bold aria-pressed:text-accent";

// チャレンジの記録（過程の投稿）。「気づき・失敗」を目立たせる
export function RecordCard({ post, challenge }: { post: Diary; challenge: Challenge }) {
  const { state, update } = useMock();
  const liked = state.liked.includes(post.id);
  const helpful = state.addedToWiki.includes(post.id);
  const phase = challenge.phases.find((p) => p.id === post.phase);

  return (
    <article className="rounded-2xl border-2 border-line bg-paper p-4">
      <header className="flex items-center gap-3">
        <Avatar />
        <div className="min-w-0 flex-1">
          <p className="font-bold">
            {post.author} <span className="text-sm font-normal text-muted">種守 Lv.{post.authorLevel}</span>
          </p>
          <p className="text-sm text-muted">
            {post.day}日目・{post.createdAt}
          </p>
        </div>
        {phase && (
          <span className="shrink-0 rounded-full border-2 border-strong px-3 py-1 text-sm">{phase.label}</span>
        )}
      </header>
      <Illust kind="sprout" label={post.photoLabel} className="mt-3 aspect-[16/9]" />
      {post.record != null && challenge.record && (
        <p className="mt-3 inline-flex rounded-lg bg-accent-wash px-3 py-1 font-bold text-accent">
          {challenge.record.label}：{post.record}
          {challenge.record.unit}
        </p>
      )}
      <p className="mt-3">{post.body}</p>
      {post.tip && (
        <div className="mt-3 rounded-xl bg-wash p-3">
          <p className="text-sm font-bold">気づき・失敗</p>
          <p className="mt-1">{post.tip}</p>
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={liked}
          onClick={() => update((s) => ({ ...s, liked: toggleIn(s.liked, post.id) }))}
          className={pill}
        >
          <Icon name="heart" filled={liked} className="size-4" />
          いいね {post.likes + (liked ? 1 : 0)}
        </button>
        <button
          type="button"
          aria-pressed={helpful}
          onClick={() => update((s) => ({ ...s, addedToWiki: toggleIn(s.addedToWiki, post.id) }))}
          className={pill}
        >
          {helpful && <Icon name="check" className="size-4" />}
          参考になった
        </button>
        <span className="inline-flex min-h-11 items-center px-1 text-sm text-muted">コメント {post.comments}</span>
      </div>
    </article>
  );
}

// 自分が投稿した記録（モック。このブラウザにだけ残る）
export function MyRecordCard({ rec, challenge }: { rec: MyRecord; challenge?: Challenge }) {
  const phase = challenge?.phases.find((p) => p.id === rec.phase);
  return (
    <article className="rounded-2xl border-2 border-accent-soft bg-paper p-4">
      <header className="flex items-center gap-3">
        <Avatar />
        <div className="min-w-0 flex-1">
          <p className="font-bold">あなたの記録</p>
          <p className="text-sm text-muted">
            {rec.day ? `${rec.day}日目・` : ""}
            {rec.createdAt}
          </p>
        </div>
        {phase && <span className="shrink-0 rounded-full border-2 border-strong px-3 py-1 text-sm">{phase.label}</span>}
      </header>
      {rec.record != null && challenge?.record && (
        <p className="mt-3 inline-flex rounded-lg bg-accent-wash px-3 py-1 font-bold text-accent">
          {challenge.record.label}：{rec.record}
          {challenge.record.unit}
        </p>
      )}
      <p className="mt-3">{rec.body}</p>
      {rec.tip && (
        <div className="mt-3 rounded-xl bg-wash p-3">
          <p className="text-sm font-bold">気づき・失敗</p>
          <p className="mt-1">{rec.tip}</p>
        </div>
      )}
    </article>
  );
}
