// ログインなしの「お試し」の決まりのうち、画面とサーバーの両方で使うもの。
// （秘密の値やサーバー専用の処理は lib/guestUsage.ts に置く）

// お試しで貼れる「自分の告知文（型）」の長さの上限。入力が長いほど費用が増えるため。
export const GUEST_FORMAT_EXAMPLE_MAX_LENGTH = 1500;
