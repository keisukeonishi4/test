"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { POINTS } from "@/lib/format";
import { useJoinedIds } from "@/lib/mock-store";
import type { Challenge } from "@/lib/types";

type Step = "menu" | "question" | "done";

// ヘッダーの「＋投稿する」。何を投稿するかを選ぶダイアログ（投稿はモック）
export function PostButton({ challenges }: { challenges: Challenge[] }) {
  const joinedIds = useJoinedIds();
  // 開催中のチャレンジ。参加中を先に並べる
  const sorted = challenges
    .filter((c) => c.status === "open")
    .sort((a, b) => Number(joinedIds.includes(b.id)) - Number(joinedIds.includes(a.id)));
  const ref = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState<Step>("menu");
  const [doneMsg, setDoneMsg] = useState("");

  const open = () => {
    setStep("menu");
    ref.current?.showModal();
  };
  const close = () => ref.current?.close();
  const finish = (msg: string) => {
    setDoneMsg(msg);
    setStep("done");
  };

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="inline-flex min-h-11 items-center gap-1 rounded-full bg-accent px-4 font-bold text-white hover:brightness-110"
      >
        <Icon name="plus" className="size-5" />
        投稿する
      </button>
      <dialog
        ref={ref}
        aria-labelledby="post-dialog-title"
        className="m-auto w-[min(92vw,560px)] rounded-2xl p-0 backdrop:bg-ink/50"
        onClick={(e) => e.target === ref.current && close()}
      >
        <div className="space-y-4 p-5">
          <div className="flex items-center justify-between">
            <h2 id="post-dialog-title" className="text-lg font-bold">
              {step === "menu" && "何を投稿しますか？"}
              {step === "question" && "つまずきを質問する"}
              {step === "done" && "投稿しました"}
            </h2>
            <button type="button" onClick={close} aria-label="閉じる" className="flex size-11 items-center justify-center rounded-full hover:bg-wash">
              <Icon name="close" />
            </button>
          </div>

          {step === "menu" && (
            <div className="space-y-4">
              <section aria-labelledby="post-ch" className="space-y-2">
                <h3 id="post-ch" className="text-sm font-bold">
                  チャレンジに記録する
                </h3>
                <ul className="space-y-2">
                  {sorted.map((c) => (
                    <li key={c.id}>
                      <Link
                        href={c.kind === "recipe" ? `/recipe/new?challenge=${c.id}` : `/challenge/${c.id}/post`}
                        className="flex min-h-16 items-center gap-3 rounded-xl border-2 border-line p-3 hover:bg-wash"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block font-bold">{c.title}</span>
                          <span className="block text-sm text-muted">
                            {joinedIds.includes(c.id) ? "参加中・" : ""}
                            {c.kind === "recipe" ? `レシピを投稿で ${POINTS.recipe}pt` : `記録を投稿で ${POINTS.record}pt`}
                          </span>
                        </span>
                        <Icon name="chevron" className="size-5 shrink-0 text-muted" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
              <MenuItem onClick={() => setStep("question")} title="つまずきを質問する" sub="参加者や生産者が答えます" />
            </div>
          )}

          {step === "question" && (
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                finish("質問を投稿しました（モック）。回答がつくとお知らせします。");
              }}
            >
              <div>
                <label htmlFor="post-ch-select" className="mb-1 block text-sm font-bold">
                  チャレンジ
                </label>
                <select id="post-ch-select" className="min-h-12 w-full rounded-xl border-2 border-strong bg-paper px-3">
                  {sorted.map((c) => (
                    <option key={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="post-title" className="mb-1 block text-sm font-bold">
                  質問のタイトル
                </label>
                <input id="post-title" required className="min-h-12 w-full rounded-xl border-2 border-strong px-3" placeholder="例：根元が茶色くなってきました" />
              </div>
              <div>
                <label htmlFor="post-body" className="mb-1 block text-sm font-bold">
                  くわしく
                </label>
                <textarea id="post-body" required rows={4} className="w-full rounded-xl border-2 border-strong p-3" />
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => setStep("menu")} className="flex-1">
                  戻る
                </Button>
                <Button type="submit" className="flex-1">
                  投稿する
                </Button>
              </div>
            </form>
          )}

          {step === "done" && (
            <div role="status" className="space-y-4 text-center">
              <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-accent-wash text-accent">
                <Icon name="check" className="size-8" />
              </div>
              <p>{doneMsg}</p>
              <p className="text-xs text-muted">プロトタイプのため、実際には投稿されません。</p>
              <Button onClick={close} className="w-full">
                閉じる
              </Button>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}

function MenuItem({ onClick, title, sub }: { onClick: () => void; title: string; sub: string }) {
  return (
    <button type="button" onClick={onClick} className="flex min-h-16 w-full items-center gap-3 rounded-xl border-2 border-line p-3 text-left hover:bg-wash">
      <span className="flex-1">
        <span className="block font-bold">{title}</span>
        <span className="block text-sm text-muted">{sub}</span>
      </span>
      <Icon name="chevron" className="size-5 text-muted" />
    </button>
  );
}
