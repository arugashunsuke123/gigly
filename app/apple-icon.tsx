import { ImageResponse } from "next/og";

// iPhoneの「ホーム画面に追加」用アイコン（180x180）
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#c2410c",
          color: "#ffffff",
          fontSize: 120,
          fontWeight: 700,
        }}
      >
        G
      </div>
    ),
    { ...size },
  );
}
