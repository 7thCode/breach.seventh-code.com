// cases.json から RSS 2.0 フィード (feed.xml) を生成する
// 使い方: node scripts/make-feed.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(readFileSync(join(root, "data/cases.json"), "utf8"));
const SITE = "https://breach.seventh-code.com/";

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// 公表日を JST 9:00 として RFC822 形式へ
const rfc822 = (date) => new Date(`${date}T09:00:00+09:00`).toUTCString();

const items = [...data.cases]
  .sort((a, b) => b.id - a.id)
  .slice(0, 50)
  .map((c) => {
    const desc = [
      `規模: ${c.scale}`,
      `入口・手口: ${c.entry}`,
      `カテゴリ: ${c.category}（具体性: ${c.specificity}）`,
      c.cve ? `CVE: ${c.cve}${c.cvss != null ? ` / CVSS ${c.cvss}` : ""}` : null,
    ]
      .filter(Boolean)
      .join("\n");
    return `    <item>
      <title>${esc(c.name)}</title>
      <link>${SITE}#case-${c.id}</link>
      <guid isPermaLink="false">breach-case-${c.id}</guid>
      <pubDate>${rfc822(c.date)}</pubDate>
      <category>${esc(c.category)}</category>
      <description>${esc(desc)}</description>
    </item>`;
  })
  .join("\n");

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>セキュリティ侵害事例チェッカー 新着事例</title>
    <link>${SITE}</link>
    <atom:link href="${SITE}feed.xml" rel="self" type="application/rss+xml"/>
    <description>影響の大きいセキュリティ侵害事例を、入口の手法・CVE・CVSS・KEV掲載状態とともに記録するチェッカーの新着フィード。手口が公表されていないものは不明のまま書く。</description>
    <language>ja</language>
    <lastBuildDate>${rfc822(data.generated)}</lastBuildDate>
${items}
  </channel>
</rss>
`;

writeFileSync(join(root, "feed.xml"), xml);
console.log(`feed.xml: ${Math.min(50, data.cases.length)} items, generated=${data.generated}`);
