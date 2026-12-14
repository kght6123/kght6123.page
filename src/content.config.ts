// コンテンツコレクション（Markdown 記事の集まり）の定義ファイル。Astro はこのファイル名を決め打ちで読む

// defineCollection はコレクションを定義するための関数（型補完のためのラッパー）
import { defineCollection } from "astro:content";
// glob ローダーは「ファイルのパターン」に合うファイルを読み込んでエントリーにする仕組み
import { glob } from "astro/loaders";
// z は Zod（データの形を検査するライブラリ）。frontmatter の型チェックと変換に使う
import { z } from "astro/zod";
// `{ slug }` は github-slugger が名前付きで export している関数。文字列を URL 用のスラッグに変換する
// （Slugger クラスと違い状態を持たないので、同じ文字列から毎回同じ結果になり、-1 などの番号がつかない）
import { slug } from "github-slugger";
// 相対パス "./lib/date" は、このファイルから見た src/lib/date.ts を指す（拡張子 .ts は省略できる）
import { parsePostDate } from "./lib/date";

// `const posts = defineCollection({ ... })` で posts コレクションを作る
const posts = defineCollection({
  // loader は「どこから、どうやってエントリーを読むか」の指定
  loader: glob({
    // `**/` は任意の深さのフォルダ、`[^_]*` は「_ で始まらない名前」、`{md,mdx}` は「md か mdx」の意味
    pattern: "**/[^_]*.{md,mdx}",
    // 探しに行くフォルダ（プロジェクトのルートからの相対パス）
    base: "./src/content/posts",
    // generateId はエントリーの id（= URL のスラッグ）を決める関数
    // `({ entry }) => ...` は、引数のオブジェクトから entry プロパティだけを取り出す（引数の分割代入）アロー関数
    // entry は base からのファイルパス。`.replace(/\.mdx?$/, "")` で末尾の .md / .mdx を消してから slug に通す
    // 注意: github-slugger は「/」を取り除く。サブフォルダに入れると "foo/bar" が "foobar" になり URL が変わってしまうので、
    // 記事ファイルは src/content/posts の直下にフラットに置くこと（旧サイトと同じ URL を保つため）
    generateId: ({ entry }) => slug(entry.replace(/\.mdx?$/, "")),
  }),
  // schema は frontmatter の形の定義。`({ image }) => ...` で、Astro が渡す image ヘルパーを受け取る
  schema: ({ image }) =>
    // z.object({...}) は「このキーを持つオブジェクト」を表す。書いていないキー（sortNo など）は自動で取り除かれる
    z.object({
      // z.string() は文字列であることを要求する
      title: z.string(),
      // .default("") は値がないときに "" を入れる
      description: z.string().default(""),
      // z.union([...]) は「どれか 1 つの形に合えば OK」。YAML が文字列でも日付でも読めるようにする
      // .transform(関数) は検査に通った値を変換する。ここで Date オブジェクトにそろえる
      date: z.union([z.string(), z.date()]).transform((value) => parsePostDate(value)),
      // image() は相対パスの画像を読み込み、幅・高さなどを持つ画像データにする。.optional() は「なくても良い」
      image: image().optional(),
      // 著者名。ない場合は kght6123
      author: z.string().default("kght6123"),
      // 著者アイコン（public フォルダからのパス）
      authorImage: z.string().default("/icon.png"),
      // カテゴリー名
      category: z.string().optional(),
      // z.boolean() は true / false。注目の記事に出すかどうか
      featuredPost: z.boolean().default(false),
      // よく読まれている記事に出すかどうか
      topArticle: z.boolean().default(false),
      // z.array(...) は配列。z.coerce.string() は数値などが来ても文字列に変換する
      // .nullish() は「null または undefined でも良い」（`tags:` だけ書いて中身が空のときに備える）
      tags: z.array(z.coerce.string()).nullish(),
    }),
});

// `export const collections = { posts }` は `{ posts: posts }` の省略記法。Astro はこの名前で読み取る
export const collections = { posts };
