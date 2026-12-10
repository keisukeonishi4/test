"use client";
import Link from "next/link";
import { useState } from "react";
import { Illust } from "@/components/illust/Illust";
import { Avatar } from "@/components/community/Avatar";
import { useJoinedIds, useMock } from "@/lib/mock-store";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { MyRecordCard } from "@/components/challenge/RecordCard";
import type { Challenge, User, Vegetable } from "@/lib/types";

export function MyPageView({ user, vegetables, challenges }: { user: User; vegetables: Vegetable[]; challenges: Challenge[] }) {
  const { state, reset } = useMock();
  const challengeOf = (id: string) => challenges.find((c) => c.id === id);
  // 参加中：ダミーユーザーの参加分＋このセッションで参加した分
  const joinedIds = useJoinedIds();
  const joined = joinedIds
    .map((id) => ({ ch: challengeOf(id), info: user.challenges.find((c) => c.challengeId === id) }))
    .filter((x): x is { ch: Challenge; info: User["challenges"][number] | undefined } => !!x.ch && x.ch.status === "open");
  const completed = user.completed.map(challengeOf).filter((c): c is Challenge => !!c);
  const vegOf = (id: string) => vegetables.find((v) => v.id === id);
  const points = user.points + state.earnedPoints;
  const favorites = state.favorites.map(vegOf).filter((v): v is Vegetable => !!v);

  return (
    <div className="space-y-8 px-4 pt-5">
      <div className="flex items-center gap-4">
        <Avatar size="size-20" />
        <div>
          <h2 className="text-2xl font-black">{user.nickname}</h2>
          <p className="text-sm text-muted">種守（たねもり）Lv.{user.level}</p>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-accent-wash p-4">
          <dt className="text-sm">保有ポイント</dt>
          <dd className="mt-1 text-3xl font-black">{points.toLocaleString("ja-JP")}pt</dd>
          {state.earnedPoints > 0 && <dd className="text-xs font-bold text-accent">今回 +{state.earnedPoints}pt</dd>}
        </div>
        <div className="rounded-2xl bg-wash p-4">
          <dt className="text-sm">達成したチャレンジ</dt>
          <dd className="mt-1 text-3xl font-black">{completed.length}回</dd>
        </div>
      </dl>

      <section aria-labelledby="joined">
        <h3 id="joined" className="mb-3 text-lg font-bold">
          参加中のチャレンジ
        </h3>
        {joined.length === 0 ? (
          <p className="rounded-2xl bg-wash p-4">
            まだ参加していません。
            <Link href="/challenge" className="text-accent underline underline-offset-4">
              チャレンジを探す
            </Link>
          </p>
        ) : (
          <ul className="space-y-3">
            {joined.map(({ ch, info }) => {
              const mine = state.myRecords.filter((r) => r.challengeId === ch.id).length;
              return (
                <li key={ch.id} className="rounded-2xl border-2 border-line p-4">
                  <div className="flex items-center gap-4">
                    <Illust kind="veg" veg={ch.art} label={ch.title} className="size-16 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <Link href={`/challenge/${ch.id}`} className="font-bold underline-offset-4 hover:underline">
                        {ch.title}
                      </Link>
                      <p className="text-sm text-muted">
                        {info ? `${info.day}日目・` : ""}あなたの記録 {(info?.records ?? 0) + mine}件・残り{ch.daysLeft}日
                      </p>
                      {info && (
                        <p className="text-sm">
                          次の作業：{info.nextTask}（{info.nextDate}）
                        </p>
                      )}
                    </div>
                  </div>
                  <ButtonLink
                    href={ch.kind === "recipe" ? `/recipe/new?challenge=${ch.id}` : `/challenge/${ch.id}/post`}
                    size="sm"
                    className="mt-3 w-full"
                  >
                    {ch.kind === "recipe" ? "レシピを投稿する" : "記録を投稿する"}
                  </ButtonLink>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {state.myRecords.length > 0 && (
        <section aria-labelledby="my-records" className="space-y-3">
          <h3 id="my-records" className="text-lg font-bold">
            今回投稿した記録
          </h3>
          {state.myRecords.map((r) => (
            <MyRecordCard key={r.id} rec={r} challenge={challengeOf(r.challengeId)} />
          ))}
        </section>
      )}

      <section aria-labelledby="completed">
        <h3 id="completed" className="mb-3 text-lg font-bold">
          達成したチャレンジ
        </h3>
        <ul className="space-y-2">
          {completed.map((ch) => (
            <li key={ch.id}>
              <Link
                href={`/challenge/${ch.id}?tab=findings`}
                className="flex min-h-14 items-center gap-3 rounded-2xl border-2 border-accent-soft p-3 hover:bg-wash"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-white">
                  <Icon name="check" className="size-6" />
                </span>
                <span className="min-w-0 flex-1 font-bold">{ch.title}</span>
                <Icon name="chevron" className="size-5 shrink-0 text-muted" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="collection">
        <h3 id="collection" className="mb-3 text-lg font-bold">
          育てた野菜コレクション
        </h3>
        <ul className="grid grid-cols-5 gap-2">
          {user.collection.map((c) => {
            const v = vegOf(c.vegetableId);
            return (
              <li key={c.vegetableId}>
                {c.collected && v ? (
                  <Link href={`/zukan/${v.id}`} className="block rounded-full">
                    <Illust kind="veg" veg={v.art} label={`${v.name}（育てた）`} rounded="rounded-full" className="aspect-square ring-4 ring-accent-soft ring-inset" />
                  </Link>
                ) : (
                  <span
                    role="img"
                    aria-label="まだ育てていない品種"
                    className="block aspect-square rounded-full border-2 border-dashed border-strong"
                  />
                )}
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-sm text-muted">チャレンジで育てた野菜が図鑑のバッジになります</p>
      </section>

      {favorites.length > 0 && (
        <section aria-labelledby="favs">
          <h3 id="favs" className="mb-3 text-lg font-bold">
            お気に入りの野菜
          </h3>
          <ul className="flex flex-wrap gap-2">
            {favorites.map((v) => (
              <li key={v.id}>
                <Link href={`/zukan/${v.id}`} className="inline-flex min-h-11 items-center rounded-full border-2 border-strong px-4 hover:bg-wash">
                  {v.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="history">
        <h3 id="history" className="mb-1 text-lg font-bold">
          購入・ポイント履歴
        </h3>
        <ul className="divide-y-2 divide-line border-y-2 border-line">
          {user.history.map((h) => (
            <li key={h.id} className="flex min-h-14 items-center justify-between gap-3">
              <span>{h.label}</span>
              <span className="text-sm text-muted">
                {h.date}
                {h.points !== null && `・+${h.points}pt`}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <Settings onReset={reset} />
    </div>
  );
}

function Settings({ onReset }: { onReset: () => void }) {
  const [chOn, setChOn] = useState(true);
  const [sow, setSow] = useState(true);
  const [liveOn, setLiveOn] = useState(true);
  const [msg, setMsg] = useState("");
  return (
    <section id="settings" aria-labelledby="settings-title" className="scroll-mt-20">
      <h3 id="settings-title" className="mb-1 text-lg font-bold">
        通知の設定
      </h3>
      <ul className="divide-y-2 divide-line border-y-2 border-line">
        <Toggle label="チャレンジの開始・締め切りのお知らせ" checked={chOn} onChange={setChOn} />
        <Toggle label="種まき時期のお知らせ" checked={sow} onChange={setSow} />
        <Toggle label="ライブ配信のお知らせ" checked={liveOn} onChange={setLiveOn} />
      </ul>
      <button
        type="button"
        onClick={() => {
          onReset();
          setMsg("操作した内容（参加・記録・いいね・ポイントなど）をリセットしました");
        }}
        className="mt-4 min-h-11 text-sm text-muted underline underline-offset-4"
      >
        プロトタイプの操作内容をリセット
      </button>
      <p role="status" className="text-sm text-accent">
        {msg}
      </p>
    </section>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <li>
      <label className="flex min-h-14 cursor-pointer items-center justify-between gap-3">
        {label}
        <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
        <span
          aria-hidden="true"
          className="relative h-7 w-12 shrink-0 rounded-full bg-strong transition peer-checked:bg-accent peer-focus-visible:outline-3 peer-focus-visible:outline-accent after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-paper after:transition peer-checked:after:translate-x-5"
        />
      </label>
    </li>
  );
}
