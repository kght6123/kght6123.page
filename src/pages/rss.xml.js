// RSS フィード（/rss.xml）を作るファイル。ファイル名の .xml.js は「JS で /rss.xml を作る」という意味（エンドポイント）

// @astrojs/rss の rss 関数は、渡した情報から RSS の XML を組み立てて Response を返す
import rss from "@astrojs/rss";
// 拡張子 .ts のファイルも、JS から拡張子なしで import できる（Vite が解決してくれる）
import { getArticles, postUrl } from "../lib/posts";
import { SITE } from "../lib/site";

// `export async function GET(context)` は、GET リクエスト（ビルド時は 1 回）で呼ばれる関数
// context には site（astro.config.mjs の site）などが入っている
export async function GET(context) {
  const articles = await getArticles();
  return rss({
    // フィードのタイトルと説明
    title: SITE.name,
    description: SITE.tagline,
    // 各記事のリンクを絶対 URL にするための基準
    site: context.site,
    // items は記事ごとの情報の配列。map で Post から RSS 用のオブジェクトに変換する
    items: articles.map((post) => ({
      // `({ ... })` のように丸かっこで囲むと、アロー関数がオブジェクトをそのまま返す
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.description,
      link: postUrl(post),
      // `?? []` で tags がないときは空の配列にする
      categories: post.data.tags ?? [],
    })),
    // RSS の言語
    customData: "<language>ja</language>",
  });
}
