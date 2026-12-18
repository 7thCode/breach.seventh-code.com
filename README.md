# 侵害を入口で引く（breach.seventh-code.com）

セキュリティ侵害の事例を、漏えい件数ではなく入口の手法で並べた記録サイト。
CVE番号があるものはCVSSとKEV（CISA Known Exploited Vulnerabilities、実際に悪用が
確認された脆弱性のリスト）掲載状態まで引ける。

手口が公表されていない事例と、CVEが付いていない事例は、空白のまま見せる。
その空白自体が公表の質の証拠になる、というのがこのサイトの芯。

## 構成

ビルド不要の静的サイト。GitHub Pagesにそのまま置ける。

- `index.html` — 画面（手法カテゴリ・CVE有無・KEV掲載・手口不明での絞り込みと検索）
- `data/cases.json` — 事例データ
- `data/kev.json` — KEV照合結果（スクリプトが生成）
- `scripts/update-kev.mjs` — CISA KEV JSONフィードを取得し、事例のCVEと照合する（Node、依存なし）
- `.github/workflows/update-kev.yml` — 毎日KEV照合を実行し、変更があればコミットする
- `CNAME` — `breach.seventh-code.com`

## データの出所と線引き

- 事例は公表ベース。毎朝のセキュリティ侵害チェック記録（2026-12-01〜12-18）から起こした。
- 手口が公表文にないものは「不明」と書く。推測で埋めない。
- 手法カテゴリ（委託先経由／開発インフラ・CI／認証情報の窃取・流用／既知脆弱性の悪用／
  認証制御の不備／供給網／ランサムウェア／運用・設定不備／不明）と、
  手口の具体性（具体／一部／不明）は編集判断。
- CVEは公表・報道で番号が確認できたものだけを載せる。CVSSは確認できたものだけを入れ、
  分からないものは空欄のままにする。捏造しない。
- KEV掲載状態はCISA公式カタログ
  （https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json）
  との照合結果。照合日時とカタログ件数を `data/kev.json` に記録する。
- 自社システムや委託先の個別実装が入口の場合、そもそもCVEは付かない。
  製品の脆弱性でも、会社が番号を出さなければ引けない。その空白を見せるのが目的の一つ。

## 更新方法

事例を追加・修正するときは `data/cases.json` を編集する。各事例の項目:

```json
{
  "id": 79,
  "date": "2026-12-19",
  "name": "事例名",
  "scale": "規模（件数など、公表ベース）",
  "entry": "入口・手口（分かる範囲。分からなければ未公表と書く）",
  "category": "手法カテゴリ",
  "specificity": "具体 | 一部 | 不明",
  "cve": "CVE-YYYY-NNNNN または null",
  "cvss": 9.8
}
```

`cvss` が分からない場合は `null`。

KEV照合は手元でも実行できる:

```bash
node scripts/update-kev.mjs
```

GitHub上では `.github/workflows/update-kev.yml` が毎日 00:30 UTC（09:30 JST）に
同じスクリプトを実行し、`data/kev.json` に変更があればコミットする。

## ローカル確認

```bash
python3 -m http.server 8000
# http://localhost:8000/ を開く
```

`fetch` でJSONを読むため、`file://` で直接開くと表示できない。
