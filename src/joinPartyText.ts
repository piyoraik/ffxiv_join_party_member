import type { PartyJoinEvent } from "./parser.js";

export type HighEndStatus = "ok" | "private_or_unavailable" | "error";

export type JoinPartyEnriched = {
  event: PartyJoinEvent;
  lodestoneSearchUrl?: string;
  lodestoneCharacterUrl?: string;
  highEndStatus?: HighEndStatus;
  ultimateClearsShort?: string[];
  savageClearsShort?: string[];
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
  const url = enriched.lodestoneCharacterUrl ?? enriched.lodestoneSearchUrl ?? "";
  const lines = [
    `参加者: ${formatActor(enriched.event)}`,
    `ロードストーン: ${url}`,
    `絶クリア: ${formatHighEndClears(enriched, "ultimate")}`,
    `零式クリア: ${formatHighEndClears(enriched, "savage")}`
  ];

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
