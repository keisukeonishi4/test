import { notFound } from "next/navigation";
import { Screen } from "@/components/layout/Screen";
import { BackHeader } from "@/components/layout/Headers";
import { MockComplete } from "@/components/MockComplete";
import { challenges, getChallenge } from "@/lib/data";
import { yen } from "@/lib/format";

export const generateStaticParams = () => challenges.filter((c) => c.kit).map((c) => ({ id: c.id }));

// ぐるたね（ネット通販）での購入完了（モック）
export default async function KitCompletePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ch = getChallenge(id);
  if (!ch?.kit) notFound();
  return (
    <Screen header={<BackHeader title="購入完了" backHref={`/challenge/${ch.id}`} />} footer="none">
      <MockComplete
        title="ご購入ありがとうございます"
        primary={{ href: `/challenge/${ch.id}`, label: "チャレンジに戻る" }}
        secondary={{ href: "/mypage", label: "マイページで確認する" }}
      >
        ぐるたねで「{ch.kit.title}」（{yen(ch.kit.price)}）を購入しました（モック）。{ch.kit.points}pt が付与され、購入履歴に登録されます。届いたら、最初の記録を投稿しましょう。
      </MockComplete>
    </Screen>
  );
}
