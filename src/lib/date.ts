// 記事の日付（frontmatter の date）を扱う小さな関数をまとめたファイル

// `export function 名前(引数: 型): 戻り値の型 { ... }` は、他のファイルから import できる関数を定義する構文
// `value: string | Date` の `|` は「string または Date のどちらか」という合併型（ユニオン型）
export function parsePostDate(value: string | Date): Date {
  // `instanceof` は「左の値が右のクラスから作られたものか」を調べる演算子。YAML が日付として読んだ場合に備える
  if (value instanceof Date) {
    // `return` で値を返して関数を終える
    return value;
  }
  // `const` は再代入できない変数を宣言する。trim() は前後の空白（末尾のスペースなど）を取り除く
  const text = value.trim();
  // split は文字列を区切り文字で分けて配列にする。`/[-\/]/` は正規表現で「- または /」を表す
  // `.map(Number)` は配列の各要素に Number 関数を当てて、文字列 "07" を数値 7 に変えた新しい配列を作る
  // `const [y, m, d] = 配列` は分割代入で、配列の 0, 1, 2 番目をそれぞれの変数に入れる
  const [y, m, d] = text.split(/[-\/]/).map(Number);
  // `!` は否定、`||` は「または」。どれかが 0 や NaN（数値にできなかった）なら真になる
  if (!y || !m || !d) {
    // `throw new Error(...)` でエラーを投げてビルドを止める。`` `...${式}...` `` はテンプレートリテラルで、${} の中の式を文字列に埋め込む
    throw new Error(`日付の形式が読めません: "${value}"`);
  }
  // Date.UTC は「協定世界時の年月日」からミリ秒を作る。月は 0 始まりなので m - 1 にする
  // `new クラス(...)` はクラスから新しいオブジェクトを作る構文
  return new Date(Date.UTC(y, m - 1, d));
}

// Intl.DateTimeFormat は国や言語に合わせて日付を文字列にする標準の仕組み。一度だけ作って使い回す
const formatter = new Intl.DateTimeFormat("ja-JP", {
  // timeZone を UTC に固定すると、ビルドするマシンの時差で日付がずれない
  timeZone: "UTC",
  // "numeric" は数字、"long" は「7月」のような長い表記
  year: "numeric",
  month: "long",
  day: "numeric",
});

// 画面に表示する「2024年7月17日」形式の文字列を返す
export function formatPostDate(date: Date): string {
  // format メソッドで Date を文字列に変換する
  return formatter.format(date);
}

// <time datetime="..."> 属性に入れる「2024-07-17」形式の文字列を返す
export function toIsoDate(date: Date): string {
  // toISOString() は "2024-07-17T00:00:00.000Z" を返すので、slice(0, 10) で先頭 10 文字だけ切り出す
  return date.toISOString().slice(0, 10);
}
