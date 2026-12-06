import { ImageResponse } from "next/og";

export const alt = "Rachit Kaushik - Independent Builder";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function SocialImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#000000",
          color: "#ffffff",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 22,
          }}
        >
          <span>RK.</span>
          <span style={{ color: "#999999" }}>
            INDIA
          </span>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              fontSize: 78,
              letterSpacing: -3,
            }}
          >
            RACHIT KAUSHIK
          </div>

          <div
            style={{
              fontSize: 25,
              color: "#bbbbbb",
              marginTop: 18,
              letterSpacing: 6,
            }}
          >
            INDEPENDENT BUILDER
          </div>

          <div
            style={{
              width: "100%",
              height: 1,
              background: "#444444",
              marginTop: 36,
              marginBottom: 24,
            }}
          />

          <div
            style={{
              fontSize: 22,
              color: "#999999",
            }}
          >
            Artificial Intelligence / Software Engineering
          </div>
        </div>

        <div
          style={{
            fontSize: 18,
            color: "#999999",
          }}
        >
          rachitkaushik.engineer
        </div>
      </div>
    ),
    size
  );
}
