import type { PartyJoinEvent } from "./parser.js";
import type { SavageSeriesClear } from "./lodestoneAchievements.js";

export type HighEndStatus = "ok" | "private_or_unavailable" | "error";

export type LodestoneLookupStatus = "ok" | "not_found" | "error" | "skipped";

export type JoinPartyEnriched = {
  event: PartyJoinEvent;
  lodestoneLookupStatus?: LodestoneLookupStatus;
  lodestoneSearchUrl?: string;
  lodestoneCharacterUrl?: string;
  highEndStatus?: HighEndStatus;
  ultimateClearsShort?: string[];
  savageClearsShort?: string[];
  savageClearsBySeries?: SavageSeriesClear[];
  chaoticClearsShort?: string[];
  fieldOpsClearsShort?: string[];
  dungeonClearsShort?: string[];
  battleGeneralClearsShort?: string[];
};

/**
 * 高難度（絶/零式）の達成状況を表示用文字列に整形します。
 */
function formatHighEndClears(
  enriched: JoinPartyEnriched,
  group: "ultimate" | "savage"
): string {
  if (!enriched.lodestoneCharacterUrl && !enriched.lodestoneSearchUrl) return "";

  const status = enriched.highEndStatus;
  if (status === "private_or_unavailable") return "非公開/取得不可";
  if (status === "error") return "取得エラー";

  const clears = group === "ultimate" ? (enriched.ultimateClearsShort ?? []) : (enriched.savageClearsShort ?? []);
  if (clears.length === 0) return "なし";
  return clears.join(" / ");
}

/**
 * 参加者の表示名を `Name @ World` 形式で返します。
 */
function formatActor(event: PartyJoinEvent): string {
  if (event.familyName && event.givenName && event.worldName) {
    return `${event.familyName} ${event.givenName} @ ${event.worldName}`;
  }
  return event.characterRaw;
}

/**
 * 1件の参加イベントを `ffxiv_ptfinder` 風のテキストブロックとして整形します。
 */
export function formatJoinPartyEventText(enriched: JoinPartyEnriched): string {
  const lines = [`参加者: ${formatActor(enriched.event)}`];

  // Lodestone 検索が無効（ENABLE_LODESTONE=false）な場合は参加者行のみ
  if (!enriched.lodestoneLookupStatus && !enriched.lodestoneCharacterUrl && !enriched.lodestoneSearchUrl) {
    return lines.join("\n");
  }

  // キャラクターページが特定できなかった場合は理由と検索URLを分かりやすく表示
  if (!enriched.lodestoneCharacterUrl) {
    const statusLabel =
      enriched.lodestoneLookupStatus === "error"
        ? "取得エラー"
        : enriched.lodestoneLookupStatus === "skipped"
          ? "未検索（キャラ名/ワールド判定不可）"
          : "見つかりませんでした（該当なし / 非公開）";
    lines.push(`ロードストーン: ${statusLabel}`);
    if (enriched.lodestoneSearchUrl) {
      lines.push(`検索URL: ${enriched.lodestoneSearchUrl}`);
    }
    return lines.join("\n");
  }

  lines.push(`ロードストーン: ${enriched.lodestoneCharacterUrl}`);
  lines.push(`絶クリア: ${formatHighEndClears(enriched, "ultimate")}`);

  const savageBySeries = enriched.savageClearsBySeries;
  if (enriched.highEndStatus === "ok" && savageBySeries && savageBySeries.length > 0) {
    lines.push("零式クリア:");
    for (const item of savageBySeries) {
      lines.push(`  ${item.series}: ${item.tiers.join(" / ")}`);
    }
  } else {
    lines.push(`零式クリア: ${formatHighEndClears(enriched, "savage")}`);
  }

  // 追加カテゴリ（滅/特殊フィールド/ダンジョン/バトル全般）は達成済みがある行のみ表示
  if (enriched.highEndStatus === "ok") {
    const extras: Array<[string, string[] | undefined]> = [
      ["滅レイド", enriched.chaoticClearsShort],
      ["特殊フィールド", enriched.fieldOpsClearsShort],
      ["ダンジョン", enriched.dungeonClearsShort],
      ["バトル全般", enriched.battleGeneralClearsShort]
    ];
    for (const [label, items] of extras) {
      if (items && items.length > 0) {
        lines.push(`${label}: ${items.join(" / ")}`);
      }
    }
  }

  return lines.join("\n");
}

/**
 * 複数参加イベントを空行区切りで整形します。
 */
export function formatJoinPartyEventsText(enriched: JoinPartyEnriched[]): string {
  return enriched.map((e) => formatJoinPartyEventText(e)).join("\n\n");
}
