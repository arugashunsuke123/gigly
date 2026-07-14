// OGP画像生成用の日本語フォント取得。
// 使う文字だけを含むサブセットを Google Fonts から取得してサイズを抑える。

export async function loadNotoSansJP(text: string): Promise<ArrayBuffer> {
  const cssUrl = `https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@700&text=${encodeURIComponent(text)}`;
  const cssResponse = await fetch(cssUrl);
  if (!cssResponse.ok) {
    throw new Error("font css fetch failed");
  }
  const css = await cssResponse.text();
  const fontUrlMatch = css.match(
    /src: url\((.+?)\) format\('(?:opentype|truetype)'\)/,
  );
  if (fontUrlMatch === null) {
    throw new Error("font url not found in css");
  }
  const fontResponse = await fetch(fontUrlMatch[1]);
  if (!fontResponse.ok) {
    throw new Error("font file fetch failed");
  }
  return fontResponse.arrayBuffer();
}
