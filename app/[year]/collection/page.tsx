import fs from "node:fs";
import path from "node:path";
import NotFound from "@/app/not-found";

interface PageProps {
  year: string;
}

export function generateStaticParams() {
  const params: PageProps[] = [];
  const CONTENT_DIR = path.join(process.cwd(), "content");

  const entries = fs.readdirSync(CONTENT_DIR, { withFileTypes: true });

  for (const entry of entries) {
    params.push({ year: entry.name });
  }

  return params;
}

export default function Page({ params }: { params: Promise<PageProps> }) {
  void params;

  return <NotFound />;
}
