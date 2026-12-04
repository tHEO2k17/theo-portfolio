import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { profile } from "@/lib/content/profile";

/**
 * Open Graph cards in the site's visual language. Rendered at build time
 * (every route using this is static), so reading from disk is safe.
 */

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

const INK = "#090909";
const CREAM = "#F4F0E8";

/** Fonts are OFL 1.1; licences and attribution are in assets/fonts/README.md. */
async function loadAssets() {
  const root = process.cwd();
  const [display, body, mono, openO800, openO500, portrait] = await Promise.all([
    readFile(join(root, "assets/fonts/archivo-800.woff")),
    readFile(join(root, "assets/fonts/archivo-500.woff")),
    readFile(join(root, "assets/fonts/martian-mono-500.woff")),
    // ɔ and Ɔ (as in Bɔdo), which Archivo lacks. See app/fonts/README.md.
    readFile(join(root, "assets/fonts/archivo-open-o-800.woff")),
    readFile(join(root, "assets/fonts/archivo-open-o-500.woff")),
    readFile(join(root, "assets/og-portrait.jpg")),
  ]);
  return {
    fonts: [
      { name: "Archivo", data: display, weight: 800 as const, style: "normal" as const },
      { name: "Archivo", data: body, weight: 500 as const, style: "normal" as const },
      { name: "Martian Mono", data: mono, weight: 500 as const, style: "normal" as const },
      { name: "Archivo Open O", data: openO800, weight: 800 as const, style: "normal" as const },
      { name: "Archivo Open O", data: openO500, weight: 500 as const, style: "normal" as const },
    ],
    portrait: `data:image/jpeg;base64,${portrait.toString("base64")}`,
  };
}

/** The home role strip as a ruled 2 x 2 grid: four roles do not fit in one row beside the portrait. */
function RoleStrip() {
  const rows = [profile.roles.slice(0, 2), profile.roles.slice(2, 4)];
  return (
    <div style={{ display: "flex", flexDirection: "column", border: `5px solid ${INK}`, width: 620 }}>
      {rows.map((row, rowIndex) => (
        <div
          key={row.join()}
          style={{
            display: "flex",
            borderTop: rowIndex === 0 ? "none" : `5px solid ${INK}`,
          }}
        >
          {row.map((role, index) => {
            const first = rowIndex === 0 && index === 0;
            return (
              <div
                key={role}
                style={{
                  display: "flex",
                  alignItems: "center",
                  width: index === 0 ? 345 : 265,
                  padding: "10px 16px",
                  fontSize: 23,
                  fontWeight: 800,
                  background: first ? INK : CREAM,
                  color: first ? CREAM : INK,
                  borderLeft: index === 0 ? "none" : `5px solid ${INK}`,
                }}
              >
                {role}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/** Site-wide card: name, roles and the portrait. */
export async function renderProfileCard() {
  const { fonts, portrait } = await loadAssets();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: CREAM,
          color: INK,
          fontFamily: "Archivo",
          padding: 56,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            justifyContent: "space-between",
            paddingRight: 40,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 104,
              fontWeight: 800,
              lineHeight: 0.92,
              letterSpacing: -3,
              textTransform: "uppercase",
            }}
          >
            <span>Theophilus</span>
            <span>Paintsil</span>
          </div>
          <RoleStrip />
          <div
            style={{
              display: "flex",
              fontSize: 34,
              fontWeight: 800,
              lineHeight: 1.15,
              maxWidth: 640,
            }}
          >
            {profile.statement}
          </div>
          <div style={{ display: "flex", fontFamily: "Martian Mono", fontSize: 18, letterSpacing: 1 }}>
            THEOPAINTSIL.ONLINE · ACCRA, GHANA
          </div>
        </div>
        <div
          style={{
            display: "flex",
            width: 330,
            height: 430,
            marginTop: 30,
            border: `6px solid ${INK}`,
            boxShadow: `14px 14px 0 0 ${INK}`,
            background: INK,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={portrait}
            alt=""
            width={318}
            height={418}
            style={{ objectFit: "cover", objectPosition: "50% 30%" }}
          />
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}

/** Card for an article or case study: label, title, byline. */
export async function renderTitleCard(options: {
  label: string;
  title: string;
  detail?: string;
}) {
  const { fonts } = await loadAssets();
  const long = options.title.length > 48;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: CREAM,
          color: INK,
          fontFamily: "Archivo",
          padding: 56,
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              display: "flex",
              background: INK,
              color: CREAM,
              fontSize: 30,
              fontWeight: 800,
              width: 68,
              height: 68,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            TP
          </div>
          <div
            style={{
              display: "flex",
              fontFamily: "Martian Mono",
              fontSize: 20,
              letterSpacing: 1,
              textTransform: "uppercase",
              border: `4px solid ${INK}`,
              padding: "10px 16px",
            }}
          >
            {options.label}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            fontSize: long ? 70 : 88,
            fontWeight: 800,
            lineHeight: 1.02,
            letterSpacing: -2,
            maxWidth: 1040,
          }}
        >
          {options.title}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            borderTop: `6px solid ${INK}`,
            paddingTop: 22,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 30, fontWeight: 800 }}>Theophilus Paintsil</span>
            <span style={{ fontSize: 22, fontWeight: 500, color: "#242424" }}>
              {options.detail ?? "Senior Software Engineer · Technical Delivery · AppSec · DevSecOps"}
            </span>
          </div>
          <span style={{ fontFamily: "Martian Mono", fontSize: 18, color: INK }}>
            THEOPAINTSIL.ONLINE
          </span>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}
