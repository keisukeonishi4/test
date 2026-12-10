import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Screen } from "@/components/layout/Screen";
import { RecordForm } from "@/components/challenge/RecordForm";
import { challenges, getChallenge } from "@/lib/data";

export const generateStaticParams = () =>
  challenges.filter((c) => c.status === "open" && c.kind !== "recipe").map((c) => ({ id: c.id }));

export const metadata: Metadata = { title: "記録を投稿" };

export default async function RecordPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ch = getChallenge(id);
  if (!ch || ch.kind === "recipe") notFound();
  return (
    <Screen footer="action">
      <RecordForm challenge={ch} />
    </Screen>
  );
}
