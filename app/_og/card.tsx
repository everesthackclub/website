import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

const dir = join(process.cwd(), "app/_og");
const asDataUrl = async (file: string, mime: string) =>
  `data:${mime};base64,${(await readFile(join(dir, file))).toString("base64")}`;

const INK = "#473b47";
const RED = "#e11d48";

// keep long titles inside the 560px text column
const fit = (text: string, max: number) => Math.min(max, Math.floor(1000 / Math.max(text.length, 1)));

type CardProps = {
  kicker: string;
  title: [string, string];
  subtitle: string;
  chips: string[];
};

// shared social share card (WhatsApp, X, Facebook, LinkedIn, Discord...)
export async function renderCard({ kicker, title, subtitle, chips }: CardProps) {
  const [bold, regular, group, laptop, logo] = await Promise.all([
    readFile(join(dir, "Bold.woff")),
    readFile(join(dir, "Regular.woff")),
    asDataUrl("group.jpg", "image/jpeg"),
    asDataUrl("laptop.jpg", "image/jpeg"),
    asDataUrl("logo.png", "image/png"),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: "#f3faff",
          backgroundImage:
            "linear-gradient(rgba(71,59,71,0.07) 2px, transparent 2px), linear-gradient(90deg, rgba(71,59,71,0.07) 2px, transparent 2px)",
          backgroundSize: "40px 40px",
          fontFamily: "Phantom",
          color: INK,
        }}
      >
        {/* top stripe */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 18, display: "flex", background: RED }} />

        {/* left: text */}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "40px 0 40px 72px", width: 640 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <img src={logo} width={76} height={76} />
            <div
              style={{
                display: "flex",
                padding: "8px 18px",
                borderRadius: 999,
                border: `3px solid ${INK}`,
                background: "white",
                fontSize: 22,
                fontWeight: 700,
              }}
            >
              {kicker}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", marginTop: 30, lineHeight: 0.95 }}>
            <div style={{ fontSize: fit(title[0], 104), fontWeight: 700, letterSpacing: -3 }}>{title[0]}</div>
            <div style={{ fontSize: fit(title[1], 96), fontWeight: 700, letterSpacing: -3, color: RED }}>{title[1]}</div>
          </div>

          <div style={{ display: "flex", marginTop: 26, fontSize: 30, fontWeight: 400, lineHeight: 1.3, maxWidth: 540 }}>
            {subtitle}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 30 }}>
            {chips.map((c, i) => (
              <div
                key={c}
                style={{
                  display: "flex",
                  padding: "8px 18px",
                  borderRadius: 999,
                  fontSize: 22,
                  fontWeight: 700,
                  color: "white",
                  background: [RED, "#5e6fe5", "#65c3b5"][i % 3],
                }}
              >
                {c}
              </div>
            ))}
          </div>
        </div>

        {/* right: polaroid stack */}
        <div style={{ position: "relative", display: "flex", flex: 1 }}>
          <div
            style={{
              position: "absolute",
              top: 262,
              left: 6,
              display: "flex",
              flexDirection: "column",
              padding: 12,
              paddingBottom: 18,
              background: "white",
              border: `4px solid ${INK}`,
              borderRadius: 18,
              boxShadow: `10px 10px 0 0 ${INK}`,
              transform: "rotate(-7deg)",
            }}
          >
            <img src={laptop} width={220} height={220} style={{ objectFit: "cover", borderRadius: 8 }} />
          </div>
          <div
            style={{
              position: "absolute",
              top: 70,
              left: 70,
              display: "flex",
              flexDirection: "column",
              padding: 14,
              paddingBottom: 16,
              background: "white",
              border: `4px solid ${INK}`,
              borderRadius: 20,
              boxShadow: `12px 12px 0 0 ${RED}`,
              transform: "rotate(4deg)",
            }}
          >
            <img src={group} width={400} height={300} style={{ objectFit: "cover", borderRadius: 10 }} />
            <div style={{ display: "flex", justifyContent: "center", marginTop: 12, fontSize: 24, fontWeight: 700 }}>
              build. break. learn.
            </div>
          </div>
        </div>

        {/* url */}
        <div
          style={{
            position: "absolute",
            bottom: 26,
            right: 40,
            display: "flex",
            padding: "8px 18px",
            borderRadius: 12,
            background: INK,
            color: "white",
            fontSize: 22,
            fontWeight: 700,
          }}
        >
          everesthackclub.com
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Phantom", data: bold, weight: 700, style: "normal" },
        { name: "Phantom", data: regular, weight: 400, style: "normal" },
      ],
    }
  );
}
