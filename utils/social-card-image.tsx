/** The artwork shared by all Open Graph and Twitter cards. */
export function SocialCardImage({
  title,
  subtitle,
  favicon,
}: {
  title: string;
  subtitle: string;
  favicon: string;
}) {
  const titleLines = wrapText(title.trim() || "Ranzeplay's Recap", 13, 3);
  const subtitleLines =
    subtitle.trim().toLocaleLowerCase() === title.trim().toLocaleLowerCase()
      ? []
      : wrapText(subtitle.trim(), 34, 2);

  return (
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        position: "relative",
        backgroundColor: "#f5f0e4",
        color: "#383c31",
        fontFamily: "Noto Sans SC",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 36,
          left: 0,
          width: "100%",
          height: 558,
          borderTop: "1px solid #dcd4c1",
          borderBottom: "1px solid #dcd4c1",
        }}
      />
      {/* ImageResponse renders this directly into the generated card. */}
      {/* biome-ignore lint/performance/noImgElement: This image is rendered by ImageResponse, not a browser. */}
      <img
        src={favicon}
        alt=""
        width={180}
        height={180}
        style={{
          position: "absolute",
          top: 64,
          right: 90,
          borderRadius: "50%",
          objectFit: "cover",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 82,
          bottom: 250 + (titleLines.length - 1) * 88,
          width: 58,
          height: 4,
          borderRadius: 2,
          backgroundColor: "#c58c62",
        }}
      />
      <div
        style={{
          display: "flex",
          position: "absolute",
          left: 82,
          bottom: 139,
          flexDirection: "column",
          fontSize: 80,
          lineHeight: "88px",
          fontWeight: 700,
        }}
      >
        {titleLines.map((line, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: Static card lines have no state and may repeat.
          <div key={index}>{line}</div>
        ))}
      </div>
      <div
        style={{
          display: "flex",
          position: "absolute",
          left: 84,
          top: 510,
          flexDirection: "column",
          fontSize: 30,
          lineHeight: "38px",
          color: "#777663",
          fontWeight: 400,
        }}
      >
        {subtitleLines.map((line, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: Static card lines have no state and may repeat.
          <div key={index}>{line}</div>
        ))}
      </div>
    </div>
  );
}

/** Wrap both word-spaced and unspaced titles without letting long text overflow. */
function wrapText(text: string, maxWidth: number, maxLines: number): string[] {
  const lines: string[] = [];
  let line = "";
  let width = 0;
  for (const token of text.match(/\S+\s*/gu) ?? []) {
    const tokenWidth = Array.from(token).reduce(
      (sum, char) => sum + characterWidth(char),
      0,
    );
    if (line && width + tokenWidth > maxWidth) {
      lines.push(line.trimEnd());
      line = "";
      width = 0;
    }
    for (const char of token) {
      const charWidth = characterWidth(char);
      if (width + charWidth > maxWidth && line.trim()) {
        lines.push(line.trimEnd());
        line = "";
        width = 0;
      }
      if (!line && /\s/u.test(char)) continue;
      line += char;
      width += charWidth;
    }
  }
  if (line.trim()) lines.push(line.trimEnd());
  if (lines.length > maxLines) {
    lines.length = maxLines;
    const last = Array.from(lines[maxLines - 1].trimEnd());
    while (
      last.reduce((sum, char) => sum + characterWidth(char), 0) >
      maxWidth - 1
    )
      last.pop();
    lines[maxLines - 1] = `${last.join("").trimEnd()}…`;
  }
  return lines;
}

function characterWidth(character: string): number {
  return (character.codePointAt(0) ?? 0) > 0x2e80 ? 1 : 0.55;
}
