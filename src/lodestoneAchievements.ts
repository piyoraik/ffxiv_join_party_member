import type { AchievementEntry } from "@piyoraik/ffxiv-lodestone-character-lookup";

export const HIGH_END_ACHIEVEMENTS = [
  { name: "絶バハムートを狩りし者", short: "絶バハ", group: "ultimate" },
  { name: "絶アルテマウェポンを破壊せし者", short: "絶テマ", group: "ultimate" },
  { name: "絶アレキサンダーを破壊せし者", short: "絶アレキ", group: "ultimate" },
  { name: "絶竜詩戦争を平定せし者", short: "絶竜詩", group: "ultimate" },
  { name: "絶オメガ検証戦を完遂せし者", short: "絶オメガ", group: "ultimate" },
  { name: "絶もうひとつの未来を見届けし者", short: "絶エデン", group: "ultimate" },
  { name: "絶妖星乱舞を踊破せし者", short: "絶妖星", group: "ultimate" },
  { name: "万魔殿の辺獄を完全制覇せし者：ランク1", short: "【パンデモ】辺獄", group: "savage" },
  { name: "万魔殿の煉獄を完全制覇せし者：ランク1", short: "【パンデモ】煉獄", group: "savage" },
  { name: "万魔殿の天獄を完全制覇せし者：ランク1", short: "【パンデモ】天獄", group: "savage" },
  { name: "アルカディアのライトヘビー級を完全制覇せし者：ランク1", short: "【アルカディア】ライトヘビー", group: "savage" },
  { name: "アルカディアのクルーザー級を完全制覇せし者：ランク1", short: "【アルカディア】クルーザー", group: "savage" },
  { name: "アルカディアのヘビー級を完全制覇せし者：ランク1", short: "【アルカディア】ヘビー", group: "savage" },
  { name: "暗闇の雲を晴らしし者", short: "滅暗闇の雲", group: "chaotic" }
] as const;

export const SAVAGE_SERIES = [
  {
    label: "パンデモ",
    tiers: [
      { name: "万魔殿の辺獄を完全制覇せし者：ランク1", short: "辺獄" },
      { name: "万魔殿の煉獄を完全制覇せし者：ランク1", short: "煉獄" },
      { name: "万魔殿の天獄を完全制覇せし者：ランク1", short: "天獄" }
    ]
  },
  {
    label: "アルカディア",
    tiers: [
      { name: "アルカディアのライトヘビー級を完全制覇せし者：ランク1", short: "ライトヘビー" },
      { name: "アルカディアのクルーザー級を完全制覇せし者：ランク1", short: "クルーザー" },
      { name: "アルカディアのヘビー級を完全制覇せし者：ランク1", short: "ヘビー" }
    ]
  }
] as const;

export type SavageSeriesClear = {
  series: string;
  tiers: string[];
};

export const FIELD_OPS_ACHIEVEMENTS = [
  { name: "バルデシオンアーセナルの覇者：ランク1", short: "BA" },
  { name: "ボズヤの彗星", short: "ボズヤ彗星" },
  { name: "グンヒルド・ディルーブラムを完全制覇せし者：ランク1", short: "グンヒルド零式" },
  { name: "グンヒルドの剣", short: "グンヒルドの剣" },
  { name: "力の塔を制覇せし者：ランク1", short: "力の塔" },
  { name: "魔の塔を完全制覇せし者：ランク1", short: "極魔の塔" },
  { name: "サポートジョブキング", short: "サポジョブ全M" }
] as const;

export const DUNGEON_ACHIEVEMENTS = [
  { name: "異聞奇譚の勇傑", short: "Epic Hero" },
  { name: "異聞シラディハ水道を完全制覇せし者", short: "異聞シラディハ零式" },
  { name: "異聞六根山を完全制覇せし者", short: "異聞六根山零式" },
  { name: "異聞アロアロ島を完全制覇せし者", short: "異聞アロアロ零式" },
  { name: "異聞商客物語を制覇せし者", short: "異聞商客物語" },
  { name: "死せる巡礼路の果てへ", short: "詩想エミネント(最大)" }
] as const;

export const BATTLE_GENERAL_ACHIEVEMENTS = [
  { name: "豪傑の青魔道士", short: "青魔豪傑(バハ/アレキ)" },
  { name: "大迷宮を極めし青魔道士", short: "青魔バハ" },
  { name: "機工城を極めし青魔道士", short: "青魔アレキ" },
  { name: "次元の狭間を極めし青魔道士", short: "青魔オメガ" },
  { name: "希望の園を極めし青魔道士", short: "青魔エデン" },
  { name: "闘獣練マスター", short: "闘獣練マスター" },
  { name: "闘獣練グランドマスター", short: "闘獣練GM" }
] as const;

export type HighEndAchievementName = (typeof HIGH_END_ACHIEVEMENTS)[number]["name"];
export type HighEndAchievementGroup = (typeof HIGH_END_ACHIEVEMENTS)[number]["group"];

/**
 * アチーブ正式名 → 表示用略称 のルックアップを返します。
 */
export function getHighEndAchievementShortMap(): Map<HighEndAchievementName, string> {
  return new Map(HIGH_END_ACHIEVEMENTS.map((a) => [a.name, a.short]));
}

/**
 * アチーブ正式名 → 種別（絶/零式/滅） のルックアップを返します。
 */
export function getHighEndAchievementGroupMap(): Map<HighEndAchievementName, HighEndAchievementGroup> {
  return new Map(HIGH_END_ACHIEVEMENTS.map((a) => [a.name, a.group]));
}

export type HighEndClearGroups = {
  ultimate: string[];
  savage: string[];
  savageBySeries: SavageSeriesClear[];
  chaotic: string[];
};

export type AllClearGroups = HighEndClearGroups & {
  fieldOps: string[];
  dungeons: string[];
  battleGeneral: string[];
};

function toClearedNameSet(entries: AchievementEntry[]): Set<string> {
  const cleared = new Set<string>();
  for (const entry of entries) {
    if (entry.date) cleared.add(entry.name);
  }
  return cleared;
}

/**
 * 定義順を保ちながら、達成済みアチーブメントの略称配列を生成します。
 * 上位コンプ系アチーブ達成時に冗長な下位アチーブを省略するルールにも対応します。
 */
function pickOrderedShorts(
  definitions: readonly { readonly name: string; readonly short: string }[],
  clearedNames: Set<string>,
  omitIfPresent?: Array<{ whenPresent: string; omit: string[] }>
): string[] {
  const omitted = new Set<string>();
  if (omitIfPresent) {
    for (const rule of omitIfPresent) {
      if (clearedNames.has(rule.whenPresent)) {
        for (const name of rule.omit) omitted.add(name);
      }
    }
  }

  const shorts: string[] = [];
  for (const def of definitions) {
    if (!clearedNames.has(def.name) || omitted.has(def.name)) continue;
    shorts.push(def.short);
  }
  return shorts;
}

/**
 * ライブラリのレイドアチーブメント結果から、絶/零式/滅のクリア略称を定義順で抽出します。
 */
export function groupHighEndClearsFromEntries(entries: AchievementEntry[]): HighEndClearGroups {
  const cleared = toClearedNameSet(entries);

  const ultimate: string[] = [];
  const savage: string[] = [];
  const chaotic: string[] = [];

  for (const def of HIGH_END_ACHIEVEMENTS) {
    if (!cleared.has(def.name)) continue;
    if (def.group === "ultimate") ultimate.push(def.short);
    else if (def.group === "savage") savage.push(def.short);
    else if (def.group === "chaotic") chaotic.push(def.short);
  }

  const savageBySeries: SavageSeriesClear[] = [];
  for (const series of SAVAGE_SERIES) {
    const tiers = series.tiers.filter((t) => cleared.has(t.name)).map((t) => t.short);
    if (tiers.length > 0) {
      savageBySeries.push({ series: series.label, tiers });
    }
  }

  return { ultimate, savage, savageBySeries, chaotic };
}

/**
 * ライブラリの全カテゴリ結果から、Discord 表示用の各グループ略称を抽出します。
 */
export function groupAllClearsFromCategoryEntries(params: {
  raids: AchievementEntry[];
  fieldOps?: AchievementEntry[];
  dungeons?: AchievementEntry[];
  battleGeneral?: AchievementEntry[];
}): AllClearGroups {
  const raids = groupHighEndClearsFromEntries(params.raids);

  const fieldOps = pickOrderedShorts(
    FIELD_OPS_ACHIEVEMENTS,
    toClearedNameSet(params.fieldOps ?? [])
  );

  const dungeons = pickOrderedShorts(
    DUNGEON_ACHIEVEMENTS,
    toClearedNameSet(params.dungeons ?? []),
    [
      {
        whenPresent: "異聞奇譚の勇傑",
        omit: [
          "異聞シラディハ水道を完全制覇せし者",
          "異聞六根山を完全制覇せし者",
          "異聞アロアロ島を完全制覇せし者"
        ]
      }
    ]
  );

  const battleGeneral = pickOrderedShorts(
    BATTLE_GENERAL_ACHIEVEMENTS,
    toClearedNameSet(params.battleGeneral ?? []),
    [
      {
        whenPresent: "豪傑の青魔道士",
        omit: ["大迷宮を極めし青魔道士", "機工城を極めし青魔道士"]
      }
    ]
  );

  return {
    ...raids,
    fieldOps,
    dungeons,
    battleGeneral
  };
}
