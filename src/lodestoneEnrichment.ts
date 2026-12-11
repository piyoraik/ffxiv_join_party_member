import {
  buildLodestoneSearchUrl,
  fetchAchievementDetailsByCategory,
  fetchTopCharacterResult,
  type AchievementEntry
} from "@piyoraik/ffxiv-lodestone-character-lookup";
import type { PartyJoinEvent } from "./parser.js";
import type { JoinPartyEnriched } from "./joinPartyText.js";
import { fetchCharacterIdentity } from "./lodestone.js";
import { groupAllClearsFromCategoryEntries, type AllClearGroups } from "./lodestoneAchievements.js";

type VerifiedCharacter = {
  searchUrl: string;
  characterUrl: string;
};

function buildExpectedIdentity(event: PartyJoinEvent): { name: string; world: string } | undefined {
  if (!event.familyName || !event.givenName || !event.worldName) return undefined;
  return { name: `${event.familyName} ${event.givenName}`.trim(), world: event.worldName.trim() };
}

function isSameIdentity(
  actual: { name: string; world: string },
  expected: { name: string; world: string }
): boolean {
  return actual.name.trim() === expected.name && actual.world.trim().toLowerCase() === expected.world.toLowerCase();
}

/**
 * Lodestone 検索結果の先頭キャラURLが「参加者本人」かどうかをキャラページHTMLから確認します。
 *
 * 同姓同名が存在するため、ワールドまで一致した場合のみ採用します。
 * 一致しない（または確認できない）場合は `undefined` を返します。
 */
async function fetchVerifiedTopCharacter(params: {
  expectedName: string;
  expectedWorld: string;
}): Promise<VerifiedCharacter | undefined> {
  const searchUrl = buildLodestoneSearchUrl({ name: params.expectedName, world: params.expectedWorld });

  const searchResult = await fetchTopCharacterResult(searchUrl);
  if (searchResult.status !== "ok" || !searchResult.characterUrl) return undefined;
  const characterUrl = searchResult.characterUrl;

  const identity = await fetchCharacterIdentity(characterUrl);
  if (!identity) return undefined;

  const matched = isSameIdentity(identity, { name: params.expectedName, world: params.expectedWorld });
  if (!matched) return undefined;

  return { searchUrl, characterUrl };
}

async function fetchOptionalCategoryEntries(
  characterUrl: string,
  category: string
): Promise<AchievementEntry[]> {
  try {
    const result = await fetchAchievementDetailsByCategory(characterUrl, category, {
      includeRequirements: false
    });
    if (result.status !== "ok") return [];
    return result.achievements[category] ?? [];
  } catch {
    return [];
  }
}

/**
 * Lodestone アチーブメント一覧から全カテゴリ（絶/零式/滅/特殊フィールド/ダンジョン/バトル全般）の達成状況を抽出します。
 *
 * - まず `raids` を取得し、非公開/エラーなら残りカテゴリを叩かずに早期リターンします
 * - 公開されている場合のみ残り 3 カテゴリを並列取得してレイテンシを抑えます
 */
async function fetchHighEndClears(characterUrl: string): Promise<
  AllClearGroups & {
    status: "ok" | "private_or_unavailable" | "error";
  }
> {
  const empty: AllClearGroups = {
    ultimate: [],
    savage: [],
    chaotic: [],
    fieldOps: [],
    dungeons: [],
    battleGeneral: []
  };

  const raidsResult = await fetchAchievementDetailsByCategory(characterUrl, "raids", {
    includeRequirements: false
  });
  if (raidsResult.status !== "ok") {
    return {
      status: raidsResult.status === "private" ? "private_or_unavailable" : "error",
      ...empty
    };
  }

  const [fieldOps, dungeons, battleGeneral] = await Promise.all([
    fetchOptionalCategoryEntries(characterUrl, "field_ops"),
    fetchOptionalCategoryEntries(characterUrl, "dungeons"),
    fetchOptionalCategoryEntries(characterUrl, "battle_general")
  ]);

  const grouped = groupAllClearsFromCategoryEntries({
    raids: raidsResult.achievements.raids ?? [],
    fieldOps,
    dungeons,
    battleGeneral
  });

  return { status: "ok", ...grouped };
}

/**
 * パーティ参加イベントを Lodestone 情報（URL/絶/零式/その他高難度）で拡張します。
 *
 * - 同姓同名対策として「キャラページの名前/ワールド」が一致した場合のみ出力対象にします
 * - Lodestone 側の取得に失敗しても通知処理自体は継続します
 */
export async function enrichJoinPartyEventWithLodestone(event: PartyJoinEvent): Promise<JoinPartyEnriched> {
  const expected = buildExpectedIdentity(event);
  if (!expected) return { event };

  try {
    const verified = await fetchVerifiedTopCharacter({
      expectedName: expected.name,
      expectedWorld: expected.world
    });
    if (!verified) return { event };

    try {
      const clears = await fetchHighEndClears(verified.characterUrl);
      return {
        event,
        lodestoneSearchUrl: verified.searchUrl,
        lodestoneCharacterUrl: verified.characterUrl,
        highEndStatus: clears.status,
        ultimateClearsShort: clears.ultimate,
        savageClearsShort: clears.savage,
        chaoticClearsShort: clears.chaotic,
        fieldOpsClearsShort: clears.fieldOps,
        dungeonClearsShort: clears.dungeons,
        battleGeneralClearsShort: clears.battleGeneral
      };
    } catch {
      return {
        event,
        lodestoneSearchUrl: verified.searchUrl,
        lodestoneCharacterUrl: verified.characterUrl,
        highEndStatus: "error"
      };
    }
  } catch {
    return { event };
  }
}

