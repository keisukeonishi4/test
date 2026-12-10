import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Screen } from "@/components/layout/Screen";
import { BackHeader } from "@/components/layout/Headers";
import { Illust } from "@/components/illust/Illust";
import { Tag } from "@/components/ui/Chip";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ChallengeTabs } from "@/components/challenge/ChallengeTabs";
import { JoinBar } from "@/components/challenge/JoinBar";
import { challenges, getChallenge, getChallengePosts, getChallengeRecipes, getVegetable } from "@/lib/data";
import { challengeStatusText, yen } from "@/lib/format";
import { challengeKindLabel } from "@/lib/labels";

export const generateStaticParams = () => challenges.map((c) => ({ id: c.id }));

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return { title: getChallenge(id)?.title ?? "チャレンジ" };
}

const steps = {
  grow: ["タネ・キットを用意する", "育てながら、途中の様子を投稿する", "みんなの記録と見比べる"],
  record: ["キットや材料を用意する", "収穫するたびに回数と写真を投稿する", "みんなの記録と比べる"],
  recipe: ["[野菜名]を用意する（育てても、買ってもOK）", "レシピを写真と手順つきで投稿する", "みんなのレシピを食べ比べる"],
} as const;

export default async function ChallengeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ch = getChallenge(id);
  if (!ch) notFound();
  const veg = ch.vegetableId ? getVegetable(ch.vegetableId) : undefined;
  const posts = getChallengePosts(ch.id);
  const recipes = getChallengeRecipes(ch.id);

  return (
    <Screen header={<BackHeader title="チャレンジ" backHref="/challenge" />} footer="action">
      <Illust kind="veg" veg={ch.art} label={ch.title} rounded="" className="aspect-[16/9]" />

      <div className="space-y-6 px-4 pt-4">
        <div className="space-y-3">
          <ul className="flex flex-wrap gap-2" aria-label="チャレンジの情報">
            <li>
              <Tag tone={ch.status === "ended" ? "default" : "accent"}>{challengeStatusText(ch)}</Tag>
            </li>
            <li>
              <Tag>{challengeKindLabel[ch.kind]}</Tag>
            </li>
            {ch.beginnerOk && (
              <li>
                <Tag>初心者OK</Tag>
              </li>
            )}
            {ch.planterOk && (
              <li>
                <Tag>プランターOK</Tag>
              </li>
            )}
          </ul>
          <h2 className="text-2xl leading-snug font-bold">{ch.title}</h2>
        </div>

        {/* 問い */}
        <section aria-labelledby="question" className="rounded-2xl border-2 border-accent bg-accent-wash p-4">
          <h3 id="question" className="text-sm font-bold text-accent">
            今回の問い
          </h3>
          <p className="mt-1 text-xl leading-snug font-bold">{ch.question}</p>
          <p className="mt-3">{ch.lead}</p>
        </section>

        <dl
          className={`grid divide-x-2 divide-line rounded-2xl border-2 border-line text-center ${ch.status === "upcoming" ? "grid-cols-1" : "grid-cols-3"}`}
        >
          {ch.status !== "upcoming" && (
            <>
              <div className="p-3">
                <dt className="text-sm text-muted">参加</dt>
                <dd className="text-lg font-bold">{ch.participants}人</dd>
              </div>
              <div className="p-3">
                <dt className="text-sm text-muted">{ch.kind === "recipe" ? "レシピ" : "記録"}</dt>
                <dd className="text-lg font-bold">{ch.postsCount}件</dd>
              </div>
            </>
          )}
          <div className="p-3">
            <dt className="text-sm text-muted">期間</dt>
            <dd className="text-sm leading-tight font-bold">
              {ch.period.start}
              <br />〜{ch.period.end}
            </dd>
          </div>
        </dl>

        <section aria-labelledby="how" className="space-y-3">
          <h3 id="how" className="text-lg font-bold">
            参加のしかた
          </h3>
          <ol className="space-y-2">
            {steps[ch.kind].map((s, i) => (
              <li key={s} className="flex items-center gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-white">
                  {i + 1}
                </span>
                {veg ? s.replace("[野菜名]", veg.name) : s}
              </li>
            ))}
          </ol>
          <div className="rounded-2xl bg-wash p-4">
            <h4 className="mb-1 font-bold">ルール</h4>
            <ul className="space-y-1">
              {ch.rules.map((r) => (
                <li key={r} className="flex gap-1">
                  <span aria-hidden="true">・</span>
                  {r}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* タネ・キット（ぐるたね） */}
        {(ch.kit || veg) && (
          <section aria-labelledby="kit" className="space-y-3">
            <h3 id="kit" className="text-lg font-bold">
              {ch.kind === "recipe" ? "使う野菜" : "このチャレンジのタネ・キット"}
            </h3>
            {ch.kit && (
              <div className="flex gap-4 rounded-2xl border-2 border-line p-4">
                <Illust kind="seed" veg={ch.art} label={`${ch.kit.title}のパッケージ`} className="size-24 shrink-0" />
                <div className="min-w-0 flex-1 space-y-2">
                  <p className="font-bold">{ch.kit.title}</p>
                  <p className="text-sm text-muted">セット内容：{ch.kit.includes.join("・")}</p>
                  <p>
                    <span className="text-lg font-bold">{yen(ch.kit.price)}</span>
                    <span className="ml-2 text-sm text-accent">{ch.kit.points}pt つく</span>
                  </p>
                  {ch.status !== "ended" && (
                    <ButtonLink href={`/challenge/${ch.id}/kit`} size="sm" className="w-full">
                      ぐるたねで買う
                    </ButtonLink>
                  )}
                </div>
              </div>
            )}
            {veg && (
              <div className="flex flex-col">
                {ch.kind !== "recipe" && (
                  <Link href={`/buy/${veg.id}`} className="flex min-h-11 items-center gap-1 text-accent underline underline-offset-4">
                    {veg.name}の種を近くの販売所で探す
                    <Icon name="chevron" className="size-4" />
                  </Link>
                )}
                <Link href={`/zukan/${veg.id}`} className="flex min-h-11 items-center gap-1 text-accent underline underline-offset-4">
                  図鑑で{veg.name}の個性を見る
                  <Icon name="chevron" className="size-4" />
                </Link>
              </div>
            )}
          </section>
        )}
      </div>

      {ch.status !== "upcoming" && (
        <Suspense>
          <ChallengeTabs challenge={ch} posts={posts} recipes={recipes} vegs={veg ? [veg] : []} />
        </Suspense>
      )}

      <JoinBar challenge={ch} />
    </Screen>
  );
}
