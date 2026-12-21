import type { MDXComponents } from "mdx/types";
import ImageWrapper from "./components/imageWrapper";
import Tooltip from "./components/tooltip";

const components: MDXComponents = {
  img: ImageWrapper,
  Tooltip,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
