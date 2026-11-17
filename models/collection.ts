import type { ThemeSongConfig } from "./themeSong";
import type { TimelineMeta } from "./timeline";

export interface Collection {
  title: string;
  slug: string;
  entries: Array<Collection | Article>;
}

export interface Article {
  title: string;
  slug: string;
}

export interface CollectionMeta {
  themeSong?: ThemeSongConfig | null;
  title?: string;
  /** Article slugs in display order; unlisted articles follow alphabetically. */
  order?: string[];
  timeline?: TimelineMeta;
  remark?: string;
}
