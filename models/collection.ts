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
  title?: string;
  timeline?: TimelineMeta;
  remark?: string;
}
