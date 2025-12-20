import type { MDXComponents } from "mdx/types";
import ImageWrapper from "./components/imageWrapper";

const components: MDXComponents = {
  img: ImageWrapper,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
