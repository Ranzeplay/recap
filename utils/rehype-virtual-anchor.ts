interface JsxAttribute {
  type: string;
  name?: string;
  value?: string | { value?: string } | null;
}

interface VirtualAnchorNode {
  type: string;
  name?: string;
  attributes?: Array<JsxAttribute>;
  children?: Array<VirtualAnchorNode>;
  tagName?: string;
  properties?: Record<string, unknown>;
  value?: string;
}

function getAttribute(
  node: VirtualAnchorNode,
  name: string,
): string | undefined {
  const attribute = node.attributes?.find(
    (candidate) =>
      candidate.type === "mdxJsxAttribute" && candidate.name === name,
  );
  if (typeof attribute?.value === "string") return attribute.value;
  if (attribute?.value && typeof attribute.value === "object") {
    return attribute.value.value;
  }
  return undefined;
}

export default function rehypeVirtualAnchor() {
  return (tree: VirtualAnchorNode) => {
    transformNodes([tree]);
  };
}

function transformNodes(nodes: Array<VirtualAnchorNode>): void {
  for (const node of nodes) {
    if (node.type === "mdxJsxFlowElement" && node.name === "VirtualAnchor") {
      const id = getAttribute(node, "id");
      const title = getAttribute(node, "title");
      if (!id || !title) {
        throw new Error(
          'VirtualAnchor requires non-empty "id" and "title" attributes',
        );
      }

      node.type = "element";
      node.name = undefined;
      node.tagName = "h2";
      node.properties = {
        id,
        className: ["sr-only"],
        tabIndex: -1,
        dataVirtualAnchor: "",
      };
      node.children = [{ type: "text", value: title }];
      continue;
    }

    if (node.children) transformNodes(node.children);
  }
}
