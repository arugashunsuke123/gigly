// X（旧Twitter）の投稿文字数制限まわりの純関数。
// X は半角換算280ウェイトが上限（CJK・絵文字などは1文字=2、URLは一律23換算）。

const X_WEIGHTED_LIMIT = 280;
const URL_WEIGHT = 23;
const URL_PATTERN = /https?:\/\/\S+/g;
// このコードポイント未満（ラテン文字など）は1、それ以外（日本語・絵文字など）は2として数える
const SINGLE_WEIGHT_MAX_CODE_POINT = 0x1100;

const PERFORMERS_FALLBACK_TEXT = "その他出演者多数(フライヤー参照)";
const PERFORMER_SEPARATORS = [" / ", "/", "、", ", ", " , "];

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
 * 「その他出演者多数(フライヤー参照)」へ置き換えて短縮する。
 * 置き換えられる形が見つからなければ元の文章をそのまま返す。
 */
export function compressPerformersForX(
  text: string,
  performerNames: string[],
): string {
  const names = performerNames
    .map((name) => name.trim())
    .filter((name) => name !== "");
  if (names.length === 0) {
    return text;
  }

  const lineCompressed = compressNameLines(text, new Set(names));
  if (lineCompressed !== null) {
    return lineCompressed;
  }
  return compressInlineNames(text, names);
}

// 1行1名義で並ぶ形（プリセットの型）: 名義の行をまとめて1行に置き換える
function compressNameLines(text: string, names: Set<string>): string | null {
  const lines = text.split("\n");
  const nameLineFlags = lines.map((line) => names.has(line.trim()));
  const nameLineCount = nameLineFlags.filter(Boolean).length;
  if (nameLineCount < 2) {
    return null;
  }

  const firstNameLineIndex = nameLineFlags.indexOf(true);
  const compressedLines = lines.flatMap((line, index) => {
    if (!nameLineFlags[index]) {
      return [line];
    }
    return index === firstNameLineIndex ? [PERFORMERS_FALLBACK_TEXT] : [];
  });
  return compressedLines.join("\n");
}

// 1行に区切り文字で並ぶ形（「A / B / C」など）: 並び全体を置き換える
function compressInlineNames(text: string, names: string[]): string {
  for (const separator of PERFORMER_SEPARATORS) {
    const joined = names.join(separator);
    if (text.includes(joined)) {
      return text.replace(joined, PERFORMERS_FALLBACK_TEXT);
    }
  }
  return text;
}
