import type { Metadata } from "next";
import { Suspense } from "react";
import { Screen } from "@/components/layout/Screen";
import { RecipeForm } from "@/components/recipe/RecipeForm";
import { challenges, vegetables } from "@/lib/data";

export const metadata: Metadata = { title: "レシピを投稿" };

export default function RecipeNewPage() {
  return (
    <Screen footer="action">
      <Suspense>
        <RecipeForm vegetables={vegetables} challenges={challenges} />
      </Suspense>
    </Screen>
  );
}
