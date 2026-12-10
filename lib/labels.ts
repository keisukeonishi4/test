import type { Season } from "./types";

export const seasonLabel: Record<Season, string> = {
  spring: "春",
  summer: "夏",
  autumn: "秋",
  winter: "冬",
};

export const difficultyLabel = { easy: "やさしい", normal: "ふつう" } as const;

export const challengeKindLabel = { grow: "育てて記録", record: "数を記録", recipe: "レシピを考える" } as const;
