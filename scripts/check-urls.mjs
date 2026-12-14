// ビルド結果（dist）に、旧サイトと同じ URL のページがすべて作られているかを確かめるスクリプト
// 使い方: npm run build のあとに npm run check:urls

// `node:` で始まるのは Node.js に最初から入っている標準モジュール。fs はファイル操作の関数をまとめたもの
import { existsSync, readdirSync, readFileSync } from "node:fs";
// path はファイルパスを組み立てる関数をまとめたもの
import { dirname, join } from "node:path";
// fileURLToPath は "file:///..." 形式の URL を普通のパスに変換する
import { fileURLToPath } from "node:url";

// import.meta.url は「このファイル自身の URL」。そこからフォルダを求め、1 つ上（プロジェクトのルート）を指す
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");

// 文字列を NFC（合成済みの形）にそろえる関数。「ポ」のような文字は、見た目が同じでも
// 1 文字で表す形（NFC）と「ホ＋゜」の 2 文字で表す形（NFD）があるため、比べる前にそろえる
const nfc = (text) => text.normalize("NFC");

// readFileSync(パス, "utf8") でファイルを文字列として読む。split("\n") で行ごとの配列にする
// map で前後の空白を取り、filter(Boolean) で空行（空文字は false 扱い）を取り除く
const slugs = readFileSync(join(root, "scripts", "expected-slugs.txt"), "utf8")
  .split("\n")
  .map((line) => nfc(line.trim()))
  .filter(Boolean);

// dist/blog の中にあるフォルダ名を NFC にそろえて Set にする（ファイルシステムによって正規化の形が違うことがあるため）
const blogDir = join(dist, "blog");
// existsSync(パス) はファイルやフォルダがあれば true を返す
const blogEntries = existsSync(blogDir)
  ? // readdirSync はフォルダの中身の名前一覧を配列で返す
    new Set(readdirSync(blogDir).map(nfc))
  : new Set();

// 確認する項目の配列。`{ label, ok }` の形にそろえる
const checks = [
  // 記事ページ: dist/blog/<スラッグ>/index.html があるか
  ...slugs.map((slug) => ({
    label: `/blog/${slug}/`,
    // && は「左が true のときだけ右も調べる」。フォルダ名が一致し、その中に index.html があれば OK
    ok: blogEntries.has(slug) && existsSync(join(blogDir, findActualName(slug), "index.html")),
  })),
  // 記事以外の主要なページとファイル
  ...[
    "index.html",
    "blog/index.html",
    "blog/2/index.html",
    "about/index.html",
    "404.html",
    "rss.xml",
    "sitemap-index.xml",
  ].map((file) => ({ label: `dist/${file}`, ok: existsSync(join(dist, file)) })),
];

// NFC にそろえた名前から、実際のフォルダ名（NFD かもしれない）を探して返す関数
// `function 名前(引数) { ... }` は関数宣言。宣言より前の行からでも呼び出せる（巻き上げ）
function findActualName(slug) {
  if (!existsSync(blogDir)) return slug;
  // find は条件に合う最初の要素を返す（なければ undefined）。`?? slug` で見つからなければ元の名前を使う
  return readdirSync(blogDir).find((name) => nfc(name) === slug) ?? slug;
}

// ok が false（見つからなかった）ものだけを集める
const missing = checks.filter((check) => !check.ok);

// console.log は画面（標準出力）に文字を出す
console.log(`確認した URL / ファイル: ${checks.length} 件`);

if (missing.length > 0) {
  // console.error は標準エラー出力に出す。CI のログで目立つ
  console.error(`見つからないもの: ${missing.length} 件`);
  // for...of は配列の要素を順番に取り出して繰り返す構文
  for (const item of missing) {
    console.error(`  - ${item.label}`);
  }
  // process.exitCode = 1 にすると、終了コード 1（失敗）でプロセスが終わる。CI のジョブが失敗になる
  process.exitCode = 1;
} else {
  console.log("すべての URL が揃っています。");
}
