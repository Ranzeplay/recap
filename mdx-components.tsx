import type { MDXComponents } from "mdx/types";
import ImageWrapper from "./components/imageWrapper";
import InlineLink from "./components/inlineLink";
import LinkPreview from "./components/linkPreview";
import Tooltip from "./components/tooltip";

const components: MDXComponents = {
  img: ImageWrapper,
  a: InlineLink,
  LinkPreview,
  Tooltip,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
