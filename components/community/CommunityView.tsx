"use client";
import Link from "next/link";
import { useState } from "react";
import { Tabs, useQueryTab } from "@/components/ui/Tabs";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { RecordCard } from "@/components/challenge/RecordCard";
import { POINTS } from "@/lib/format";
import type { Challenge, Post, Recipe, Vegetable } from "@/lib/types";
import { QuestionCard, RecipeCard, WikiCard } from "./Cards";

const IDS = ["records", "recipes", "qa", "summary"];
type Diary = Extract<Post, { type: "diary" }>;
type Question = Extract<Post, { type: "question" }>;

// みんな：チャレンジの投稿を横断して見る。チャレンジで絞り込める
export function CommunityView({
  posts,
  recipes,
  vegetables,
  challenges,
}: {
  posts: Post[];
  recipes: Recipe[];
  vegetables: Vegetable[];
  challenges: Challenge[];
}) {
  const current = useQueryTab("tab", IDS, "records");
  const [chId, setChId] = useState<string | null>(null);
  const vegOf = (id: string | null) => vegetables.find((v) => v.id === id);
  const chOf = (id?: string) => challenges.find((c) => c.id === id);
  const inFilter = (id?: string) => (chId ? id === chId : !!id);

  const diaries = posts.filter((p): p is Diary => p.type === "diary" && inFilter(p.challengeId));
  const questions = posts.filter((p): p is Question => p.type === "question" && inFilter(p.challengeId));
  const recipeList = recipes.filter((r) => inFilter(r.challengeId));
  const wikis = posts.filter((p): p is Extract<Post, { type: "wiki" }> => p.type === "wiki" && (!chId || p.vegetableId === chOf(chId)?.vegetableId));
  const ended = challenges.filter((c) => c.findings && (!chId || c.id === chId));
  const filterable = challenges.filter((c) => c.status !== "upcoming");

  const ChallengeLink = ({ id }: { id?: string }) => {
    const ch = chOf(id);
    if (!ch) return null;
    return (
      <Link href={`/challenge/${ch.id}`} className="flex min-h-11 items-center gap-1 text-sm text-accent underline underline-offset-4">
        {ch.title}
        <Icon name="chevron" className="size-4 shrink-0" />
      </Link>
    );
  };

  return (
    <>
      <div className="bg-paper px-4 pt-4">
        <p className="text-sm text-muted">チャレンジ参加者の記録・レシピ・つまずきが集まる場所です。</p>
        <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-3" role="group" aria-label="チャレンジで絞り込む">
          <Chip selected={chId === null} onClick={() => setChId(null)}>
            すべて
          </Chip>
          {filterable.map((c) => (
            <Chip key={c.id} selected={chId === c.id} onClick={() => setChId(chId === c.id ? null : c.id)}>
              {c.title.replace(/チャレンジ$/, "")}
            </Chip>
          ))}
        </div>
      </div>
      <Tabs
        label="みんなの投稿"
        current={current}
        className="bg-paper"
        items={[
          { id: "records", label: "記録" },
          { id: "recipes", label: "レシピ" },
          { id: "qa", label: "つまずき" },
          { id: "summary", label: "まとめ" },
        ]}
      >
        <div className="min-h-[60vh] space-y-4 bg-wash px-4 pt-4">
          {current === "records" &&
            diaries.map((d) => {
              const ch = chOf(d.challengeId);
              return ch ? (
                <div key={d.id}>
                  <ChallengeLink id={ch.id} />
                  <RecordCard post={d} challenge={ch} />
                </div>
              ) : null;
            })}

          {current === "recipes" && (
            <>
              <p className="text-sm text-muted">
                レシピのチャレンジに投稿すると <strong className="text-ink">{POINTS.recipe}pt</strong>。いいねが多いレシピはライブで紹介します。
              </p>
              {recipeList.map((r) => (
                <div key={r.id}>
                  <ChallengeLink id={r.challengeId} />
                  <RecipeCard recipe={r} vegs={r.vegetableIds.map(vegOf).filter((v): v is Vegetable => !!v)} />
                </div>
              ))}
            </>
          )}

          {current === "qa" && (
            <>
              <p className="text-sm text-muted">チャレンジ中のつまずき。参加者同士や生産者が答えます。</p>
              {questions.map((q, i) => (
                <div key={q.id}>
                  <ChallengeLink id={q.challengeId} />
                  <QuestionCard q={q} expanded={i === 0} />
                </div>
              ))}
            </>
          )}

          {current === "summary" && (
            <>
              <p className="text-sm text-muted">みんなの記録から生まれた、次に育てる人のためのまとめ。</p>
              {ended.map((c) => (
                <Link
                  key={c.id}
                  href={`/challenge/${c.id}?tab=findings`}
                  className="block rounded-2xl border-2 border-accent-soft bg-paper p-4 hover:bg-wash"
                >
                  <span className="block text-sm font-bold text-accent">チャレンジでわかったこと</span>
                  <span className="mt-1 block text-lg font-bold">{c.title}</span>
                  <span className="mt-1 block text-sm text-muted">
                    {c.findings!.map((f) => f.heading).join("・")}（{c.postsCount}件の記録から）
                  </span>
                </Link>
              ))}
              {wikis.map((w) => (
                <WikiCard key={w.id} wiki={w} veg={vegOf(w.vegetableId)} />
              ))}
            </>
          )}

          {((current === "records" && diaries.length === 0) ||
            (current === "recipes" && recipeList.length === 0) ||
            (current === "qa" && questions.length === 0) ||
            (current === "summary" && ended.length + wikis.length === 0)) && (
            <p className="py-8 text-center text-muted">このチャレンジの投稿はまだありません。</p>
          )}
        </div>
      </Tabs>
    </>
  );
}
