import type { Metadata } from "next";
import { Suspense } from "react";
import { Screen } from "@/components/layout/Screen";
import { TabHeader } from "@/components/layout/Headers";
import { CommunityView } from "@/components/community/CommunityView";
import { PostButton } from "@/components/community/PostButton";
import { challenges, posts, recipes, vegetables } from "@/lib/data";

export const metadata: Metadata = { title: "みんなの記録" };

export default function CommunityPage() {
  return (
    <Screen bg="wash" header={<TabHeader title="みんなの記録" actions={<PostButton challenges={challenges} />} />}>
      <Suspense>
        <CommunityView posts={posts} recipes={recipes} vegetables={vegetables} challenges={challenges} />
      </Suspense>
    </Screen>
  );
}
