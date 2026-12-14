# コードの読み方ガイド

このリポジトリのコードを読むときのおすすめの順番と、よく出てくる記号・構文の早見表です。
各ファイルには、1 行ずつ（または 2〜3 行のまとまりごとに）構文の意味をコメントで書いています。
初めて出てくる書き方は詳しく、2 回目以降は短く説明しています。上から順に読むと、説明が重複せずに理解できます。

## 読む順番

| 順番 | ファイル | 何が分かるか |
| --- | --- | --- |
| 1 | `astro.config.mjs` | Astro の全体設定。`import` / `export default`、オブジェクトと配列の基本 |
| 2 | `src/content.config.ts` | 記事（Markdown）をどう読み込み、URL のスラッグをどう決めるか。Zod による frontmatter の検査 |
| 3 | `src/lib/date.ts` | 日付の読み取りと表示。関数、型注釈、正規表現、テンプレートリテラル |
| 4 | `src/lib/site.ts` | サイト名やリンクなどの定数。`as const` |
| 5 | `src/lib/posts.ts` | 記事一覧の取得と並べ替え。`async` / `await`、アロー関数、スプレッド構文、`import type` |
| 6 | `src/styles/global.css` | Tailwind CSS v4 の設定。`@import` / `@plugin` / `@custom-variant` / `@theme` / `@apply` |
| 7 | `src/layouts/BaseLayout.astro` | 全ページ共通の HTML。コードフェンス、`Astro.props`、`<slot />`、`is:inline` |
| 8 | `src/components/FormattedDate.astro` | いちばん小さいコンポーネント。テンプレートの `{ }` とコメントの書き方 |
| 9 | `src/components/CategoryBadge.astro`、`TagList.astro` | `&&` による条件付き表示、`.map()` による繰り返し |
| 10 | `src/components/ThemeToggle.astro` | ブラウザで動く `<script>`。イベントと localStorage |
| 11 | `src/components/Header.astro`、`Footer.astro` | `class:list`、`Astro.url` |
| 12 | `src/components/PostCard.astro`、`PostGrid.astro` | `<Image>` による画像の最適化、動的なタグ |
| 13 | `src/components/Pagination.astro` | 三項演算子、`Array.from` |
| 14 | `src/pages/index.astro` | トップページ。`filter` / `slice` |
| 15 | `src/pages/blog/[...page].astro` | 記事一覧。`getStaticPaths` と `paginate`、`satisfies` |
| 16 | `src/pages/blog/[slug].astro` | 記事ページ。`render`、`getImage`、オプショナルチェーン `?.` |
| 17 | `src/pages/about.astro`、`404.astro` | 固定ページ |
| 18 | `src/pages/rss.xml.js` | RSS を作るエンドポイント |
| 19 | `scripts/check-urls.mjs` | Node.js のスクリプト。ファイル操作、Unicode の正規化 |
| 20 | `scripts/screenshot.mjs` | 子プロセスと Playwright。`try` / `finally` |
| 21 | `.github/workflows/deploy.yml` | GitHub Actions。`on:`、`jobs:`、`${{ }}`、`if:` |

## 記号・構文の早見表

| 記号 | 意味 | 例 |
| --- | --- | --- |
| `---`（.astro の先頭） | コードフェンス。上下の `---` の間はビルド時に動く TypeScript（コンポーネントスクリプト） | `---`<br>`const title = "記事";`<br>`---` |
| `{ }`（テンプレート内） | JavaScript の式の結果を HTML に埋め込む | `<h1>{title}</h1>`、`href={url}` |
| `{/* */}` | .astro のテンプレート部分のコメント（HTML には出力されない） | `{/* 見出し */}` |
| `//` | TypeScript / JavaScript の 1 行コメント | `// 説明` |
| `/* */` | CSS（と JS）のコメント | `/* 余白 */` |
| `#` | YAML（ワークフロー）のコメント | `# 説明` |
| `import ... from` | 別ファイルの値を読み込む | `import { SITE } from "../lib/site";` |
| `import type` | 型だけを読み込む（実行時には消える） | `import type { Post } from "../lib/posts";` |
| `export` | 値を他のファイルから使えるようにする | `export function isArticle(...)` |
| `=>` | アロー関数。`(引数) => 戻り値` | `(post) => post.data.title` |
| `?.` | オプショナルチェーン。左が `null` / `undefined` なら、エラーにせず `undefined` を返す | `ogImage?.src` |
| `??` | Null 合体演算子。左が `null` / `undefined` のときだけ右を使う | `tags ?? []` |
| `\|\|` | 「または」。左が偽（空文字・0 など）なら右を使う | `description \|\| title` |
| `&&` | 「かつ」。テンプレートでは「左が真なら右を表示」 | `{image && <Image ... />}` |
| `? :` | 三項演算子。`条件 ? 真のとき : 偽のとき` | `isDark ? "dark" : "light"` |
| `...` | スプレッド構文。配列やオブジェクトを展開・コピーする | `[...posts]` |
| `[...page]`（ファイル名） | 残りのパスをすべて受け取る動的ルート | `src/pages/blog/[...page].astro` |
| `[slug]`（ファイル名） | URL の 1 区切りを受け取る動的ルート | `src/pages/blog/[slug].astro` |
| `` `...${}...` `` | テンプレートリテラル。`${}` の中の式を文字列に埋め込む | `` `/blog/${post.id}/` `` |
| `const { a } = obj` | 分割代入。オブジェクトからプロパティを取り出す | `const { post } = Astro.props;` |
| `<T>` | ジェネリクス（型引数）。型に型を渡す | `CollectionEntry<"posts">`、`Page<Post>` |
| `as const` | 値を読み取り専用にし、文字列をそのままの型として扱う | `{ name: "げぐはつぺーじ" } as const` |
| `satisfies` | 値が型に合っているか検査する（値の型は変えない） | `(async () => {...}) satisfies GetStaticPaths` |
| `?:`（型定義） | 省略できるプロパティ | `title?: string;` |
| `\|`（型定義） | ユニオン型。どれか 1 つの型 | `"h2" \| "h3"` |
| `async` / `await` | 非同期処理。`await` で結果を待つ | `const posts = await getArticles();` |
| `Astro.props` | コンポーネントに渡された属性 | `const { date } = Astro.props;` |
| `<slot />` | レイアウトやコンポーネントの「中身」を差し込む場所 | `<main><slot /></main>` |
| `class:list` | 配列やオブジェクトからクラス名を組み立てる Astro の属性 | `class:list={["a", { b: isActive }]}` |
| `is:inline` | `<script>` を加工せずそのまま HTML に埋め込む Astro の指定 | `<script is:inline>...</script>` |
| `@import` | CSS ファイルを読み込む | `@import "tailwindcss";` |
| `@plugin` | Tailwind v4 のプラグインを有効にする | `@plugin "@tailwindcss/typography";` |
| `@custom-variant` | 独自のバリアント（`dark:` など）を定義する | `@custom-variant dark (&:where(.dark, .dark *));` |
| `@theme` | Tailwind のデザイントークン（フォント・色）を定義する | `@theme { --font-sans: ...; }` |
| `@apply` | ユーティリティクラスの中身を CSS に展開する | `@apply bg-stone-50 dark:bg-stone-950;` |
| `@layer` | CSS の優先度の層を指定する | `@layer base { ... }` |
| `dark:` | ダーク表示のときだけ効くクラス | `dark:text-stone-200` |
| `on:`（YAML） | ワークフローを動かすきっかけ | `on: push:` |
| `${{ }}`（YAML） | GitHub Actions の式。変数や条件を書く | `${{ secrets.GITHUB_TOKEN }}` |
| `if:`（YAML） | 条件に合うときだけジョブや手順を実行する | `if: github.event_name == 'pull_request'` |
| `\|`（YAML） | 次の行から複数行の文字列にする | `run: \|` |
