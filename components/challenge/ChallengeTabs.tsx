"use client";
import { useState } from "react";
import { Tabs, useQueryTab } from "@/components/ui/Tabs";
import { Chip } from "@/components/ui/Chip";
import { QuestionCard, RecipeCard } from "@/components/community/Cards";
import type { Challenge, Post, Recipe, Vegetable } from "@/lib/types";
import { RecordBoard } from "./RecordBoard";
import { MyRecordCard, RecordCard } from "./RecordCard";
import { useMock } from "@/lib/mock-store";

type Diary = Extract<Post, { type: "diary" }>;
type Question = Extract<Post, { type: "question" }>;

// チャレンジ詳細の下半分：みんなの記録／つまずき／わかったこと（?tab=）
export function ChallengeTabs({
  challenge: ch,
  posts,
  recipes,
  vegs,
}: {
  challenge: Challenge;
  posts: Post[];
  recipes: Recipe[];
  vegs: Vegetable[];
}) {
  const diaries = posts.filter((p): p is Diary => p.type === "diary");
  const questions = posts.filter((p): p is Question => p.type === "question");
  const isRecipe = ch.kind === "recipe";
  const items = isRecipe
    ? [
        { id: "posts", label: "みんなのレシピ" },
        { id: "findings", label: "わかったこと" },
      ]
    : [
        { id: "posts", label: "みんなの記録" },
        { id: "qa", label: "つまずき" },
        { id: "findings", label: "わかったこと" },
      ];
  const current = useQueryTab("tab", items.map((i) => i.id), "posts");
  const [phase, setPhase] = useState<string | null>(null);
  const shown = diaries.filter((d) => !phase || d.phase === phase);
  const { state } = useMock();
  const mine = state.myRecords.filter((r) => r.challengeId === ch.id && (!phase || r.phase === phase));

  return (
    <Tabs items={items} current={current} label="チャレンジの投稿" className="mt-8">
      <div className="space-y-4 px-4 pt-4">
        {current === "posts" && !isRecipe && (
          <>
            {ch.record && <RecordBoard record={ch.record} />}
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="段階で絞り込む">
              <Chip selected={phase === null} onClick={() => setPhase(null)}>
                すべて
              </Chip>
              {ch.phases.map((p) => (
                <Chip key={p.id} selected={phase === p.id} onClick={() => setPhase(p.id)}>
                  {p.label}
                </Chip>
              ))}
            </div>
            {mine.map((r) => (
              <MyRecordCard key={r.id} rec={r} challenge={ch} />
            ))}
            {shown.map((d) => (
              <RecordCard key={d.id} post={d} challenge={ch} />
            ))}
            {shown.length + mine.length === 0 && <p className="py-6 text-center text-muted">この段階の記録はまだありません。</p>}
          </>
        )}

        {current === "posts" && isRecipe && (
          <>
            <p className="text-sm text-muted">いいねが多い順。上位のレシピは次のライブで紹介します。</p>
            {[...recipes]
              .sort((a, b) => (b.likes ?? 0) - (a.likes ?? 0))
              .map((r) => (
                <RecipeCard key={r.id} recipe={r} vegs={vegs} />
              ))}
          </>
        )}

        {current === "qa" && (
          <>
            <p className="text-sm text-muted">参加者がつまずいたところ。参加者同士や生産者が答えます。</p>
            {questions.map((q, i) => (
              <QuestionCard key={q.id} q={q} expanded={i === 0} />
            ))}
            {questions.length === 0 && <p className="py-6 text-center text-muted">まだ質問はありません。</p>}
          </>
        )}

        {current === "findings" &&
          (ch.findings ? (
            <>
              <p className="text-sm text-muted">参加者の記録から、運営がまとめました。</p>
              {ch.findings.map((f) => (
                <article key={f.heading} className="rounded-2xl border-2 border-accent-soft p-4">
                  <h3 className="text-lg font-bold">{f.heading}</h3>
                  <p className="mt-1">{f.body}</p>
                  <p className="mt-2 text-sm text-muted">{f.sources}件の記録から</p>
                </article>
              ))}
            </>
          ) : (
            <div className="rounded-2xl bg-wash p-4">
              <p className="font-bold">チャレンジが終わったら、ここにまとめます</p>
              <p className="mt-1 text-sm">
                「参考になった」が多い記録や、つまずきへの回答から、次に育てる人のためのまとめを作ります。
              </p>
            </div>
          ))}
      </div>
    </Tabs>
  );
}
