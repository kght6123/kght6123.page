// サイト全体で使う定数（名前やリンク）を 1 か所にまとめたファイル

// `export const 名前 = { ... }` でオブジェクトを公開する。末尾の `as const` は
// 「中身を書き換えない読み取り専用の値として、文字列もそのままの型で扱う」という TypeScript の指定
export const SITE = {
  // サイト名
  name: "げぐはつぺーじ",
  // キャッチコピー（トップページや RSS の説明に使う）
  tagline: "げぐはつ書房のブログへようこそ！",
  // 既定の説明文（meta description）
  description:
    "kght6123（げぐはつ書房）の技術ブログ。Web フロントエンド、Tailwind CSS、Java、Android、ガジェットなどの記事を書いています。",
  // 著者名
  author: "kght6123",
  // 既定の OGP 画像（public フォルダからの絶対パス）
  ogImage: "/icon.png",
  // 1 ページに並べる記事の数（旧サイトと同じ 6 件）
  pageSize: 6,
} as const;

// 外部リンク。ヘッダーやフッター、About ページで使う
export const LINKS = {
  x: "https://x.com/kght6123",
  github: "https://github.com/kght6123",
} as const;

// ナビゲーションの項目。`{ href, label }` を並べた配列
export const NAV_ITEMS = [
  { href: "/", label: "ホーム" },
  { href: "/blog/", label: "記事一覧" },
  { href: "/about/", label: "About" },
] as const;
