import type { Metadata } from "next";
import { Suspense } from "react";
import { Screen } from "@/components/layout/Screen";
import { TabHeader } from "@/components/layout/Headers";
import { ChallengeList } from "@/components/challenge/ChallengeList";
import { challenges } from "@/lib/data";

export const metadata: Metadata = { title: "チャレンジ" };

export default function ChallengePage() {
  return (
    <Screen header={<TabHeader title="チャレンジ" />}>
      <Suspense>
        <ChallengeList challenges={challenges} />
      </Suspense>
    </Screen>
  );
}
