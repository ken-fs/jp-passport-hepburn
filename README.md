# jp-passport-hepburn

Zero-dependency TypeScript/JavaScript library for converting Japanese hiragana and katakana into **Ministry of Foreign Affairs (外務省) Passport Hepburn romaji** and **Kunrei-shiki (訓令式)**, with support for non-Hepburn `OH` long vowels and Excel/Sheets batch TSV output.

**オンラインで試す（ブラウザ完結・登録不要・一括変換）**: https://kantankeisan.com/romaji/

## Features / 特徴

- **Zero dependencies** — pure TypeScript/ESM, works in Node.js (18+) and browsers.
- **外務省パスポート・ヘボン式準拠**:
  - 長音省略：`さとう → SATO`、`おおの → ONO`、`ゆうこ → YUKO`（`えい` / `いい` はそのまま `KEIKO` / `NIIGATA`）
  - 非ヘボン式 **OH 表記**オプション（お段の `おう` / `おお` のみ）：`さとう → SATOH`、`おおの → OHNO`、`ゆうこ → YUKO`
  - `B・M・P` の前の「ん」は `M`：`かんばやし → KAMBAYASHI`、`ほんま → HOMMA`、`しんぺい → SHIMPEI`
  - `づ → ZU`、`ぢ → JI`：`ちづこ → CHIZUKO`、`ちぢわ → CHIJIWA`
  - 促音 `っ` は次の子音を重ね、`CH` の前のみ `T`：`はっちょう → HATCHO`、`べっぷ → BEPPU`
  - 半角カタカナ・全角カタカナ自動対応（NFKC 正規化）
- **訓令式（Kunrei-shiki）対応**（`しんいち → sin'iti`、`ちゃ → tya`、`ふじ → huzi`）
- **名簿の一括変換・Excel/Sheets 貼り付け向け TSV 出力**（`toRomajiTsv`）
- **漢字混入検知**（`hasKanji` — 漢字は読みが複数あるため辞書なしで推測変換しません）

## MOFA Passport Rules Summary / 主なルール

| ルール | 例（読み） | 標準ヘボン式 | OH 表記 |
|---|---|---|---|
| 長音（おう・おお） | さとう / おおの | `SATO` / `ONO` | `SATOH` / `OHNO` |
| 長音（うう） | ゆうこ | `YUKO` | `YUKO`（OH にならない） |
| 長音（えい・いい） | けいこ / にいがた | `KEIKO` / `NIIGATA` | `KEIKO` / `NIIGATA` |
| B・M・P の前の「ん」 | カンバヤシ / ほんま | `KAMBAYASHI` / `HOMMA` | — |
| づ / ぢ | チヅコ / ちぢわ | `CHIZUKO` / `CHIJIWA` | — |
| 促音（CH の前 / その他） | はっちょう / べっぷ | `HATCHO` / `BEPPU` | `HATCHOH` / `BEPPU` |

## Usage / 使い方

```ts
import { toHepburn, toKunrei, toRomajiTsv, hasKanji } from "jp-passport-hepburn";

toHepburn("かんばやし ちづこ");
// => "KAMBAYASHI CHIZUKO"

toHepburn("さとう はなこ", { long: "oh" });
// => "SATOH HANAKO"

toHepburn("やまだ たろう", { letterCase: "capital" });
// => "Yamada Taro"

toKunrei("しんいち");
// => "sin'iti"

// Excel / Google Sheets 2-column paste -> TSV with romaji appended
toRomajiTsv("やまだ\tたろう\nさとう\tはなこ");
// => "やまだ\tたろう\tYAMADA TARO\nさとう\tはなこ\tSATO HANAKO"

hasKanji("山田 太郎");
// => true
```

## Build & Test

```bash
npm run build
npm test
```

## Online Demo / オンライン版

ブラウザ上ですぐに変換・複数人名簿の一括変換を試したい場合は、このライブラリを使っている無料ツールをご利用ください：

- **ヘボン式ローマ字変換（かんたん計算）**: https://kantankeisan.com/romaji/

## License

MIT
