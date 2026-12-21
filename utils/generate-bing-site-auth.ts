import fs from "node:fs/promises";
import path from "node:path";

const outputPath = path.join(process.cwd(), "out", "BingSiteAuth.xml");
const token = process.env.BING_SITE_AUTH_TOKEN?.trim();

if (token) {
  const escapedToken = token.replace(/[<>&"']/g, (character) => {
    const entities: Record<string, string> = {
      "<": "&lt;",
      ">": "&gt;",
      "&": "&amp;",
      '"': "&quot;",
      "'": "&apos;",
    };
    return entities[character];
  });

  await fs.writeFile(
    outputPath,
    `<?xml version="1.0"?>\n<users>\n    <user>${escapedToken}</user>\n</users>\n`,
    "utf8",
  );
  console.log("Generated out/BingSiteAuth.xml.");
} else {
  await fs.rm(outputPath, { force: true });
  console.log(
    "Skipped BingSiteAuth.xml generation; BING_SITE_AUTH_TOKEN is unset.",
  );
}
