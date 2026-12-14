// @ts-check
// ↑ JS ファイルでも TypeScript の型チェックを有効にする特別なコメント（エディタが型の間違いを教えてくれる）

// `import 名前 from "パッケージ"` は、別ファイル（パッケージ）が `export default` している値を「名前」で受け取る構文
// `{ defineConfig }` のように波かっこで囲むと、名前付きで export された値だけを取り出す（分割代入の import 版）
import { defineConfig } from "astro/config";
// MDX（Markdown の中で JSX 風の構文が使える形式）を読めるようにする Astro 公式の統合（integration）
import mdx from "@astrojs/mdx";
// ビルド時に sitemap-index.xml / sitemap-0.xml を自動で作る統合
import sitemap from "@astrojs/sitemap";
// Tailwind CSS v4 を Vite（Astro が内部で使うビルドツール）のプラグインとして読み込む
import tailwindcss from "@tailwindcss/vite";

// `export default` は「このファイルの代表の値」を外に公開する構文。Astro はこの値を設定として読む
// defineConfig(...) は渡したオブジェクトをそのまま返す関数だが、型補完が効くようになる
export default defineConfig({
  // `キー: 値` の組をカンマで並べたものがオブジェクト。site は本番サイトの URL（canonical・RSS・sitemap の絶対 URL に使う）
  site: "https://kght6123.page",
  // URL 末尾のスラッシュを「あってもなくても良い」にする（旧サイトの URL をそのまま受け付けるため）
  trailingSlash: "ignore",
  // build はビルド時の設定をまとめた入れ子のオブジェクト
  build: {
    // "directory" だと /blog/foo/ が dist/blog/foo/index.html として出力される（旧サイトと同じ形）
    format: "directory",
  },
  // true にすると HTML の余分な空白を詰めつつ、インライン要素どうしの間の空白は残す（旧来の挙動）
  compressHTML: true,
  // `[ ... ]` は配列。integrations には使う統合を関数呼び出しの結果として並べる
  integrations: [mdx(), sitemap()],
  // vite キーの中身は Vite の設定としてそのまま渡される
  vite: {
    // Vite プラグインの配列。tailwindcss() を呼ぶと、CSS の `@import "tailwindcss"` を処理してくれる
    plugins: [tailwindcss()],
  },
});
