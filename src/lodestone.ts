import * as cheerio from "cheerio";
import { fetchText } from "./http.js";

const LODESTONE_HEADERS: Record<string, string> = {
  Accept: "text/html,application/xhtml+xml",
  "Accept-Language": "ja,en;q=0.8",
  "User-Agent": "ffxiv_join_party_member/1.0 (+https://jp.finalfantasyxiv.com)"
};

export type LodestoneCharacterIdentity = {
  name: string;
  world: string;
};

/**
 * キャラクターページHTMLから「キャラクター名/ワールド名」を抽出します。
 *
 * `character.html` の例では以下から取れます:
 * - 名前: `p.frame__chara__name` / `span[itemprop="name"]`
 * - ワールド: `p.frame__chara__world`（例: `Unicorn [Meteor]` → `Unicorn`）
 */
export function parseCharacterIdentityFromCharacterHtml(html: string): LodestoneCharacterIdentity | undefined {
  const $ = cheerio.load(html);

  const name =
    $("p.frame__chara__name").first().text().trim() ||
    $("span[itemprop='name']").first().text().trim();

  // Example: "Unicorn [Meteor]" => "Unicorn"
  const worldRaw = $("p.frame__chara__world").first().text().trim();
  const world = worldRaw ? worldRaw.split("[")[0]?.trim() ?? "" : "";

  if (name && world) return { name, world };

  // フォールバック: <title>Piyo Lambda | FINAL FANTASY XIV, The Lodestone</title>
  const title = $("title").first().text().trim();
  const titleName = title.split("|")[0]?.trim() ?? "";
  if (titleName && world) return { name: titleName, world };

  return undefined;
}

/**
 * Lodestone のキャラクターページを取得し、identity（名前/ワールド）を返します。
 */
export async function fetchCharacterIdentity(characterUrl: string): Promise<LodestoneCharacterIdentity | undefined> {
  const html = await fetchText(characterUrl, { timeoutMs: 30_000, headers: LODESTONE_HEADERS });
  return parseCharacterIdentityFromCharacterHtml(html);
}
