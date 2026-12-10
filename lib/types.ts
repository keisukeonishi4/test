// /data/*.json の型。数値はすべてダミー（画面ではプレースホルダー表示が基本。CLAUDE.md 参照）

export type Season = "spring" | "summer" | "autumn" | "winter";

// イラストの描き分け（実在品種ではなく、形と色の組み合わせ）
export type VegShape = "turnip" | "daikon" | "eggplant" | "squash" | "carrot" | "chili" | "greens" | "cucumber" | "negi";
export type VegColor = "red" | "white" | "purple" | "orange" | "green" | "yellow";

export type Vegetable = {
  id: string;
  name: string; // "[野菜名A]"
  furigana: string; // "[ふりがな]"
  region: string; // "[地域A]"
  area: "east" | "west"; // 絞り込み用のダミー区分
  seasons: Season[]; // 旬（絞り込み用）
  sowMonths: [number, number]; // 種まき（ダミー）
  daysToHarvest: number; // 収穫まで（ダミー）
  rarity: 1 | 2 | 3; // 絶滅危惧度（ダミー）
  difficulty: "easy" | "normal";
  planterOk: boolean;
  character: string[]; // この野菜の個性（3項目）
  growersCount: number; // 育てる人（ダミー）
  seed: {
    seedsPerPack: number; // ダミー
    storePrice: number; // 店頭価格（ダミー。必ず ecPrice より安い）
    ecPrice: number; // EC価格（ダミー）
    ecPoints: number; // ダミー
  };
  storeIds: string[];
  featuredToday: boolean; // 今日出会える伝統野菜
  art: { shape: VegShape; color: VegColor };
  recipeCount: number; // ダミー
};

export type Store = {
  id: string;
  name: string; // "[店舗名A]"
  address: string; // "[住所]"
  distanceKm: number; // 並び替え用ダミー
  mapPos: { x: number; y: number }; // 仮地図上の位置（%）
  hours: string;
  coupon: string | null; // 来店クーポンの内容
};

export type Post =
  | {
      id: string;
      type: "diary";
      vegetableId: string | null;
      challengeId?: string;
      phase?: string; // Challenge.phases の id
      tip?: string; // 気づき・失敗
      record?: number; // kind=record のときの記録値
      author: string;
      authorLevel: number;
      day: number;
      body: string;
      photoLabel: string;
      likes: number;
      comments: number;
      createdAt: string;
    }
  | {
      id: string;
      type: "question";
      vegetableId: string | null;
      challengeId?: string;
      author: string;
      title: string;
      body: string;
      createdAt: string;
      answers: { author: string; badge: "grower" | "producer" | null; body: string }[];
    }
  | {
      id: string;
      type: "wiki";
      vegetableId: string;
      title: string;
      region: string;
      editors: number;
      updatedAt: string;
      sections: { heading: string; body: string }[];
    };

export type Recipe = {
  id: string;
  vegetableIds: string[];
  title: string;
  author: string;
  byChef: boolean;
  ingredients: string[];
  steps: string[];
  usedOwnHarvest: boolean;
  challengeId?: string;
  likes?: number; // ダミー
};

// チャレンジ：運営がテーマ（問い）を出し、参加者が過程を投稿する
export type ChallengeKind = "grow" | "record" | "recipe"; // 育ててみる / 数で記録 / レシピを考える
export type ChallengeStatus = "open" | "upcoming" | "ended";

export type Challenge = {
  id: string;
  kind: ChallengeKind;
  status: ChallengeStatus;
  title: string;
  question: string; // 問い
  lead: string; // ひとこと説明
  vegetableId: string | null; // 図鑑の野菜（ない場合は art で描く）
  art: { shape: VegShape; color: VegColor };
  period: { start: string; end: string }; // ダミー
  daysLeft: number; // ダミー（open: 終了まで / upcoming: 開始まで）
  participants: number; // ダミー
  postsCount: number; // 記録・レシピの件数（ダミー）
  beginnerOk: boolean;
  planterOk: boolean;
  rules: string[];
  phases: { id: string; label: string }[]; // 記録の区切り（タイムラインの見出し）
  kit: {
    title: string;
    includes: string[];
    price: number; // ぐるたね価格（ダミー）
    points: number; // ダミー
  } | null;
  record?: { unit: string; label: string; buckets: { label: string; count: number }[] }; // kind=record
  findings?: { heading: string; body: string; sources: number }[]; // わかったこと（投稿から作るまとめ）
};

export type Live = {
  id: string;
  isLive: boolean;
  challengeId: string; // このライブで取り上げるチャレンジ
  title: string;
  homeTitle: string;
  host: string; // "[生産者名]"
  hostRole: string;
  vegetableId: string;
  viewers: number;
  poll: {
    question: string;
    options: { id: string; label: string; votes: number }[]; // 2択（ダミー集計）
  };
  products: {
    id: string;
    kind: "seed" | "kit";
    title: string;
    note: string;
    price: number; // ダミー
    href: string;
  }[];
  comments: { author: string; body: string }[];
};

export type User = {
  nickname: string;
  level: number;
  points: number;
  grownCount: number;
  challenges: { challengeId: string; day: number; records: number; nextTask: string; nextDate: string }[]; // 参加中（ダミー）
  completed: string[]; // 達成したチャレンジ
  collection: { vegetableId: string; collected: boolean }[];
  history: { id: string; label: string; date: string; points: number | null }[];
};
