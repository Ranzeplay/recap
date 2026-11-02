/** Shared structural types for HTML and MDX media nodes. */
export interface MediaNode {
  type: string;
  tagName?: string;
  name?: string | null;
  properties?: Record<string, unknown>;
  attributes?: { name?: string; value?: unknown }[];
  children?: MediaNode[];
}

export interface MediaFile {
  path: string;
  fail?: (message: string, node: MediaNode) => never;
  message?: (message: string, node: MediaNode) => unknown;
}
