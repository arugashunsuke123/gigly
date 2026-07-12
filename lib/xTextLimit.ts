// X（旧Twitter）の投稿文字数制限まわりの純関数。
// X は半角換算280ウェイトが上限（CJK・絵文字などは1文字=2、URLは一律23換算）。

const X_WEIGHTED_LIMIT = 280;
const URL_WEIGHT = 23;
const URL_PATTERN = /https?:\/\/\S+/g;
// このコードポイント未満（ラテン文字など）は1、それ以外（日本語・絵文字など）は2として数える
const SINGLE_WEIGHT_MAX_CODE_POINT = 0x1100;

export const PERFORMERS_FALLBACK_TEXT = "w/出演者多数（フライヤー参照）";
// 名義の並びの中に挟まっていてよい文字（区切り記号・改行・「w/」などの飾り。これ以外が混ざる並びは置き換えない）
const DECORATION_ONLY_PATTERN =
  /^[\s/、,，.．・･×✕&＆+＋~〜\-–—―·•*＊|｜(（)）「」『』【】[\]wW]*$/;

export function weightedXLength(text: string): number {
  const urlCount = text.match(URL_PATTERN)?.length ?? 0;
  const withoutUrls = text.replace(URL_PATTERN, "");
  let length = urlCount * URL_WEIGHT;
  for (const char of withoutUrls) {
    length +=
      (char.codePointAt(0) ?? 0) < SINGLE_WEIGHT_MAX_CODE_POINT ? 1 : 2;
  }
  return length;
}

export function isOverXLimit(text: string): boolean {
  return weightedXLength(text) > X_WEIGHTED_LIMIT;
}

/**
 * X用の告知文が文字数制限を超えたときに、出演者の一覧を
 * 「w/出演者多数（フライヤー参照）」へ置き換えて短縮する。
 *
 * 型（プリセット・カスタム）に依存しないよう、本文中で名義が現れる
 * 最初〜最後の範囲を特定し、その間が名義と区切り記号だけでできて
 * いれば範囲ごと置き換える。名義の間に別の文章が挟まっている場合は
 * 壊さないよう元の文章をそのまま返す。
 */
export function compressPerformersForX(
  text: string,
  performerNames: string[],
): string {
  // 長い名義から先に消して、名義同士の部分一致による誤判定を防ぐ
  const names = [
    ...new Set(performerNames.map((name) => name.trim()).filter(Boolean)),
  ].sort((a, b) => b.length - a.length);
  // 1組だけなら「多数」への置き換え自体が誤りなので何もしない
  if (names.length < 2) {
    return text;
  }

  let spanStart = Number.POSITIVE_INFINITY;
  let spanEnd = -1;
  let foundNameCount = 0;
  for (const name of names) {
    const firstIndex = text.indexOf(name);
    if (firstIndex === -1) {
      continue;
    }
    foundNameCount += 1;
    spanStart = Math.min(spanStart, firstIndex);
    spanEnd = Math.max(spanEnd, text.lastIndexOf(name) + name.length);
  }
  if (foundNameCount < 2) {
    return text;
  }

  let residue = text.slice(spanStart, spanEnd);
  for (const name of names) {
    residue = residue.split(name).join("");
  }
  if (!DECORATION_ONLY_PATTERN.test(residue)) {
    return text;
  }

  const compressed =
    text.slice(0, spanStart) + PERFORMERS_FALLBACK_TEXT + text.slice(spanEnd);
  // 直前に「w/」が残ると「w/ w/出演者多数…」と重なるため、その場合だけ取り除く
  return compressed.replace(/w\/[ \t]*\n?(?=w\/出演者多数)/, "");
}
