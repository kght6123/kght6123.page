// ビルド済みのサイトを preview サーバーで動かし、Playwright で画面のスクリーンショットを撮るスクリプト
// 使い方: npm run build のあとに npm run screenshot（screenshots/ フォルダに PNG が保存される）

// spawn は別のプログラム（子プロセス）を起動する関数
import { spawn } from "node:child_process";
// mkdir はフォルダを作る関数。"node:fs/promises" 版は Promise を返すので await で待てる
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
// setTimeout の Promise 版。await sleep(ミリ秒) で一定時間待てる
import { setTimeout as sleep } from "node:timers/promises";
// Playwright の Chromium（Chrome と同じエンジンのブラウザ）を操作するオブジェクト
import { chromium } from "playwright";

// 定数の定義
const PORT = 4321;
const BASE_URL = `http://localhost:${PORT}`;
const OUT_DIR = "screenshots";

// 撮影するページのパス
const PATHS = ["/", "/blog/", "/blog/tailwindcssのススメ/", "/about/"];
// 画面サイズの組み合わせ（デスクトップとスマホ）
const VIEWPORTS = [
  { name: "desktop", width: 1280, height: 800 },
  { name: "mobile", width: 390, height: 844 },
];
// 明暗の組み合わせ
const THEMES = ["light", "dark"];

// パスをファイル名に使える文字列に変える関数
const toFileName = (path) => {
  // replace(/正規表現/g, 置換後) の g は「すべて置き換える」。前後のスラッシュを消し、途中のスラッシュを _ にする
  const trimmed = path.replace(/^\/|\/$/g, "").replace(/\//g, "_");
  // `||` で、空文字（トップページ）のときは "home" にする
  return trimmed || "home";
};

// サーバーが応答するまで待つ関数。timeoutMs（ミリ秒）を過ぎたらエラーにする
async function waitForServer(url, timeoutMs = 60_000) {
  // Date.now() は現在時刻のミリ秒。60_000 の _ は桁区切りで、60000 と同じ意味
  const deadline = Date.now() + timeoutMs;
  // while (条件) { ... } は、条件が true の間ずっと繰り返す
  while (Date.now() < deadline) {
    try {
      // fetch は URL にリクエストを送る標準の関数。res.ok は 200 番台の応答なら true
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // まだ起動していない（接続できない）ときはここに来る。何もせず待ち直す
    }
    await sleep(500);
  }
  throw new Error(`${url} が ${timeoutMs}ms 以内に応答しませんでした`);
}

// Windows 以外では、子プロセスを独立した「プロセスグループ」として起動し、最後にグループごと止める
// （npx が起動した孫プロセスの astro まで確実に止めるため）
const useGroup = process.platform !== "win32";

// npx astro preview --port 4321 を子プロセスとして起動する
// stdio: "inherit" は、子プロセスの出力をこのスクリプトの出力にそのまま流す設定
// detached: true は、子プロセスを新しいプロセスグループのリーダーにする設定
const server = spawn("npx", ["astro", "preview", "--port", String(PORT)], { stdio: "inherit", detached: useGroup });

// preview サーバーを止める関数
function stopServer() {
  try {
    // process.kill に「マイナスのプロセス ID」を渡すと、そのプロセスグループ全体にシグナルを送る
    if (useGroup && server.pid) process.kill(-server.pid, "SIGTERM");
    else server.kill();
  } catch {
    // すでに終了しているときはエラーになるが、無視してよい
  }
}

// try { ... } finally { ... } の finally は、成功しても失敗しても最後に必ず実行される
try {
  await waitForServer(`${BASE_URL}/`);
  // recursive: true は、親フォルダがなくてもまとめて作る指定
  await mkdir(OUT_DIR, { recursive: true });

  // ヘッドレス（画面を出さない）モードでブラウザを起動する
  const browser = await chromium.launch();
  try {
    // 入れ子の for...of で、画面サイズ × 明暗 × ページ のすべての組み合わせを撮る
    for (const viewport of VIEWPORTS) {
      for (const theme of THEMES) {
        // newContext はブラウザの「まっさらなプロファイル」を作る。colorScheme で OS の明暗設定を真似する
        const context = await browser.newContext({
          viewport: { width: viewport.width, height: viewport.height },
          colorScheme: theme,
          // スマホのときは高解像度の画面とタッチ操作を真似する
          deviceScaleFactor: viewport.name === "mobile" ? 2 : 1,
          isMobile: viewport.name === "mobile",
          hasTouch: viewport.name === "mobile",
        });
        // addInitScript はページのスクリプトより先に実行されるコード。localStorage に明暗の設定を入れておく
        // 第 2 引数の値が、関数の引数 value として渡される
        await context.addInitScript((value) => {
          window.localStorage.setItem("theme", value);
        }, theme);

        const page = await context.newPage();
        for (const path of PATHS) {
          // encodeURI で日本語を含むパスを URL 用の形式（%E3%81... ）に変換する
          // waitUntil: "networkidle" は、通信がしばらく止まる（画像などを読み終える）まで待つ指定
          await page.goto(`${BASE_URL}${encodeURI(path)}`, { waitUntil: "networkidle" });
          const file = join(OUT_DIR, `${toFileName(path)}-${viewport.name}-${theme}.png`);
          // fullPage: true で、スクロールしないと見えない部分まで含めてページ全体を撮る
          await page.screenshot({ path: file, fullPage: true });
          console.log(`saved: ${file}`);
        }
        // 使い終わったコンテキストを閉じる
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
} finally {
  // preview サーバーを止める
  stopServer();
}
