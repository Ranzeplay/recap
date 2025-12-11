import { component$ } from "@builder.io/qwik";
import type FrontMatter from "~/models/frontMatter";

export const ArticleMetadata = component$<FrontMatter>((props) => {
	return (
		<div class="mt-8 bg-neutral-100 shadow-md rounded-md p-4 border border-neutral-200">
			<h2 class="font-semibold">Metadata</h2>

			<ul class="ml-4 list-inside mt-2">
				{props.title && (
					<li>
						<strong>Title:</strong> {props.title}
					</li>
				)}
				{props.description && (
					<li>
						<strong>Description:</strong> {props.description}
					</li>
				)}
				{props.createdAt && (
					<li>
						<strong>Created At:</strong> {new Date(props.createdAt).toLocaleDateString()}
					</li>
				)}
				{props.updatedAt && (
					<li>
						<strong>Updated At:</strong> {new Date(props.updatedAt).toLocaleDateString()}
					</li>
				)}
			</ul>
		</div>
	);
});
