// 記事データ（コンテンツコレクション）の取り出し方をまとめたファイル

// `astro:content` は Astro が用意する仮想モジュール。getCollection でコレクションの全エントリーを取得できる
// `import type { ... }` は「型だけ」を読み込む構文。実行時の JavaScript には残らない
import { getCollection } from "astro:content";
import type { CollectionEntry } from "astro:content";

// `export type 名前 = 型` で型に別名をつける。`CollectionEntry<"posts">` の `<...>` はジェネリクスで、
// 「posts コレクションの 1 件分」という型を作るために型引数 "posts" を渡している
export type Post = CollectionEntry<"posts">;

// 記事一覧に出さない「記事ではないページ」の id。Set は重複のない値の集まりで、has() で高速に存在確認できる
const NON_ARTICLE_IDS = new Set(["index", "privacy-policy"]);

// 記事かどうかを判定する関数。`(post: Post): boolean` は「Post を受け取り真偽値を返す」という型注釈
export function isArticle(post: Post): boolean {
  // `!` で否定しているので「除外リストに入っていなければ true」
  return !NON_ARTICLE_IDS.has(post.id);
}

// 日付の新しい順に並べた「新しい配列」を返す
export function sortByDateDesc(posts: Post[]): Post[] {
  // `[...posts]` はスプレッド構文で、元の配列をコピーする（sort は元の配列を書き換えるため）
  // `(a, b) => 式` はアロー関数。sort は戻り値が負なら a を前、正なら b を前に並べる
  // `.valueOf()` は Date をミリ秒の数値にする。b - a にすると降順（新しい順）になる
  return [...posts].sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

// すべてのエントリー（About やプライバシーポリシーも含む）を新しい順で返す
// `async` をつけた関数は Promise（あとで値が届く約束）を返す。`Promise<Post[]>` はその中身の型
export async function getAllPosts(): Promise<Post[]> {
  // `await` は Promise の結果が届くまで待って、中身を取り出す（async 関数の中でだけ使える）
  const posts = await getCollection("posts");
  return sortByDateDesc(posts);
}

// 記事だけ（About とプライバシーポリシーを除く）を新しい順で返す。一覧・トップ・RSS はこれを使う
export async function getArticles(): Promise<Post[]> {
  // getCollection の第 2 引数に関数を渡すと、true を返したエントリーだけに絞り込める
  const posts = await getCollection("posts", isArticle);
  return sortByDateDesc(posts);
}

// 記事ページの URL を作る。id は旧サイトと同じスラッグ
export function postUrl(post: Post): string {
  // テンプレートリテラルで "/blog/" と id と "/" をつなげる
  return `/blog/${post.id}/`;
}
