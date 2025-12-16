import type FrontMatter from "@/models/frontMatter";

export const ArticleMetadata = ({ props }: { props: FrontMatter }) => {
  return (
    <div className="mt-8 bg-neutral-100 shadow-md rounded-md p-4 border border-neutral-200">
      <h2 className="font-semibold">Metadata</h2>

      <ul className="ml-4 list-inside mt-2">
        {props.title && (
          <li className="flex flex-row gap-x-1">
            <p className="font-bold">Title:</p>
            <p>{props.title}</p>
          </li>
        )}
        {props.description && (
          <li className="flex flex-row gap-x-1">
            <p className="font-bold">Description:</p>
            <p>{props.description}</p>
          </li>
        )}
        {props.createdAt && (
          <li className="flex flex-row gap-x-1">
            <p className="font-bold">Created At:</p>
            <p>{new Date(props.createdAt).toLocaleDateString()}</p>
          </li>
        )}
        {props.updatedAt && (
          <li className="flex flex-row gap-x-1">
            <p className="font-bold">Updated At:</p>
            <p>{new Date(props.updatedAt).toLocaleDateString()}</p>
          </li>
        )}
      </ul>
    </div>
  );
};

export default ArticleMetadata;
