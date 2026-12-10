// /data の JSON はここからだけ読む
import vegetablesJson from "@/data/vegetables.json";
import storesJson from "@/data/stores.json";
import postsJson from "@/data/posts.json";
import recipesJson from "@/data/recipes.json";
import challengesJson from "@/data/challenges.json";
import liveJson from "@/data/live.json";
import userJson from "@/data/user.json";
import type {
  Challenge, Live, Post, Recipe, Store, User, Vegetable,
} from "./types";

export const vegetables = vegetablesJson as Vegetable[];
export const stores = storesJson as Store[];
export const posts = postsJson as Post[];
export const recipes = recipesJson as Recipe[];
export const challenges = challengesJson as Challenge[];
export const live = liveJson as Live;
export const user = userJson as User;

export const getVegetable = (id: string) => vegetables.find((v) => v.id === id);
export const getStoresFor = (veg: Vegetable) =>
  stores.filter((s) => veg.storeIds.includes(s.id)).sort((a, b) => a.distanceKm - b.distanceKm);
export const getRecipesFor = (vegId: string) => recipes.filter((r) => r.vegetableIds.includes(vegId));
export const getChallenge = (id: string) => challenges.find((c) => c.id === id);
export const getChallengesFor = (vegId: string) => challenges.filter((c) => c.vegetableId === vegId);
export const getChallengePosts = (id: string) => posts.filter((p) => p.type !== "wiki" && p.challengeId === id);
export const getChallengeRecipes = (id: string) => recipes.filter((r) => r.challengeId === id);
