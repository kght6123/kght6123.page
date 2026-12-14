# kght6123.page（げぐはつぺーじ）

kght6123（げぐはつ書房）の技術ブログ「げぐはつぺーじ」のソースコードです。
[Astro](https://astro.build/) と Tailwind CSS v4 で作った静的サイトで、Firebase Hosting に公開しています。

- 本番: https://kght6123.page
- 記事: `src/content/posts/` の Markdown / MDX

## 必要なもの

- Node.js 22.12 以上（CI は Node.js 24 で動かしています）

## コマンド

| コマンド | 内容 |
| --- | --- |
| `npm install` | 依存パッケージをインストールする |
| `npm run dev` | 開発サーバーを起動する（http://localhost:4321） |
| `npm run build` | `dist/` に静的サイトをビルドする |
| `npm run preview` | ビルド結果をローカルで確認する |
| `npm run check:urls` | 旧サイトと同じ URL のページがすべて `dist/` にあるか確かめる（ビルド後に実行） |
| `npm run screenshot` | Playwright でトップ・記事一覧・記事・About のスクリーンショットを `screenshots/` に保存する（ビルド後に実行。初回は `npx playwright install chromium` が必要） |
| `npm run deploy` | ビルドして、手元から Firebase Hosting の本番に直接デプロイする（通常は CI を使う） |

## フォルダ構成

```text
.
├── astro.config.mjs        # Astro の設定（サイト URL、統合、Tailwind）
├── firebase.json           # Firebase Hosting の設定（dist を公開、キャッシュ設定）
├── .firebaserc             # Firebase のプロジェクト ID（kght6123-page）
├── public/                 # そのまま配信するファイル（アイコン、記事本文の画像）
├── scripts/
│   ├── expected-slugs.txt  # 旧サイトの記事 URL（スラッグ）の一覧
│   ├── check-urls.mjs      # URL の確認スクリプト
│   └── screenshot.mjs      # スクリーンショット撮影スクリプト
├── src/
│   ├── content.config.ts   # 記事コレクションの定義（frontmatter の型、URL のスラッグ）
│   ├── content/posts/      # 記事（Markdown / MDX）とアイキャッチ画像
│   ├── lib/                # 日付の処理、記事の取得、サイトの定数
│   ├── layouts/            # 全ページ共通のレイアウト
│   ├── components/         # ヘッダー、フッター、記事カードなどの部品
│   ├── pages/              # ページ（ファイルの場所がそのまま URL になる）
│   └── styles/global.css   # Tailwind CSS の入口
├── docs/READING_GUIDE.md   # コードを読む順番と、記号・構文の早見表
└── .github/workflows/deploy.yml  # ビルドとデプロイの自動化
```

コードの読み方は [docs/READING_GUIDE.md](docs/READING_GUIDE.md) にまとめています。

## URL について

旧サイトと同じ URL を保っています。

- `/` トップ
- `/blog/`、`/blog/2/` … 記事一覧（1 ページ 6 件）
- `/blog/<スラッグ>/` 記事（スラッグはファイル名を github-slugger で変換したもの）
- `/about/` About

ビルドのたびに CI で `npm run check:urls` を実行し、`scripts/expected-slugs.txt` の URL がすべて作られているか確かめています。
記事を追加・改名したときは、新しいスラッグを `expected-slugs.txt` に追記してください（改名すると URL が変わるので注意）。

## デプロイのしくみ

`.github/workflows/deploy.yml` で、GitHub Actions が次のように動きます。

1. **build ジョブ**（PR と master への push で毎回）
   - 依存パッケージのインストール → `npm run build` → `npm run check:urls`
   - `package-lock.json` がまだリポジトリにない場合は、CI で作られたものを成果物「package-lock」として保存します。ダウンロードしてコミットすると、以降は `npm ci` で同じバージョンが使われます。
   - PR のときは Playwright でスクリーンショットを撮り、成果物「screenshots」として保存します。
2. **deploy-preview ジョブ**（PR のとき）
   - Firebase Hosting のプレビューチャンネルにデプロイし、プレビュー URL を PR にコメントします（7 日で期限切れ）。
3. **deploy-live ジョブ**（master に push / マージされたとき、または master で手動実行したとき）
   - Firebase Hosting の本番（live チャンネル）にデプロイします。
   - **master にマージすると、そのまま本番に公開されます。**

Secrets が未設定のあいだは、デプロイの手順はスキップされます（ジョブは失敗しません）。

## 最初に一度だけ必要な設定

1. **Firebase のサービスアカウントを作る**
   - 手元で `npx firebase-tools login` したあと、`npx firebase-tools init hosting:github` を実行すると、サービスアカウントの作成と GitHub Secrets への登録をまとめて行えます。
     - 途中で GitHub のワークフローファイルを作るか聞かれたら「作らない（No）」を選んでください（このリポジトリにはすでにあります）。
     - 作られた Secret の名前が `FIREBASE_SERVICE_ACCOUNT_KGHT6123_PAGE` であることを確認してください。
   - または、Google Cloud コンソールの「IAM と管理 → サービスアカウント」で、Firebase Hosting 管理者などの権限を持つサービスアカウントを作り、JSON キーを発行します。
2. **GitHub Secrets に登録する**
   - リポジトリの Settings → Secrets and variables → Actions → New repository secret
   - 名前: `FIREBASE_SERVICE_ACCOUNT_KGHT6123_PAGE`
   - 値: サービスアカウントの JSON の中身すべて
   - JSON キーはリポジトリにコミットしないでください。
3. **（任意）本番デプロイに承認を付ける**
   - Settings → Environments → `production` を開き、「Required reviewers」に自分を追加すると、本番デプロイの前に承認が必要になります。

## デザインについて

デザインとコードは、このリポジトリのために一から書いたオリジナルです（UI ライブラリのテンプレートは使っていません）。
フォントは本文に M PLUS Rounded 1c、コードに M PLUS 1 Code を使っています（fontsource で同梱）。
