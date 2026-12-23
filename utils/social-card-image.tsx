/** The artwork shared by all Open Graph and Twitter cards. */
export function SocialCardImage({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  const titleLines = wrapText(title.trim() || "Ranzeplay's Recap", 15, 3);
  const subtitleLines =
    subtitle.trim().toLocaleLowerCase() === title.trim().toLocaleLowerCase()
      ? []
      : wrapText(subtitle.trim(), 42, 2);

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
      <svg
        role="img"
        aria-label="Sun doodle"
        width="180"
        height="180"
        viewBox="0 0 180 180"
        style={{ position: "absolute", top: 64, right: 90 }}
      >
        <circle
          cx="90"
          cy="90"
          r="43"
          fill="none"
          stroke="#c58c62"
          strokeWidth="3"
          opacity="0.75"
        />
        <path
          d="M90 23V7 M90 173v-16 M23 90H7 M173 90h-16 M43 43L32 32 M148 148l-11-11 M137 43l11-11 M32 148l11-11"
          fill="none"
          stroke="#c58c62"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.75"
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left: 82,
          bottom: 250 + (titleLines.length - 1) * 72,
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
          fontSize: 64,
          lineHeight: "72px",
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
          fontSize: 24,
          lineHeight: "34px",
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
