// CISA KEVカタログを取得し、data/cases.json のCVEがKEVに載っているか照合して
// data/kev.json に書く。Node標準機能のみ、依存なし。
// 使い方: node scripts/update-kev.mjs
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const KEV_URL =
  "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json";
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

const cases = JSON.parse(
  await readFile(path.join(root, "data", "cases.json"), "utf8"),
).cases;
const cves = [...new Set(cases.map((c) => c.cve).filter(Boolean))];

const res = await fetch(KEV_URL);
if (!res.ok) {
  console.error(`KEVフィード取得失敗: HTTP ${res.status}`);
  process.exit(1);
}
const catalog = await res.json();
const byCve = new Map(
  (catalog.vulnerabilities ?? []).map((v) => [v.cveID, v]),
);

const results = {};
for (const cve of cves) {
  const v = byCve.get(cve);
  results[cve] = v
    ? {
        listed: true,
        dateAdded: v.dateAdded ?? null,
        dueDate: v.dueDate ?? null,
        vendorProject: v.vendorProject ?? null,
        product: v.product ?? null,
        vulnerabilityName: v.vulnerabilityName ?? null,
        requiredAction: v.requiredAction ?? null,
        knownRansomwareCampaignUse: v.knownRansomwareCampaignUse ?? null,
      }
    : { listed: false };
}

const out = {
  checkedAt: new Date().toISOString(),
  catalogVersion: catalog.catalogVersion ?? null,
  catalogCount: catalog.count ?? (catalog.vulnerabilities ?? []).length,
  source: KEV_URL,
  results,
};
await writeFile(
  path.join(root, "data", "kev.json"),
  JSON.stringify(out, null, 2) + "\n",
);
const listed = Object.values(results).filter((r) => r.listed).length;
console.log(
  `KEV照合完了: CVE ${cves.length}件中 ${listed}件がKEV掲載（カタログ ${out.catalogCount}件、version ${out.catalogVersion}）`,
);
