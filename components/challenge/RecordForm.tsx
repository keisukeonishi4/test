"use client";
import { useState } from "react";
import { Chip } from "@/components/ui/Chip";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { StickyActionBar } from "@/components/layout/StickyActionBar";
import { CloseHeader } from "@/components/layout/Headers";
import { MockComplete } from "@/components/MockComplete";
import { useJoinedIds, useMock } from "@/lib/mock-store";
import { POINTS } from "@/lib/format";
import type { Challenge } from "@/lib/types";

const field = "w-full rounded-xl border-2 border-strong bg-paper px-4 placeholder:text-muted";

// チャレンジの記録を投稿（モック）。完成品より「途中経過」と「気づき・失敗」を書きやすくする
export function RecordForm({ challenge: ch }: { challenge: Challenge }) {
  const { update } = useMock();
  const [phase, setPhase] = useState<string | null>(null);
  const [day, setDay] = useState("");
  const [body, setBody] = useState("");
  const [tip, setTip] = useState("");
  const [record, setRecord] = useState("");
  const [photo, setPhoto] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const back = `/challenge/${ch.id}`;
  const joined = useJoinedIds().includes(ch.id);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: string[] = [];
    if (ch.phases.length && !phase) errs.push("今どの段階か選んでください");
    if (!body.trim()) errs.push("やったこと・様子を書いてください");
    if (ch.record && phase === "harvest" && !record) errs.push(`${ch.record.label}を入力してください`);
    setErrors(errs);
    if (errs.length) {
      window.scrollTo({ top: 0 });
      return;
    }
    const today = new Intl.DateTimeFormat("ja-JP", { dateStyle: "medium", timeZone: "Asia/Tokyo" }).format(new Date());
    update((s) => ({
      ...s,
      joined: s.joined.includes(ch.id) ? s.joined : [...s.joined, ch.id],
      earnedPoints: s.earnedPoints + POINTS.record,
      myRecords: [
        {
          id: `my-${Date.now()}`,
          challengeId: ch.id,
          phase,
          day: day ? Number(day) : null,
          body: body.trim(),
          tip: tip.trim(),
          record: record ? Number(record) : null,
          createdAt: today,
        },
        ...s.myRecords,
      ],
    }));
    setDone(true);
    window.scrollTo({ top: 0 });
  };

  const header = <CloseHeader title="記録を投稿" closeHref={back} />;

  if (done) {
    return (
      <>
        {header}
        <MockComplete
          title={`記録しました！ ${POINTS.record}pt 獲得`}
          primary={{ href: `${back}?tab=posts`, label: "みんなの記録と見比べる" }}
          secondary={{ href: "/mypage", label: "マイページで自分の記録を見る" }}
        >
          「{ch.title}」に記録を追加しました（モック）。途中経過や失敗の記録も、次に育てる人のヒントになります。
        </MockComplete>
      </>
    );
  }

  return (
    <>
      {header}
      <form id="record-form" onSubmit={submit} noValidate className="space-y-6 px-4 pt-4">
        <div className="rounded-2xl bg-accent-wash p-4">
          <p className="text-sm font-bold text-accent">{ch.title}</p>
          <p className="mt-1 font-bold">問い：{ch.question}</p>
          <p className="mt-2 text-sm">
            うまくいかなかった日も、そのまま記録しよう。投稿で <strong>{POINTS.record}pt</strong>
            {!joined && "。投稿するとチャレンジに参加したことになります"}
          </p>
        </div>

        {errors.length > 0 && (
          <div role="alert" className="rounded-xl border-2 border-ink bg-wash p-3 text-sm font-bold">
            <ul className="list-inside list-disc">
              {errors.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </div>
        )}

        {ch.phases.length > 0 && (
          <fieldset>
            <legend className="mb-2 font-bold">
              今どの段階？ <span className="text-sm font-normal text-muted">（必須）</span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {ch.phases.map((p) => (
                <Chip key={p.id} tone="select" selected={phase === p.id} onClick={() => setPhase(p.id)}>
                  {p.label}
                </Chip>
              ))}
            </div>
          </fieldset>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="rec-day" className="mb-2 block font-bold">
              始めてから何日目
            </label>
            <div className="flex items-center gap-2">
              <input
                id="rec-day"
                type="number"
                inputMode="numeric"
                min={1}
                value={day}
                onChange={(e) => setDay(e.target.value)}
                placeholder="例：12"
                className={`${field} min-h-12`}
              />
              <span className="shrink-0">日目</span>
            </div>
          </div>
          {ch.record && (
            <div>
              <label htmlFor="rec-value" className="mb-2 block font-bold">
                {ch.record.label} <span className="text-sm font-normal text-muted">（収穫したとき）</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="rec-value"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  value={record}
                  onChange={(e) => setRecord(e.target.value)}
                  placeholder="例：3"
                  aria-invalid={errors.some((e) => e.startsWith(ch.record!.label))}
                  className={`${field} min-h-12`}
                />
                <span className="shrink-0">{ch.record.unit}目</span>
              </div>
            </div>
          )}
        </div>

        <div>
          <label className="flex min-h-36 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-strong bg-wash p-4 text-center focus-within:outline-3 focus-within:outline-accent">
            <span className="flex items-center gap-1">
              <Icon name="plus" className="size-5" />
              今日の様子の写真を追加
            </span>
            <span className="text-xs text-muted">途中の写真でOK。選んだ写真は送信されません（モック）</span>
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => setPhoto(e.target.files?.[0]?.name ?? "")}
            />
          </label>
          {photo && (
            <p className="mt-2 text-sm text-muted" aria-live="polite">
              選択中：{photo}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="rec-body" className="mb-2 block font-bold">
            やったこと・様子 <span className="text-sm font-normal text-muted">（必須）</span>
          </label>
          <textarea
            id="rec-body"
            rows={4}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="例：切ったところから2cm伸びた"
            aria-invalid={errors.some((e) => e.startsWith("やったこと"))}
            className={`${field} py-3`}
          />
        </div>

        <div>
          <label htmlFor="rec-tip" className="mb-2 block font-bold">
            気づき・失敗
          </label>
          <textarea
            id="rec-tip"
            rows={3}
            value={tip}
            onChange={(e) => setTip(e.target.value)}
            placeholder="例：日当たりの悪い場所に置いたら伸びが止まった"
            className={`${field} py-3`}
          />
          <p className="mt-1 text-sm text-muted">ここに書いたことが、チャレンジの「わかったこと」のもとになります。</p>
        </div>
      </form>

      <StickyActionBar>
        <Button type="submit" form="record-form" size="lg" className="flex-1">
          記録して {POINTS.record}pt もらう
        </Button>
      </StickyActionBar>
    </>
  );
}
