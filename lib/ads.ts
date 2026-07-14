// アフィリエイト広告の設定。カードの差し替えはこのファイルの編集だけで済む。
// リンクはもしもアフィリエイト「どこでもリンク」で発行したもの（rel="nofollow" 必須）。

export type AdConfig = {
  /** カード上部に出す注意ラベル（ステマ規制対応・必須） */
  label: string;
  title: string;
  description: string;
  linkText: string;
  clickUrl: string;
  /** もしもの表示回数計測用ピクセル */
  impressionUrl: string;
  /** 商品画像（楽天のアフィリエイト用サムネイルドメインの画像） */
  imageUrl: string;
  imageAlt: string;
};

export const RESULT_SCREEN_AD: AdConfig = {
  label: "広告",
  title: "ライブ前の買い忘れ、ない？",
  description:
    "弦・ピック・シールドの替えはお早めに。本番当日の「切れた…」を防ぎましょう。",
  linkText: "ギターの弦を楽天で見る",
  clickUrl:
    "https://af.moshimo.com/af/c/click?a_id=5693511&p_id=54&pc_id=54&pl_id=616&url=https%3A%2F%2Fitem.rakuten.co.jp%2Fchuya-online%2Fs4741%2F",
  impressionUrl:
    "https://i.moshimo.com/af/i/impression?a_id=5693511&p_id=54&pc_id=54&pl_id=616",
  imageUrl:
    "https://thumbnail.image.rakuten.co.jp/@0_mall/chuya-online/cabinet/set5000/s4741.jpg?_ex=192x192",
  imageAlt: "エレキギター弦（ERNIE BALL Regular Slinky 3セット）",
};
