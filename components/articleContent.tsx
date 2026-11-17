import type { ReactNode } from "react";

interface ArticleContentProps {
  children: ReactNode;
  className?: string;
}

export function ArticleContent({
  children,
  className = "",
}: ArticleContentProps) {
  return <div className={className}>{children}</div>;
}

export default ArticleContent;
