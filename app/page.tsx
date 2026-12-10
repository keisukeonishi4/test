import Link from "next/link";
import { Screen } from "@/components/layout/Screen";
import { TabHeader, HeaderIconLink } from "@/components/layout/Headers";
import { ButtonLink } from "@/components/ui/Button";
import { LiveBadge } from "@/components/ui/Badge";
import { Card, Section } from "@/components/ui/Section";
import { Illust } from "@/components/illust/Illust";
import { VegCard } from "@/components/veg/VegCard";
import { Icon } from "@/components/ui/Icon";
import { ChallengeCard } from "@/components/challenge/ChallengeCard";
import { RecordCard } from "@/components/challenge/RecordCard";
import { challenges, getChallenge, getVegetable, live, posts, vegetables } from "@/lib/data";
import { challengeStatusText } from "@/lib/format";
import { challengeKindLabel } from "@/lib/labels";
import type { Post } from "@/lib/types";

export const revalidate = 86400; // 「今月まける種」を日ごとに更新

// 今月が種まき期間に入っている野菜（なければ先頭）
function seedOfThisMonth() {
  const month = Number(new Intl.DateTimeFormat("en-US", { month: "numeric", timeZone: "Asia/Tokyo" }).format(new Date()));
  return vegetables.find((v) => v.sowMonths[0] <= month && month <= v.sowMonths[1]) ?? vegetables[0];
}

const toTime = (d: string) => new Date(d.replaceAll("/", "-")).getTime();

export default function HomePage() {
  const open = challenges.filter((c) => c.status === "open");
  const featured = open[0] ?? challenges[0];
  const others = open.filter((c) => c.id !== featured.id);
  const beginner = open.filter((c) => c.beginnerOk && c.planterOk);
  const latest = posts
    .filter((p): p is Extract<Post, { type: "diary" }> => p.type === "diary" && !!p.challengeId && getChallenge(p.challengeId)?.status === "open")
    .sort((a, b) => toTime(b.createdAt) - toTime(a.createdAt))
    .slice(0, 2);
  const liveVeg = getVegetable(live.vegetableId) ?? vegetables[0];
  const today = vegetables.filter((v) => v.featuredToday).slice(0, 3);
  const seed = seedOfThisMonth();

  return (
    <Screen
      header={
        <TabHeader
          title="野菜遺産"
          logo
          actions={
            <>
              <HeaderIconLink href="/zukan" icon="search" label="図鑑で野菜を探す" />
              <HeaderIconLink href="/mypage" icon="bell" label="お知らせ" />
            </>
          }
        />
      }
    >
      {/* 今いちばんのチャレンジ */}
      <section aria-labelledby="home-featured" className="px-4 pt-4">
        <Card className="overflow-hidden">
          <Illust kind="veg" veg={featured.art} label={featured.title} rounded="" className="aspect-[16/9]" />
          <div className="space-y-3 p-4">
            <p className="text-sm">
              <span className="font-bold text-accent">{challengeStatusText(featured)}</span>
              <span className="ml-2 text-muted">
                {challengeKindLabel[featured.kind]}・参加 {featured.participants}人
              </span>
            </p>
            <h2 id="home-featured" className="text-xl leading-snug font-bold">
              {featured.title}
            </h2>
            <p className="rounded-xl bg-accent-wash p-3 font-bold">問い：{featured.question}</p>
            <ButtonLink href={`/challenge/${featured.id}`} size="lg" className="w-full">
              チャレンジを見る
            </ButtonLink>
          </div>
        </Card>
      </section>

      {/* はじめての人へ */}
      <section aria-labelledby="home-beginner" className="mt-6 px-4">
        <div className="rounded-2xl border-2 border-accent-soft p-4">
          <h2 id="home-beginner" className="text-lg font-bold">
            家庭菜園がはじめての人へ
          </h2>
          <p className="mt-1 text-sm">
            ベランダのプランターでできて、キットも買えるチャレンジから始めるのがおすすめです。途中で失敗しても、それも記録になります。
          </p>
          <ul className="mt-3 space-y-2">
            {beginner.map((c) => (
              <li key={c.id}>
                <Link href={`/challenge/${c.id}`} className="flex min-h-11 items-center gap-1 text-accent underline underline-offset-4">
                  {c.title}
                  <Icon name="chevron" className="size-4 shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 開催中のチャレンジ */}
      {others.length > 0 && (
        <Section title="ほかの開催中のチャレンジ" more={{ href: "/challenge", label: "一覧へ" }} className="mt-8">
          <ul className="space-y-3">
            {others.map((c) => (
              <li key={c.id}>
                <ChallengeCard challenge={c} />
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* みんなの最新の記録 */}
      <Section title="みんなの最新の記録" more={{ href: "/community", label: "もっと見る" }} className="mt-8">
        <ul className="space-y-4">
          {latest.map((p) => {
            const ch = getChallenge(p.challengeId!)!;
            return (
              <li key={p.id}>
                <Link href={`/challenge/${ch.id}`} className="flex min-h-11 items-center gap-1 text-sm text-accent underline underline-offset-4">
                  {ch.title}
                  <Icon name="chevron" className="size-4 shrink-0" />
                </Link>
                <RecordCard post={p} challenge={ch} />
              </li>
            );
          })}
        </ul>
      </Section>

      {/* チャレンジのライブ */}
      <section aria-labelledby="home-live" className="mt-8 px-4">
        <Link href="/live" className="flex items-center gap-4 rounded-2xl border-2 border-line p-3 transition hover:bg-wash">
          <span className="relative w-32 shrink-0">
            <Illust kind="live" veg={liveVeg.art} label="ライブ映像のサムネイル" className="aspect-video" />
            {live.isLive && (
              <span className="absolute top-1 left-1">
                <LiveBadge>LIVE</LiveBadge>
              </span>
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span id="home-live" className="block font-bold">
              {live.homeTitle}
            </span>
            <span className="block text-sm text-muted">視聴 {live.viewers}人</span>
          </span>
        </Link>
      </section>

      {/* 今日出会える伝統野菜 */}
      <Section title="今日出会える伝統野菜" more={{ href: "/zukan", label: "図鑑をみる" }} className="mt-8">
        <ul className="grid grid-cols-3 gap-3">
          {today.map((v) => (
            <li key={v.id}>
              <VegCard veg={v} />
            </li>
          ))}
        </ul>
      </Section>

      {/* 今月まける種 */}
      <div className="mt-8 px-4">
        <Link
          href={`/buy/${seed.id}`}
          className="flex items-center gap-4 rounded-2xl border-2 border-line bg-paper p-4 transition hover:bg-wash"
        >
          <Illust kind="seed" veg={seed.art} label={`${seed.name}の種袋`} className="size-20 shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-bold">今月まける種</span>
            <span className="block text-sm text-muted">近くの販売所なら少しおトク。ぐるたねならポイントがつく</span>
          </span>
          <Icon name="chevron" className="size-5 shrink-0 text-muted" />
        </Link>
      </div>
    </Screen>
  );
}
